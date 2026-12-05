-- Run this once in Supabase SQL Editor. Keep RLS enabled and do not add anon policies.
create table if not exists public.meeting_settings (
  id text primary key check (id = 'default'),
  title text not null default 'Arena Web Security Student Private Meeting',
  meeting_date text not null default 'আজ',
  time_zone text not null default 'বাংলাদেশ সময় রাত ৯:৩০ মিনিট',
  join_url text not null default '',
  copy jsonb not null default '{}'::jsonb,
  ads_enabled boolean not null default false,
  ad_provider text not null default 'custom',
  ad_code text not null default '',
  ad_position text not null default 'before_form',
  updated_at timestamptz not null default now()
);

alter table public.meeting_settings add column if not exists copy jsonb not null default '{}'::jsonb;
alter table public.meeting_settings add column if not exists ads_enabled boolean not null default false;
alter table public.meeting_settings add column if not exists ad_provider text not null default 'custom';
alter table public.meeting_settings add column if not exists ad_code text not null default '';
alter table public.meeting_settings add column if not exists ad_position text not null default 'before_form';

create table if not exists public.registrations (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null,
  email_key text not null,
  phone_key text not null,
  country text not null,
  role text not null default 'Student / Learner',
  interest text not null default 'Not provided'
);

-- Safe for an existing installation that ran an earlier version of this schema.
alter table public.registrations add column if not exists interest text not null default 'Not provided';
alter table public.registrations add column if not exists email_key text;
alter table public.registrations add column if not exists phone_key text;

-- Preserve the entered email/phone, while unique canonical keys block Gmail aliases and phone formatting variants.
update public.registrations
set email_key = regexp_replace(split_part(split_part(lower(btrim(email)), '@', 1), '+', 1), '\.', '', 'g') || '@gmail.com',
    phone_key = regexp_replace(phone, '[^0-9]', '', 'g')
where email_key is null or phone_key is null;

alter table public.registrations alter column email_key set not null;
alter table public.registrations alter column phone_key set not null;

-- Keep a canonical identifier registry so previous duplicate records remain intact,
-- while new duplicates are rejected safely, including concurrent submissions.
create table if not exists public.registration_identity_keys (
  key_type text not null check (key_type in ('email', 'phone')),
  key_value text not null,
  registration_id bigint not null references public.registrations(id) on delete cascade,
  primary key (key_type, key_value)
);

insert into public.registration_identity_keys (key_type, key_value, registration_id)
select 'email', email_key, id from (
  select distinct on (email_key) email_key, id from public.registrations order by email_key, created_at, id
) email_keys
on conflict (key_type, key_value) do nothing;

insert into public.registration_identity_keys (key_type, key_value, registration_id)
select 'phone', phone_key, id from (
  select distinct on (phone_key) phone_key, id from public.registrations order by phone_key, created_at, id
) phone_keys
on conflict (key_type, key_value) do nothing;

create or replace function public.claim_registration_identity()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('email:' || new.email_key, 0));
  perform pg_advisory_xact_lock(hashtextextended('phone:' || new.phone_key, 0));

  if exists (
    select 1 from public.registration_identity_keys
    where (key_type = 'email' and key_value = new.email_key)
       or (key_type = 'phone' and key_value = new.phone_key)
  ) then
    raise exception 'duplicate registration identifier' using errcode = '23505';
  end if;

  insert into public.registration_identity_keys (key_type, key_value, registration_id)
  values ('email', new.email_key, new.id), ('phone', new.phone_key, new.id);
  return new;
end;
$$;

drop trigger if exists claim_registration_identity_after_insert on public.registrations;
create trigger claim_registration_identity_after_insert
after insert on public.registrations
for each row execute function public.claim_registration_identity();

alter table public.meeting_settings enable row level security;
alter table public.registrations enable row level security;
alter table public.registration_identity_keys enable row level security;

insert into public.meeting_settings (id) values ('default') on conflict (id) do nothing;

