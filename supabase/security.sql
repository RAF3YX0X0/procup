-- =============================================================================
-- ProCUP 2027 · anti-spam guards (database side)
--
-- Run in Supabase → SQL Editor AFTER schema.sql. Safe to run again.
-- If you ever re-run schema.sql, run this file again afterwards: schema.sql
-- replaces create_ambassador() with the unguarded version.
--
-- Why blocked registrations show the "transaction ID already used" message:
-- the website only treats two database errors as "refuse and tell the user"
-- (competition full, and error 23505 mentioning "tid"). Any other error makes
-- it email the registration to the inbox and report success. So every block
-- here raises 23505 with "tid_guard" in the message. Each block is also written
-- to the Postgres log (Supabase → Logs → Postgres, search "tid_guard").
--
-- Everything is tunable without code: edit the single row in
-- public.security_settings (Table Editor), and add bans to public.blocked_values.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Settings (one row)
-- ---------------------------------------------------------------------------
create table if not exists public.security_settings (
  id                            boolean primary key default true check (id),
  registrations_paused          boolean not null default false, -- kill switch: refuse every new registration
  max_registrations_per_10_min  int     not null default 8,     -- across the whole site
  max_registrations_per_hour    int     not null default 25,    -- across the whole site
  min_amount_paid               int     not null default 500,   -- PKR; spam entered 22
  block_reused_email            boolean not null default true,  -- an email already on a live registration can't register again
  block_reused_phone            boolean not null default true,  -- same for the lead's WhatsApp number
  ambassador_signups_paused     boolean not null default false, -- kill switch for new ambassador codes
  ambassadors_need_approval     boolean not null default true,  -- new ambassadors start Inactive until you set status = 'Active'
  max_new_ambassadors_per_hour  int     not null default 5,
  updated_at                    timestamptz not null default now()
);
insert into public.security_settings (id) values (true) on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Manual bans. kind = 'email' (stored lowercase) or 'phone' (digits only, e.g. 03001234567).
-- ---------------------------------------------------------------------------
create table if not exists public.blocked_values (
  kind       text not null check (kind in ('email', 'phone')),
  value      text not null,
  note       text,
  created_at timestamptz not null default now(),
  primary key (kind, value)
);

create or replace function public.guard_digits(p text) returns text
language sql immutable as $$ select regexp_replace(coalesce(p, ''), '\D', '', 'g') $$;

-- ---------------------------------------------------------------------------
-- Registration guard (runs before the team-cap trigger: triggers fire in name order)
-- ---------------------------------------------------------------------------
create or replace function public.registration_guard() returns trigger
language plpgsql as $$
declare
  s          public.security_settings;
  emails     text[];
  phone      text := public.guard_digits(new.lead_whatsapp);
  n_listed   int;
  n_distinct int;
  reason     text;
begin
  -- One check at a time, so two identical requests can't both slip through.
  perform pg_advisory_xact_lock(hashtext('procup-registration-guard'));

  select * into s from public.security_settings where id;
  if not found then
    return new;
  end if;

  select coalesce(array_agg(lower(btrim(m->>'email'))), '{}'), count(*), count(distinct lower(btrim(m->>'email')))
    into emails, n_listed, n_distinct
    from jsonb_array_elements(coalesce(new.members, '[]'::jsonb)) m
   where nullif(btrim(m->>'email'), '') is not null;
  emails := emails || lower(btrim(new.lead_email));

  if s.registrations_paused then
    reason := 'registrations paused';
  elsif exists (select 1 from public.blocked_values b
                 where (b.kind = 'email' and b.value = any (emails))
                    or (b.kind = 'phone' and b.value = phone)) then
    reason := 'blocklisted email or phone';
  elsif n_listed <> n_distinct then
    reason := 'same email used for two members';
  elsif length(phone) < 10 or phone ~ '(0{6}|1{6}|2{6}|3{6}|4{6}|5{6}|6{6}|7{6}|8{6}|9{6})' then
    reason := 'invalid WhatsApp number';
  elsif new.amount_paid < s.min_amount_paid then
    reason := format('amount paid %s below minimum %s', new.amount_paid, s.min_amount_paid);
  elsif s.block_reused_email and exists (
          select 1
            from public.registrations r
            left join lateral jsonb_array_elements(r.members) m on true
           where r.status <> 'Rejected'
             and (lower(btrim(r.lead_email)) = any (emails) or lower(btrim(m->>'email')) = any (emails))) then
    reason := 'email already used on another registration';
  elsif s.block_reused_phone and exists (
          select 1 from public.registrations r
           where r.status <> 'Rejected' and public.guard_digits(r.lead_whatsapp) = phone) then
    reason := 'WhatsApp number already used on another registration';
  elsif (select count(*) from public.registrations where created_at > now() - interval '10 minutes') >= s.max_registrations_per_10_min then
    reason := 'site-wide limit per 10 minutes reached';
  elsif (select count(*) from public.registrations where created_at > now() - interval '1 hour') >= s.max_registrations_per_hour then
    reason := 'site-wide limit per hour reached';
  end if;

  if reason is not null then
    raise exception using
      errcode = '23505',
      message = format('tid_guard blocked: %s | team=%s | email=%s | whatsapp=%s | competition=%s',
                       reason, new.team_name, new.lead_email, new.lead_whatsapp, new.competition);
  end if;
  return new;
