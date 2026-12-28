-- =============================================================================
-- Storefront · 002 · RLS + grants
--
-- Security model
--   anon          -> read-only public catalog (no costs, no orders, no expenses)
--   authenticated -> row access governed by RLS; only admin_users can mutate
--   service_role  -> used by trusted jobs only (never shipped to the browser)
--
-- Public writes go through SECURITY DEFINER RPCs (see 004_rpc.sql) so stock
-- validation and decrement happen in a single atomic transaction.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Admin check
-- SECURITY DEFINER so policies can query admin_users without recursive RLS.
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Enable RLS
-- -----------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.product_costs enable row level security;
alter table public.product_images enable row level security;
alter table public.combo_items enable row level security;
alter table public.pickup_slots enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_item_components enable row level security;
alter table public.stock_movements enable row level security;
alter table public.expenses enable row level security;

-- -----------------------------------------------------------------------------
-- Policies: catalog read (anon + authenticated), admin full access
-- -----------------------------------------------------------------------------
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
on public.products for select
to anon, authenticated
using (is_active = true);

drop policy if exists "products_admin_all" on public.products;
create policy "products_admin_all"
on public.products for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read"
on public.product_images for select
to anon, authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_id and p.is_active = true
  )
);

drop policy if exists "product_images_admin_all" on public.product_images;
create policy "product_images_admin_all"
on public.product_images for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "combo_items_public_read" on public.combo_items;
create policy "combo_items_public_read"
on public.combo_items for select
to anon, authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = combo_id and p.is_active = true
  )
);

drop policy if exists "combo_items_admin_all" on public.combo_items;
create policy "combo_items_admin_all"
on public.combo_items for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "product_costs_admin_all" on public.product_costs;
create policy "product_costs_admin_all"
on public.product_costs for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "pickup_slots_public_read" on public.pickup_slots;
create policy "pickup_slots_public_read"
on public.pickup_slots for select
to anon, authenticated
using (is_active = true and starts_at > now());

drop policy if exists "pickup_slots_admin_all" on public.pickup_slots;
create policy "pickup_slots_admin_all"
on public.pickup_slots for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "orders_admin_all" on public.orders;
create policy "orders_admin_all"
on public.orders for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "order_items_admin_all" on public.order_items;
create policy "order_items_admin_all"
on public.order_items for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "order_item_components_admin_all" on public.order_item_components;
create policy "order_item_components_admin_all"
on public.order_item_components for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "stock_movements_admin_read" on public.stock_movements;
create policy "stock_movements_admin_read"
on public.stock_movements for select
to authenticated
using (public.is_admin());

drop policy if exists "expenses_admin_all" on public.expenses;
create policy "expenses_admin_all"
on public.expenses for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin_users_self_read" on public.admin_users;
create policy "admin_users_self_read"
on public.admin_users for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

-- -----------------------------------------------------------------------------
-- Table grants
-- Public catalog data only for anon. Cost / orders / expenses never granted.
-- -----------------------------------------------------------------------------
revoke all on table public.products from anon;
revoke all on table public.product_images from anon;
revoke all on table public.combo_items from anon;
revoke all on table public.pickup_slots from anon;
revoke all on table public.product_costs from anon;
revoke all on table public.orders from anon;
revoke all on table public.order_items from anon;
revoke all on table public.order_item_components from anon;
revoke all on table public.stock_movements from anon;
revoke all on table public.expenses from anon;
revoke all on table public.admin_users from anon;

grant select on table public.products to anon;
grant select on table public.product_images to anon;
grant select on table public.combo_items to anon;
grant select on table public.pickup_slots to anon;

grant select, insert, update, delete on table
  public.products,
  public.product_costs,
  public.product_images,
  public.combo_items,
  public.pickup_slots,
  public.orders,
  public.order_items,
  public.order_item_components,
  public.expenses
to authenticated;

grant select on table public.stock_movements, public.admin_users to authenticated;
