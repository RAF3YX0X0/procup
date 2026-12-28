-- =============================================================================
-- ProCUP 2027 · University / society partner codes
--
-- Run in Supabase → SQL Editor (after schema.sql). Safe to run again.
--
-- Teams type these in the registration form's "Society referral code" box.
-- From 28 Dec a valid code takes PKR 500 off the normal price (the website applies it).
--
-- This works with the website as it is today: the current site gives the discount for
-- ANY text in that box, so the trigger below checks the code in the database:
--   - stores it uppercased with spaces removed (procupxprocom → PROCUPXPROCOM)
--   - REFUSES the registration if the code isn't an active partner code, so nobody gets a
--     discount with a made-up code. Nothing is saved; the team can fix the code and resubmit.
--     On the current site the team sees the "transaction ID already used … email us" message
--     (the only refusal it can show); the next website version says "That society code isn't
--     valid" on the code field before the team even submits.
--   - blocked attempts are in Supabase → Logs → Postgres (search "unknown society code")
--
-- Add a partner: insert a row into public.partner_codes. Switch one off: status = 'Inactive'.
-- =============================================================================

create table if not exists public.partner_codes (
  code         text primary key check (code = upper(code) and code !~ '\s'),
  partner      text not null,            -- shown on the form and in the CRM, e.g. "FAST PROCOM"
  institution  text not null,            -- the partner's university / college
  status       text not null default 'Active' check (status in ('Active', 'Inactive')),
  discount     int  not null default 500 check (discount >= 0),
  contact_name text,
  contact_info text,
  notes        text,                     -- internal (CRM)
  created_at   timestamptz not null default now()
);

insert into public.partner_codes (code, partner, institution) values
  ('PROCUPXALKAWTHAR', 'Al-Kawthar University',                   'Al-Kawthar University'),
  ('PROCUPXPROCOM',    'FAST PROCOM',                             'FAST NUCES Karachi')
on conflict (code) do nothing;

alter table public.registrations add column if not exists society_code_valid boolean;  -- true when a partner code was used
create index if not exists registrations_society_code_idx on public.registrations (society_code);

-- ---------------------------------------------------------------------------
-- Check the code on every new registration (fires after the spam guard, before the team cap).
-- ---------------------------------------------------------------------------
create or replace function public.registration_partner_code() returns trigger
language plpgsql as $$
begin
  new.society_code := nullif(upper(regexp_replace(coalesce(new.society_code, ''), '\s', '', 'g')), '');
  if new.society_code is null then
    new.society_code_valid := null;
    return new;
  end if;

  if not exists (select 1 from public.partner_codes where code = new.society_code and status = 'Active') then
    -- errcode 23505 + "tid" is the only refusal the current website shows without emailing the
    -- registration to the inbox and reporting success (see security.sql).
    raise exception using
      errcode = '23505',
      message = format('tid_guard blocked: unknown society code %s | team=%s | email=%s', new.society_code, new.team_name, new.lead_email);
  end if;
  new.society_code_valid := true;
  return new;
end $$;

drop trigger if exists registrations_b_partner_code on public.registrations;
create trigger registrations_b_partner_code
  before insert on public.registrations
  for each row execute function public.registration_partner_code();

-- ---------------------------------------------------------------------------
-- Totals per partner (CRM "University Partnerships" page). Rejected teams don't count.
-- ---------------------------------------------------------------------------
create or replace view public.partner_code_stats
with (security_invoker = true) as
select p.code,
       p.partner,
       p.institution,
       p.status,
       p.discount,
       count(r.id) filter (where r.status <> 'Rejected')::int                                   as registrations,
       count(r.id) filter (where r.status = 'Confirmed')::int                                   as confirmed,
       count(r.id) filter (where r.status = 'Pending verification')::int                        as pending,
       count(r.id) filter (where r.status <> 'Rejected' and r.competition = 'build-karo')::int  as build_karo,
       count(r.id) filter (where r.status <> 'Rejected' and r.competition = 'logic-lagao')::int as logic_lagao,
       coalesce(sum(r.amount_paid) filter (where r.status <> 'Rejected'), 0)::int               as amount_paid,
       max(r.created_at) filter (where r.status <> 'Rejected')                                  as last_registration_at
  from public.partner_codes p
  left join public.registrations r on r.society_code = p.code
 group by p.code;

alter table public.partner_codes enable row level security;
revoke all on public.partner_codes, public.partner_code_stats from anon, authenticated;
revoke execute on function public.registration_partner_code() from public, anon, authenticated;
