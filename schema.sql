-- Run this once in Supabase SQL Editor. Keep RLS enabled and do not add anon policies.
create table if not exists public.meeting_settings (
  id text primary key check (id = 'default'),
  title text not null default 'Arena Web Security Student Private Meeting',
  meeting_date text not null default 'আজ',
  time_zone text not null default 'বাংলাদেশ সময় রাত ৯:৩০ মিনিট',
  join_url text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.registrations (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null,
  country text not null,
  role text not null default 'Student / Learner',
  interest text not null default 'Not provided'
);

-- Safe for an existing installation that ran an earlier version of this schema.
alter table public.registrations add column if not exists interest text not null default 'Not provided';

alter table public.meeting_settings enable row level security;
alter table public.registrations enable row level security;

insert into public.meeting_settings (id) values ('default') on conflict (id) do nothing;
