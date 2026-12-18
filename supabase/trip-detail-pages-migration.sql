-- Run once in Supabase Dashboard → SQL Editor → New query.
-- Adds editable copy and day-by-day itinerary data for crawlable tour pages.
alter table public.trips
  add column if not exists slug text,
  add column if not exists description_en text not null default '',
  add column if not exists description_mr text not null default '',
  add column if not exists itinerary_en jsonb not null default '[]'::jsonb,
  add column if not exists itinerary_mr jsonb not null default '[]'::jsonb;

update public.trips
set slug = trim(both '-' from regexp_replace(lower(name_en), '[^a-z0-9]+', '-', 'g'))
where slug is null or slug = '';

create unique index if not exists trips_slug_unique on public.trips (slug) where slug is not null;
