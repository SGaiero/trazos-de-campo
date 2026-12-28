-- =============================================================================
-- Admin · borrar productos conservando el historial de pedidos
--
-- Las FKs hacia products eran RESTRICT, así que un producto entregado no se
-- podía borrar aunque order_items/order_item_components ya guardan snapshots
-- de nombre, precio y costo. Pasan a ON DELETE SET NULL: el pedido queda
-- intacto y solo se pierde el enlace al producto ya eliminado.
--
-- `order_item_components` tenía clave primaria compuesta que incluía
-- product_id; para poder ponerlo nullable se reemplaza por una surrogate key
-- y se conserva la unicidad por (order_item_id, product_id).
--
-- combo_items.component_id sigue en RESTRICT: una cookie usada por un combo
-- no se puede borrar sin romper la receta.
-- =============================================================================

alter table public.order_items
  drop constraint if exists order_items_product_id_fkey;

alter table public.order_items
  alter column product_id drop not null;

alter table public.order_items
  add constraint order_items_product_id_fkey
    foreign key (product_id) references public.products (id)
    on delete set null;

alter table public.order_item_components
  drop constraint if exists order_item_components_product_id_fkey;

alter table public.order_item_components
  add column if not exists id bigint generated always as identity;

alter table public.order_item_components
  drop constraint if exists order_item_components_pkey;

alter table public.order_item_components
  add constraint order_item_components_pkey primary key (id);

alter table public.order_item_components
  drop constraint if exists order_item_components_unique_component;

alter table public.order_item_components
  add constraint order_item_components_unique_component
    unique (order_item_id, product_id);

alter table public.order_item_components
  alter column product_id drop not null;

alter table public.order_item_components
  add constraint order_item_components_product_id_fkey
    foreign key (product_id) references public.products (id)
    on delete set null;

alter table public.stock_movements
  drop constraint if exists stock_movements_product_id_fkey;

alter table public.stock_movements
  alter column product_id drop not null;

alter table public.stock_movements
  add constraint stock_movements_product_id_fkey
    foreign key (product_id) references public.products (id)
    on delete set null;

notify pgrst, 'reload schema';