end $$;

drop trigger if exists registrations_a_guard on public.registrations;
create trigger registrations_a_guard
  before insert on public.registrations
  for each row execute function public.registration_guard();

-- ---------------------------------------------------------------------------
-- Ambassador guard: same signature as schema.sql's create_ambassador, with limits.
-- A refused application still reaches the inbox (the website emails it as "NOT ASSIGNED"),
-- but no code is created and no welcome email goes out.
-- ---------------------------------------------------------------------------
create table if not exists public.ambassador_attempts (
  id         bigint generated always as identity primary key,
  email      text,
  phone      text,
  created_at timestamptz not null default now()
);
create index if not exists ambassador_attempts_email_idx on public.ambassador_attempts (email, created_at);

create or replace function public.create_ambassador(
  p_name text, p_email text, p_phone text, p_institution text, p_city text, p_level text,
  p_year text, p_social text, p_why text, p_name_initials text, p_institution_initials text
) returns public.ambassadors
language plpgsql as $$
declare
  s        public.security_settings;
  existing public.ambassadors;
  created  public.ambassadors;
  n        int;
  em       text := lower(nullif(btrim(p_email), ''));
  ph       text := public.guard_digits(p_phone);
  reason   text;
begin
  perform pg_advisory_xact_lock(hashtext('procup-ambassador-serial'));
  select * into s from public.security_settings where id;

  if s.ambassador_signups_paused then
    reason := 'ambassador signups paused';
  elsif exists (select 1 from public.blocked_values b
                 where (b.kind = 'email' and b.value = em) or (b.kind = 'phone' and ph <> '' and b.value = ph)) then
    reason := 'blocklisted email or phone';
  end if;

  if reason is null and em is not null then
    select * into existing from public.ambassadors where lower(btrim(email)) = em limit 1;
    if found then
      -- Applying again just re-sends the existing code, at most once an hour (stops email bombing).
      if exists (select 1 from public.ambassador_attempts where email = em and created_at > now() - interval '1 hour') then
        reason := 'repeat application within an hour';
      else
        insert into public.ambassador_attempts (email, phone) values (em, ph);
        return existing;
      end if;
    end if;
  end if;

  if reason is null then
    if s.max_new_ambassadors_per_hour is not null
       and (select count(*) from public.ambassadors where created_at > now() - interval '1 hour') >= s.max_new_ambassadors_per_hour then
      reason := 'new-ambassador limit per hour reached';
    elsif length(ph) >= 10 and exists (select 1 from public.ambassadors where public.guard_digits(phone) = ph) then
      reason := 'phone already has an ambassador code';
    end if;
  end if;

  if reason is not null then
    raise exception using message = format('ambassador_guard blocked: %s | name=%s | email=%s | phone=%s', reason, p_name, p_email, p_phone);
  end if;

  select coalesce(max(serial), 0) + 1 into n from public.ambassadors;
  insert into public.ambassadors (serial, code, status, name, email, phone, institution, city, level, year, social, why)
  values (
    n,
    format('PC-%s-%s-%s', upper(p_name_initials), upper(p_institution_initials), lpad(n::text, greatest(2, length(n::text)), '0')),
    case when coalesce(s.ambassadors_need_approval, false) then 'Inactive' else 'Active' end,
    btrim(p_name), em, p_phone, btrim(p_institution), p_city, p_level, p_year, p_social, p_why
  )
  returning * into created;
  insert into public.ambassador_attempts (email, phone) values (em, ph);
  return created;
