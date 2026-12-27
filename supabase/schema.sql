-- ProCUP 2027 · Supabase schema
-- Run once in the Supabase dashboard: SQL Editor → New query → paste this file → Run.
-- Safe to re-run (everything is "if not exists" / "or replace").
-- After this file, also run supabase/security.sql (anti-spam guards). Re-running this file resets
-- create_ambassador() to the unguarded version, so run security.sql again afterwards.
--
-- Creates
--   registrations          team registrations (Build Karo, Logic Lagao), capped per competition
--   competition_caps       the team limit per competition
--   payment-screenshots    private Storage bucket for the payment screenshots uploaded on the form
--   ambassadors            brand ambassadors and their codes (PC-<name>-<institution>-<serial>)
--   ambassador_leaderboard registrations per ambassador code (rankings on /ambassadors and in the CRM)
--
-- Sponsorship and contact forms are emailed to CodeCraft.Society@jinnah.edu, not stored here.
--
-- Only the website's server (service-role key) reads or writes these. Row Level Security is on with
-- no policies, so the public anon key can't read or write anything.

-- ---------------------------------------------------------------------------
-- Team caps
-- ---------------------------------------------------------------------------
create table if not exists public.competition_caps (
  competition text primary key,
  max_teams   int  not null check (max_teams >= 0)
);

insert into public.competition_caps (competition, max_teams) values
  ('build-karo', 70),   -- AI Hackathon
  ('logic-lagao', 65)   -- Competitive Programming
on conflict (competition) do update set max_teams = excluded.max_teams;

-- ---------------------------------------------------------------------------
-- Registrations
-- ---------------------------------------------------------------------------
create table if not exists public.registrations (
  id                 bigint generated always as identity primary key,
  created_at         timestamptz not null default now(),
  ref                text not null unique,
  status             text not null default 'Pending verification'
                       check (status in ('Pending verification', 'Confirmed', 'Rejected')),
  competition        text not null references public.competition_caps (competition),

  team_name          text not null,
  institution_type   text not null,
  institution        text not null,
  city               text not null,
  team_size          int  not null check (team_size between 2 and 3),

  lead_name          text not null,
  lead_email         text not null,
  lead_whatsapp      text not null,
  members            jsonb not null,           -- [{ name, email, whatsapp, year, institution }]

  ambassador_code    text,
  society_code       text,
  referred_by        text,
  heard_from         text,
  details            jsonb not null default '{}'::jsonb,  -- competition-specific answers

  tid                text not null,
  payer_name         text not null,
  payer_mobile       text not null,
  amount_paid        int  not null,
  expected_amount    int  not null,
  payment_date       date not null,
  any_member_under18 boolean not null,
  maju               boolean not null default false,
  screenshot_path    text                   -- file in the payment-screenshots bucket: <competition>/<ref>.jpg
);

-- Columns added after the first version of this file (no-ops on a fresh install).
alter table public.registrations add column if not exists maju boolean not null default false;
alter table public.registrations add column if not exists screenshot_path text;

create index if not exists registrations_competition_idx on public.registrations (competition, status);
-- One registration per payment: the same transaction ID can't be used twice.
create unique index if not exists registrations_tid_key on public.registrations (upper(btrim(tid)));

-- Enforce the cap atomically. Rejected teams don't count, so rejecting a fake or duplicate entry frees its spot.
create or replace function public.enforce_team_cap() returns trigger
language plpgsql as $$
declare
  cap   int;
  taken int;
begin
  -- Serialise inserts per competition so two teams can't both take the last spot.
  perform pg_advisory_xact_lock(hashtext('procup-cap:' || new.competition));

  select max_teams into cap from public.competition_caps where competition = new.competition;
  if cap is null then
    raise exception 'Unknown competition %', new.competition;
  end if;

  select count(*) into taken
    from public.registrations
   where competition = new.competition and status <> 'Rejected';

  if taken >= cap then
    raise exception 'COMPETITION_FULL' using detail = format('%s is full (%s/%s teams)', new.competition, taken, cap);
  end if;
  return new;
end $$;

drop trigger if exists registrations_cap on public.registrations;
create trigger registrations_cap
  before insert on public.registrations
  for each row execute function public.enforce_team_cap();

-- Spots left per competition (read by the website to show "Registrations full").
create or replace view public.competition_capacity
with (security_invoker = true) as
select c.competition,
       c.max_teams,
       count(r.id) filter (where r.status <> 'Rejected')::int as taken,
       greatest(c.max_teams - count(r.id) filter (where r.status <> 'Rejected'), 0)::int as remaining
  from public.competition_caps c
  left join public.registrations r on r.competition = c.competition
 group by c.competition, c.max_teams;

