-- Integrity Rising / The Integrity Movement
-- Migration 006: private, account-linked daily wellness check-ins.
-- Apply after migration 005.

create table if not exists public.daily_wellness_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  checkin_date date not null default current_date,
  mood text not null check (mood in ('great','good','okay','low','overwhelmed')),
  stress_level smallint not null default 3 check (stress_level between 1 and 5),
  energy_level smallint not null default 3 check (energy_level between 1 and 5),
  intention text not null default '' check (char_length(intention) <= 300),
  note text not null default '' check (char_length(note) <= 600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, checkin_date)
);

create index if not exists daily_wellness_checkins_user_date_idx
  on public.daily_wellness_checkins(user_id, checkin_date desc);

drop trigger if exists daily_wellness_checkins_set_updated_at
  on public.daily_wellness_checkins;

create trigger daily_wellness_checkins_set_updated_at
before update on public.daily_wellness_checkins
for each row execute function public.set_updated_at();

alter table public.daily_wellness_checkins enable row level security;

drop policy if exists "Members manage own daily wellness check-ins"
  on public.daily_wellness_checkins;

create policy "Members manage own daily wellness check-ins"
on public.daily_wellness_checkins
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Explicitly expose this table only to signed-in members through the Data API.
-- RLS above still limits each member to their own rows.
grant select, insert, update, delete
on table public.daily_wellness_checkins to authenticated;

-- No anonymous access is granted.