end $$;

-- ---------------------------------------------------------------------------
-- Review views (Table Editor → views)
-- ---------------------------------------------------------------------------

-- Live registrations that look wrong. Review, then set status = 'Rejected' to free the slot.
create or replace view public.registration_red_flags
with (security_invoker = true) as
with live as (
  select r.*, public.guard_digits(r.lead_whatsapp) as phone_digits
    from public.registrations r
   where r.status <> 'Rejected'
)
select l.created_at, l.ref, l.status, l.competition, l.team_name, l.institution, l.maju,
       l.lead_email, l.lead_whatsapp, l.tid, l.amount_paid, l.expected_amount,
       array_remove(array[
         case when l.amount_paid < l.expected_amount * 0.5 then 'paid under half' end,
         case when length(l.phone_digits) < 10 or l.phone_digits ~ '(0{6}|1{6}|2{6}|3{6}|4{6}|5{6}|6{6}|7{6}|8{6}|9{6})' then 'bad WhatsApp' end,
         case when (select count(*) from jsonb_array_elements(l.members) m)
                <> (select count(distinct lower(btrim(m->>'email'))) from jsonb_array_elements(l.members) m) then 'repeated member email' end,
         case when (select count(*) from live o where lower(btrim(o.lead_email)) = lower(btrim(l.lead_email))) > 1 then 'lead email used more than once' end,
         case when (select count(*) from live o where o.phone_digits = l.phone_digits) > 1 then 'WhatsApp used more than once' end,
         case when (select count(*) from live o where o.created_at between l.created_at - interval '2 minutes' and l.created_at + interval '2 minutes') >= 4 then 'burst (4+ within 2 min)' end
       ], null) as flags
  from live l
 where l.amount_paid < l.expected_amount * 0.5
    or length(l.phone_digits) < 10
    or l.phone_digits ~ '(0{6}|1{6}|2{6}|3{6}|4{6}|5{6}|6{6}|7{6}|8{6}|9{6})'
    or (select count(*) from jsonb_array_elements(l.members) m) <> (select count(distinct lower(btrim(m->>'email'))) from jsonb_array_elements(l.members) m)
    or (select count(*) from live o where lower(btrim(o.lead_email)) = lower(btrim(l.lead_email))) > 1
    or (select count(*) from live o where o.phone_digits = l.phone_digits) > 1
    or (select count(*) from live o where o.created_at between l.created_at - interval '2 minutes' and l.created_at + interval '2 minutes') >= 4
 order by l.created_at desc;

-- New ambassadors waiting for approval (set status = 'Active' in the ambassadors table to approve).
create or replace view public.ambassadors_pending
with (security_invoker = true) as
select created_at, code, name, email, phone, institution, city, level, why
  from public.ambassadors
 where status = 'Inactive'
 order by created_at desc;

-- ---------------------------------------------------------------------------
-- Lock down (service role only, like the rest of the schema)
-- ---------------------------------------------------------------------------
alter table public.security_settings   enable row level security;
alter table public.blocked_values      enable row level security;
alter table public.ambassador_attempts enable row level security;
revoke all on public.security_settings, public.blocked_values, public.ambassador_attempts from anon, authenticated;
revoke all on public.registration_red_flags, public.ambassadors_pending from anon, authenticated;
revoke execute on function public.create_ambassador(text, text, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.registration_guard() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Clean-up of the 28 Dec 01:36 PKT attack (19 × team "vv", v@gmail.com, PKR 22).
-- Rejecting frees their 19 Build Karo slots; the rows stay as evidence.
-- ---------------------------------------------------------------------------
update public.registrations
   set status = 'Rejected'
 where lower(lead_email) = 'v@gmail.com'
   and team_name = 'vv'
   and status <> 'Rejected';

insert into public.blocked_values (kind, value, note) values
  ('email', 'v@gmail.com', 'spam 28 Dec 2026'),
  ('phone', '030000000',   'spam 28 Dec 2026')
on conflict do nothing;

-- Suspicious ambassador application (27 Dec): uncomment to switch the code off.
-- update public.ambassadors set status = 'Inactive', notes = 'suspected fake application' where code = 'PC-L-LU-09';
