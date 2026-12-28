-- =============================================================================
-- Trazos de campo · Adaptación para venta de dibujos y obras de arte
-- PostgreSQL 15+ / Supabase
--
-- Cambios principales respecto de la base original:
--   * Prefijo de pedidos: `TC-` (Trazos de campo).
--   * Nuevos campos en `products`: `artwork_type`, `technique`, `dimensions`,
--     `framed` para fichas profesionales de dibujos/láminas.
--   * Vista `catalog_items` actualizada con esos campos al final (Postgres no
--     permite intercalar columnas con CREATE OR REPLACE VIEW).
--   * Retiros habilitados para cualquier día de la semana (elegible por la
--     dueña desde /admin/availability), eliminando la restricción de sábados
--     y domingos.
--   * Registro automático en `admin_users` si `martihaneck@gmail.com` ya
--     existe en `auth.users`.
-- =============================================================================

-- 1. Ajustes del negocio
update public.app_settings
set
  business_timezone = 'America/Argentina/Buenos_Aires',
  order_prefix = 'TC'
where id;

alter table public.orders
  alter column code set default ('TC-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)));

-- 2. Campos específicos para obras / dibujos
alter table public.products
  add column if not exists artwork_type text,
  add column if not exists technique text not null default '',
  add column if not exists dimensions text not null default '',
  add column if not exists framed boolean not null default false;

do $$ begin
  alter table public.products
    add constraint products_artwork_type_check
    check (artwork_type is null or artwork_type in ('original', 'print'));
exception when duplicate_object then null; end $$;

comment on column public.products.artwork_type is
  'Tipo de obra: original (pieza única) o print (lámina/reproducción).';
comment on column public.products.technique is
  'Técnica y soporte (ej.: Grafito sobre papel, Acuarela, Tinta china).';
comment on column public.products.dimensions is
  'Medidas de la obra (ej.: 21 × 29,7 cm (A4)).';
comment on column public.products.framed is
  'Indica si el dibujo se entrega enmarcado.';

-- 3. Vista pública del catálogo con los nuevos campos al final
create or replace view public.catalog_items
with (security_invoker = true)
as
select
  p.id,
  p.kind,
  p.slug,
  p.name,
  p.description,
  p.price_cents,
  p.available_from,
  p.is_active,
  p.allergens,
  case
    when p.kind = 'cookie' then coalesce(p.stock, 0)
    else coalesce((
      select min(floor(c.stock::numeric / ci.quantity))::integer
      from public.combo_items ci
      join public.products c on c.id = ci.component_id
      where ci.combo_id = p.id
        and c.is_active = true
        and c.available_from <= current_date
    ), 0)
  end as available_stock,
  (p.available_from <= current_date) as released,
  coalesce((
    select jsonb_agg(
      jsonb_build_object('url', pi.url, 'alt', pi.alt)
      order by pi.position, pi.created_at
    )
    from public.product_images pi
    where pi.product_id = p.id
  ), '[]'::jsonb) as images,
  case
    when p.kind = 'combo' then coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', c.id,
          'name', c.name,
          'slug', c.slug,
          'quantity', ci.quantity
        )
        order by c.name
      )
      from public.combo_items ci
      join public.products c on c.id = ci.component_id
      where ci.combo_id = p.id
    ), '[]'::jsonb)
    else '[]'::jsonb
  end as components,
  p.artwork_type,
  p.technique,
  p.dimensions,
  p.framed
from public.products p
where p.is_active = true;

revoke all on public.catalog_items from public;
grant select on public.catalog_items to anon, authenticated;

-- 4. Habilitar días de retiro para cualquier día de la semana (configurables
--    desde /admin/availability). Reactivamos los próximos 30 días de lunes a
--    domingo para que la dueña decida cuáles dejar abiertos o desactivar.
do $$
declare
  v_timezone text;
begin
  select coalesce(nullif(business_timezone, ''), 'America/Argentina/Buenos_Aires')
  into v_timezone
  from public.app_settings
  where id;

  insert into public.pickup_slots (starts_at, ends_at, capacity, is_active)
  select
    ((d::date + time '00:00') at time zone v_timezone),
    ((d::date + time '23:59') at time zone v_timezone),
    8,
    true
  from generate_series(current_date, current_date + interval '30 days', interval '1 day') as g(d)
  on conflict (starts_at) do update
    set ends_at = excluded.ends_at,
        is_active = true;
end $$;

-- 5. Si la dueña ya creó su cuenta en Auth, habilitarla como admin.
insert into public.admin_users (user_id, email)
select id, email
from auth.users
where lower(email) = 'martihaneck@gmail.com'
on conflict (user_id) do nothing;

notify pgrst, 'reload schema';
