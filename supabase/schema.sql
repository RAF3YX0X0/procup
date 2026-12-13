-- ProCUP 2027 · Supabase schema
-- Run once in the Supabase dashboard: SQL Editor → New query → paste this file → Run.
-- Safe to re-run (everything is "if not exists" / "or replace").
--
-- Creates
--   registrations          team registrations (Build Karo, Logic Lagao, Finovate), capped per competition
--   competition_caps       the team limit per competition
--   payment-screenshots    private Storage bucket for the payment screenshots uploaded on the form
--
-- Brand ambassador and sponsorship forms are emailed to CodeCraft.Society@jinnah.edu, not stored here.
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
  ('build-karo', 50),   -- AI Hackathon
  ('finovate', 50),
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
revoke all on public.competition_capacity from anon, authenticated;
