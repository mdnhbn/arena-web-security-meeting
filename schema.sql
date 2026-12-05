-- Run this once in Supabase SQL Editor. Keep RLS enabled and do not add anon policies.
create table if not exists public.meeting_settings (
  id text primary key check (id = 'default'),
  title text not null default 'Arena OF Security — আলোচনা সভা',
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
  role text not null
);

alter table public.meeting_settings enable row level security;
alter table public.registrations enable row level security;

insert into public.meeting_settings (id) values ('default') on conflict (id) do nothing;

