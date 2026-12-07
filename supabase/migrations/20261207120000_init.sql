-- Electric Scooty showroom schema.
-- Run in the Supabase SQL editor, or with the Supabase CLI:
--   supabase db push
--
-- Prices are stored without discounts. The application calculates the
-- customer price in src/lib/pricing.ts and never stacks overlapping offers.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.showroom_settings (
  id integer primary key default 1 check (id = 1),
  name text not null default 'Biswajit Power Hub',
  tagline text not null default 'Find your next ride.',
  subtitle text not null default 'Explore our electric Scooty models.',
  logo_path text,
  phones jsonb not null default '[]'::jsonb,
  whatsapp text,
  address text,
  maps_url text,
  maps_embed_url text,
  opening_hours jsonb not null default '[]'::jsonb,
  social_links jsonb not null default '[]'::jsonb,
  meta_title text,
  meta_description text,
  accent_color text not null default '#1D4ED8',
  profile jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.showroom_settings (id, name, meta_title, meta_description)
values (
  1,
  'Biswajit Power Hub',
  'Biswajit Power Hub',
  'Browse electric Scooty models, battery options and current showroom offers.'
)
on conflict (id) do nothing;

create table if not exists public.scooters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  specifications jsonb not null default '[]'::jsonb,
  colours jsonb not null default '[]'::jsonb,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.scooter_images (
  id uuid primary key default gen_random_uuid(),
  scooter_id uuid not null references public.scooters (id) on delete cascade,
  storage_path text not null,
  alt text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.batteries (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  name text not null,
  chemistry text not null,
  voltage numeric(8, 2) not null check (voltage > 0),
  capacity_ah numeric(8, 2) not null check (capacity_ah > 0),
  warranty text not null default '',
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.variants (
  id uuid primary key default gen_random_uuid(),
  scooter_id uuid not null references public.scooters (id) on delete cascade,
  battery_id uuid not null references public.batteries (id) on delete restrict,
  selling_price numeric(12, 2) not null check (selling_price >= 0),
  range_km numeric(8, 1) check (range_km is null or range_km >= 0),
  charging_time text,
  availability text not null default 'in_stock' check (
    availability in ('in_stock', 'limited', 'out_of_stock', 'on_order')
  ),
  display_order integer not null default 0,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (scooter_id, battery_id)
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  discount_type text not null check (discount_type in ('fixed', 'percentage')),
  discount_value numeric(12, 2) not null check (discount_value > 0),
  scope text not null check (scope in ('global', 'models', 'variants')),
  starts_at timestamptz,
  ends_at timestamptz,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (discount_type <> 'percentage' or discount_value <= 100),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table if not exists public.offer_scooters (
  offer_id uuid not null references public.offers (id) on delete cascade,
  scooter_id uuid not null references public.scooters (id) on delete cascade,
  primary key (offer_id, scooter_id)
);

create table if not exists public.offer_variants (
  offer_id uuid not null references public.offers (id) on delete cascade,
  variant_id uuid not null references public.variants (id) on delete cascade,
  primary key (offer_id, variant_id)
);

create table if not exists public.advertisements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  link_url text,
  desktop_path text,
  mobile_path text,
  display_order integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (desktop_path is not null or mobile_path is not null),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

drop trigger if exists set_showroom_settings_updated_at on public.showroom_settings;
create trigger set_showroom_settings_updated_at
before update on public.showroom_settings
for each row execute function public.set_updated_at();

drop trigger if exists set_scooters_updated_at on public.scooters;
create trigger set_scooters_updated_at
before update on public.scooters
for each row execute function public.set_updated_at();

drop trigger if exists set_batteries_updated_at on public.batteries;
create trigger set_batteries_updated_at
before update on public.batteries
for each row execute function public.set_updated_at();

drop trigger if exists set_variants_updated_at on public.variants;
create trigger set_variants_updated_at
before update on public.variants
for each row execute function public.set_updated_at();

drop trigger if exists set_offers_updated_at on public.offers;
create trigger set_offers_updated_at
before update on public.offers
for each row execute function public.set_updated_at();

drop trigger if exists set_advertisements_updated_at on public.advertisements;
create trigger set_advertisements_updated_at
before update on public.advertisements
for each row execute function public.set_updated_at();

create index if not exists scooters_status_order_idx
  on public.scooters (status, display_order, name);
create index if not exists variants_scooter_idx
  on public.variants (scooter_id, display_order);
create index if not exists advertisements_order_idx
  on public.advertisements (display_order);

alter table public.admin_users enable row level security;
alter table public.showroom_settings enable row level security;
alter table public.scooters enable row level security;
alter table public.scooter_images enable row level security;
alter table public.batteries enable row level security;
alter table public.variants enable row level security;
alter table public.offers enable row level security;
alter table public.offer_scooters enable row level security;
alter table public.offer_variants enable row level security;
alter table public.advertisements enable row level security;

drop policy if exists "admin read admin users" on public.admin_users;
create policy "admin read admin users"
on public.admin_users for select
to authenticated
using (public.is_admin());

drop policy if exists "admin manage admin users" on public.admin_users;
create policy "admin manage admin users"
on public.admin_users for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "public read settings" on public.showroom_settings;
create policy "public read settings"
on public.showroom_settings for select
to anon, authenticated
using (true);

drop policy if exists "admin update settings" on public.showroom_settings;
create policy "admin update settings"
on public.showroom_settings for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "read scooters" on public.scooters;
create policy "read scooters"
on public.scooters for select
to anon, authenticated
using (status = 'published' or public.is_admin());

drop policy if exists "admin insert scooters" on public.scooters;
create policy "admin insert scooters"
on public.scooters for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin update scooters" on public.scooters;
create policy "admin update scooters"
on public.scooters for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin delete scooters" on public.scooters;
create policy "admin delete scooters"
on public.scooters for delete
to authenticated
using (public.is_admin());

drop policy if exists "read scooter images" on public.scooter_images;
create policy "read scooter images"
on public.scooter_images for select
to anon, authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.scooters
    where scooters.id = scooter_images.scooter_id
      and scooters.status = 'published'
  )
);

drop policy if exists "admin insert scooter images" on public.scooter_images;
create policy "admin insert scooter images"
on public.scooter_images for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin update scooter images" on public.scooter_images;
create policy "admin update scooter images"
on public.scooter_images for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin delete scooter images" on public.scooter_images;
create policy "admin delete scooter images"
on public.scooter_images for delete
to authenticated
using (public.is_admin());

drop policy if exists "read batteries" on public.batteries;
create policy "read batteries"
on public.batteries for select
to anon, authenticated
using (status = 'active' or public.is_admin());

drop policy if exists "admin insert batteries" on public.batteries;
create policy "admin insert batteries"
on public.batteries for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin update batteries" on public.batteries;
create policy "admin update batteries"
on public.batteries for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin delete batteries" on public.batteries;
create policy "admin delete batteries"
on public.batteries for delete
to authenticated
using (public.is_admin());

drop policy if exists "read variants" on public.variants;
create policy "read variants"
on public.variants for select
to anon, authenticated
using (
  public.is_admin()
  or (
    status = 'active'
    and exists (
      select 1 from public.scooters
      where scooters.id = variants.scooter_id
        and scooters.status = 'published'
    )
  )
);

drop policy if exists "admin insert variants" on public.variants;
create policy "admin insert variants"
on public.variants for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin update variants" on public.variants;
create policy "admin update variants"
on public.variants for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin delete variants" on public.variants;
create policy "admin delete variants"
on public.variants for delete
to authenticated
using (public.is_admin());

drop policy if exists "read offers" on public.offers;
create policy "read offers"
on public.offers for select
to anon, authenticated
using (
  public.is_admin()
  or (
    is_enabled
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  )
);

drop policy if exists "admin insert offers" on public.offers;
create policy "admin insert offers"
on public.offers for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin update offers" on public.offers;
create policy "admin update offers"
on public.offers for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin delete offers" on public.offers;
create policy "admin delete offers"
on public.offers for delete
to authenticated
using (public.is_admin());

drop policy if exists "read offer scooters" on public.offer_scooters;
create policy "read offer scooters"
on public.offer_scooters for select
to anon, authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.offers
    where offers.id = offer_scooters.offer_id
      and offers.is_enabled
      and (offers.starts_at is null or offers.starts_at <= now())
      and (offers.ends_at is null or offers.ends_at > now())
  )
);

