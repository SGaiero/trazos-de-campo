-- =============================================================================
-- Admin · reparación final de FKs hacia products
--
-- La migración 20261125000200 falló al comparar nombres de tabla como texto
-- (`regclass::text`) porque Postgres devolvió `order_items` sin el schema.
-- Resultado: order_items quedó con la FK nueva, pero las otras dos tablas
-- conservaron la restricción vieja.
--
-- Este script es idempotente: elimina TODAS las FKs hacia products en las
-- tres tablas, usando OIDs (no texto), y las vuelve a crear con SET NULL.
-- =============================================================================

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

alter table public.order_items
  alter column product_id drop not null;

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

alter table public.stock_movements
  alter column product_id drop not null;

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