-- ---------------------------------------------------------------------------
-- Brand ambassadors
-- Codes: PC-<name initials>-<institution initials>-<serial>, e.g. PC-DR-MUET-01. The serial is global
-- (01, 02, 03 … across all ambassadors) and handed out by create_ambassador(), never reused.
-- Teams type the code in the registration form; registrations.ambassador_code stores it uppercased.
-- ---------------------------------------------------------------------------
create table if not exists public.ambassadors (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  serial       int  not null unique,
  code         text not null unique,
  status       text not null default 'Active' check (status in ('Active', 'Inactive')),
  name         text not null,
  email        text,
  phone        text,
  institution  text not null,
  city         text,
  level        text,
  year         text,
  social       text,
  why          text,
  notes        text                     -- internal (CRM)
);
create unique index if not exists ambassadors_email_key on public.ambassadors (lower(btrim(email))) where email is not null;
create index if not exists registrations_ambassador_code_idx on public.registrations (ambassador_code);

-- First ambassadors (added by hand before the website form assigned codes).
insert into public.ambassadors (serial, code, name, institution) values
  (1, 'PC-DR-MUET-01', 'Devraj Raisal',     'MUET SZAB Khairpur'),
  (2, 'PC-MU-IOBM-02', 'Muhammad Usaid',    'Institute of Business Management'),
  (3, 'PC-AAS-KU-03',  'Aisha A. Siddiqui', 'Karachi University'),
  (4, 'PC-Q-KU-04',    'Qurratulain',       'University of Karachi'),
  (5, 'PC-FRK-KU-05',  'Fatima Raza Khan',  'University of Karachi (UBIT)')
on conflict do nothing;

-- Adds an ambassador with the next serial and returns the row. If that email already has a code,
-- returns the existing ambassador instead (applying twice never creates a second code).
create or replace function public.create_ambassador(
  p_name text, p_email text, p_phone text, p_institution text, p_city text, p_level text,
  p_year text, p_social text, p_why text, p_name_initials text, p_institution_initials text
) returns public.ambassadors
language plpgsql as $$
declare
  existing public.ambassadors;
  created  public.ambassadors;
  n        int;
begin
  perform pg_advisory_xact_lock(hashtext('procup-ambassador-serial'));

  if nullif(btrim(p_email), '') is not null then
    select * into existing from public.ambassadors where lower(btrim(email)) = lower(btrim(p_email)) limit 1;
    if found then
      return existing;
    end if;
  end if;

  select coalesce(max(serial), 0) + 1 into n from public.ambassadors;
  insert into public.ambassadors (serial, code, name, email, phone, institution, city, level, year, social, why)
  values (
    n,
    format('PC-%s-%s-%s', upper(p_name_initials), upper(p_institution_initials), lpad(n::text, greatest(2, length(n::text)), '0')),
    btrim(p_name), nullif(btrim(p_email), ''), p_phone, btrim(p_institution), p_city, p_level, p_year, p_social, p_why
  )
  returning * into created;
  return created;
end $$;

-- Registrations per ambassador. Pending and confirmed teams count; rejected teams don't.
create or replace view public.ambassador_leaderboard
with (security_invoker = true) as
select a.id,
       a.code,
       a.name,
       a.institution,
       a.email,
       a.status,
       count(r.id) filter (where r.status <> 'Rejected')::int  as registrations,
       count(r.id) filter (where r.status = 'Confirmed')::int  as confirmed,
       count(r.id) filter (where r.status = 'Pending verification')::int as pending,
       max(r.created_at) filter (where r.status <> 'Rejected') as last_registration_at
  from public.ambassadors a
  left join public.registrations r on upper(btrim(r.ambassador_code)) = a.code
 group by a.id;

-- ---------------------------------------------------------------------------
-- Payment screenshots (private bucket, JPEG only, 2 MB max; the site compresses to ~450 KB)
-- View them in the dashboard: Storage → payment-screenshots → <competition>/<ref>.jpg
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-screenshots', 'payment-screenshots', false, 2097152, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- Lock everything down to the service role
-- ---------------------------------------------------------------------------
alter table public.competition_caps        enable row level security;
alter table public.registrations           enable row level security;
alter table public.ambassadors             enable row level security;
revoke all on public.competition_capacity from anon, authenticated;
revoke all on public.ambassador_leaderboard from anon, authenticated;
revoke execute on function public.create_ambassador(text, text, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