drop policy if exists "admin insert offer scooters" on public.offer_scooters;
create policy "admin insert offer scooters"
on public.offer_scooters for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin delete offer scooters" on public.offer_scooters;
create policy "admin delete offer scooters"
on public.offer_scooters for delete
to authenticated
using (public.is_admin());

drop policy if exists "read offer variants" on public.offer_variants;
create policy "read offer variants"
on public.offer_variants for select
to anon, authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.offers
    where offers.id = offer_variants.offer_id
      and offers.is_enabled
      and (offers.starts_at is null or offers.starts_at <= now())
      and (offers.ends_at is null or offers.ends_at > now())
  )
);

drop policy if exists "admin insert offer variants" on public.offer_variants;
create policy "admin insert offer variants"
on public.offer_variants for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin delete offer variants" on public.offer_variants;
create policy "admin delete offer variants"
on public.offer_variants for delete
to authenticated
using (public.is_admin());

drop policy if exists "read advertisements" on public.advertisements;
create policy "read advertisements"
on public.advertisements for select
to anon, authenticated
using (
  public.is_admin()
  or (
    is_enabled
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  )
);

drop policy if exists "admin insert advertisements" on public.advertisements;
create policy "admin insert advertisements"
on public.advertisements for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin update advertisements" on public.advertisements;
create policy "admin update advertisements"
on public.advertisements for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin delete advertisements" on public.advertisements;
create policy "admin delete advertisements"
on public.advertisements for delete
to authenticated
using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read media" on storage.objects;
create policy "public read media"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'media');

drop policy if exists "admin insert media" on storage.objects;
create policy "admin insert media"
on storage.objects for insert
to authenticated
with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admin update media" on storage.objects;
create policy "admin update media"
on storage.objects for update
to authenticated
using (bucket_id = 'media' and public.is_admin())
with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media"
on storage.objects for delete
to authenticated
using (bucket_id = 'media' and public.is_admin());
