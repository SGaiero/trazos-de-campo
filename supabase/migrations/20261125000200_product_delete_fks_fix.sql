-- =============================================================================
-- Admin · idsempotente: relajar TODAS las FKs hacia products que bloquean el
-- borrado, sin depender de que el nombre del constraint sea el estándar.
--
-- Si la migración 20261125000100 se cortó a mitad o la base tenía nombres
-- distintos, este script elimina cualquier FK hacia products en esas tres
-- tablas y la vuelve a crear con ON DELETE SET NULL.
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
