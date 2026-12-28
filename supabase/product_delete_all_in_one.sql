-- =============================================================================
-- Admin · borrar productos conservando el historial (TODO EN UNO)
--
-- Pegá este archivo completo en el SQL Editor de Supabase y ejecutalo una vez.
-- Reemplaza a las migraciones 20261125000100, 20261125000200 y
-- 20261125000300. Es idempotente: podés correrlo las veces que quieras,
-- incluso si ya aplicaste alguna de esas migraciones.
--
-- QUÉ HACE
--   order_items.product_id            -> nullable + ON DELETE SET NULL
--   order_item_components.product_id  -> nullable + ON DELETE SET NULL
--   stock_movements.product_id        -> nullable + ON DELETE SET NULL
--   combo_items.component_id          -> se deja RESTRICT a propósito
--
-- Los pedidos guardan name_snapshot, product_kind, precios y costos, así que
-- al borrar el producto solo se pierde el enlace, no el historial.
--
-- IMPORTANTE: si una cookie sigue siendo componente de un combo, el borrado
-- sigue bloqueado. Hay que sacarla del combo primero (o archivarla).
-- =============================================================================

-- 1) Eliminar CUALQUIER foreign key hacia products en las tres tablas, sin
--    depender del nombre del constraint. Comparamos por OID, no por texto:
--    regclass::text puede devolver "order_items" sin el prefijo "public" y
--    hacer que el filtro no matchee nada (ese fue el bug de la migración 002).
do $$
declare
  r record;
begin
  for r in
    select c.conname, c.conrelid::regclass as tbl
    from pg_constraint c
    where c.confrelid = 'public.products'::regclass
      and c.contype = 'f'
      and c.conrelid in (
        'public.order_items'::regclass,
        'public.order_item_components'::regclass,
        'public.stock_movements'::regclass
      )
  loop
    execute format('alter table %s drop constraint %I', r.tbl, r.conname);
  end loop;
end $$;

-- 2) order_items: permitir product_id nulo.
alter table public.order_items
  alter column product_id drop not null;

-- 3) order_item_components: su PK compuesta incluía product_id, así que hay
--    que reemplazarla por una surrogate key y conservar la unicidad.
alter table public.order_item_components
  add column if not exists id bigint generated always as identity;

do $$
declare
  r record;
begin
  for r in
    select conname
    from pg_constraint
    where conrelid = 'public.order_item_components'::regclass
      and contype = 'p'
  loop
    execute format(
      'alter table public.order_item_components drop constraint %I',
      r.conname
    );
  end loop;
end $$;

alter table public.order_item_components
  add constraint order_item_components_pkey primary key (id);

alter table public.order_item_components
  drop constraint if exists order_item_components_unique_component;

alter table public.order_item_components
  add constraint order_item_components_unique_component
    unique (order_item_id, product_id);

alter table public.order_item_components
  alter column product_id drop not null;

-- 4) stock_movements: permitir product_id nulo para no borrar la auditoría.
alter table public.stock_movements
  alter column product_id drop not null;

-- 5) Recrear las tres FKs con SET NULL.
alter table public.order_items
  add constraint order_items_product_id_fkey
    foreign key (product_id) references public.products (id)
    on delete set null;

alter table public.order_item_components
  add constraint order_item_components_product_id_fkey
    foreign key (product_id) references public.products (id)
    on delete set null;

alter table public.stock_movements
  add constraint stock_movements_product_id_fkey
    foreign key (product_id) references public.products (id)
    on delete set null;

notify pgrst, 'reload schema';

-- 6) Verificación: las tres tablas deben figurar con delete_rule = SET NULL.
--    Si aparece otra restricción hacia products con RESTRICT/NO ACTION,
--    pegá este resultado en el chat.
select
  c.conrelid::regclass as tabla,
  c.conname as constraint_name,
  pg_get_constraintdef(c.oid) as definicion
from pg_constraint c
where c.confrelid = 'public.products'::regclass
  and c.contype = 'f'
order by 1, 2;
