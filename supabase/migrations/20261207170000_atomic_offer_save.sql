-- Keep offer data and its model/variant scope changes atomic.
-- This runs as the authenticated caller so the existing RLS policies remain in force.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

create or replace function public.save_offer_with_links(
  p_offer_id uuid,
  p_name text,
  p_discount_type text,
  p_discount_value numeric,
  p_scope text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_is_enabled boolean,
  p_scooter_ids uuid[],
  p_variant_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_offer_id uuid;
begin
  if p_offer_id is null then
    insert into public.offers (
      name, discount_type, discount_value, scope, starts_at, ends_at, is_enabled
    )
    values (
      p_name, p_discount_type, p_discount_value, p_scope, p_starts_at, p_ends_at, p_is_enabled
    )
    returning id into saved_offer_id;
  else
    update public.offers
    set
      name = p_name,
      discount_type = p_discount_type,
      discount_value = p_discount_value,
      scope = p_scope,
      starts_at = p_starts_at,
      ends_at = p_ends_at,
      is_enabled = p_is_enabled
    where id = p_offer_id
    returning id into saved_offer_id;

    if saved_offer_id is null then
      raise exception 'Offer not found' using errcode = 'P0002';
    end if;
  end if;

  delete from public.offer_scooters where offer_id = saved_offer_id;
  delete from public.offer_variants where offer_id = saved_offer_id;

  if p_scope = 'models' then
    insert into public.offer_scooters (offer_id, scooter_id)
    select saved_offer_id, selected.scooter_id
    from pg_catalog.unnest(coalesce(p_scooter_ids, array[]::uuid[])) as selected(scooter_id);
  elsif p_scope = 'variants' then
    insert into public.offer_variants (offer_id, variant_id)
    select saved_offer_id, selected.variant_id
    from pg_catalog.unnest(coalesce(p_variant_ids, array[]::uuid[])) as selected(variant_id);
  end if;

  return saved_offer_id;
end;
$$;

revoke all on function public.save_offer_with_links(
  uuid, text, text, numeric, text, timestamptz, timestamptz, boolean, uuid[], uuid[]
) from public, anon;
grant execute on function public.save_offer_with_links(
  uuid, text, text, numeric, text, timestamptz, timestamptz, boolean, uuid[], uuid[]
) to authenticated;
