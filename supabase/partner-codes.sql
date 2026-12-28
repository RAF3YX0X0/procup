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
--   - sets registrations.society_code_valid (true / false)
--   - for an unknown code, adds the PKR 500 back onto expected_amount, so the team shows
--     as underpaid in the CRM instead of getting a discount it shouldn't have
-- The next website version also checks the code on the form (and refuses unknown codes).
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

alter table public.registrations add column if not exists society_code_valid boolean;
create index if not exists registrations_society_code_idx on public.registrations (society_code);

-- ---------------------------------------------------------------------------
-- Check the code on every new registration (fires after the spam guard, before the team cap).
-- ---------------------------------------------------------------------------
create or replace function public.registration_partner_code() returns trigger
language plpgsql as $$
declare
  p           public.partner_codes;
  early_ends  constant timestamptz := '2026-12-27 23:59:59+05';
begin
  new.society_code := nullif(upper(regexp_replace(coalesce(new.society_code, ''), '\s', '', 'g')), '');
  if new.society_code is null then
    new.society_code_valid := null;
    return new;
  end if;

  select * into p from public.partner_codes where code = new.society_code and status = 'Active';
  new.society_code_valid := found;

  -- The current website discounts any society code after early bird (not for MAJU teams, who pay
  -- early bird anyway, and not alongside an ambassador code). Undo that for unknown codes.
  if not found
     and not coalesce(new.maju, false)
     and nullif(btrim(coalesce(new.ambassador_code, '')), '') is null
     and now() > early_ends then
    new.expected_amount := new.expected_amount + 500;
  end if;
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
