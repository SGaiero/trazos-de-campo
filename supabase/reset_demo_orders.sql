-- =============================================================================
-- Reset demo activity (keeps the catalog and pickup slots).
--
-- The dashboard cards (balance, pipeline, revenue) and the calendar are not
-- hardcoded: they are computed from the orders table. `seed.sql` inserts three
-- sample orders, so a fresh database shows those numbers.
--
-- Run this once in the Supabase SQL Editor to remove only the demo orders:
--   * restores the stock those orders had reserved,
--   * removes their stock-movement audit rows,
--   * deletes the orders (line items and combo snapshots cascade).
--
-- Your products, combos, images, costs, pickup slots and admin users are kept.
-- It is safe to run more than once.
-- =============================================================================

begin;

create temporary table demo_orders on commit drop as
select o.id
from public.orders o
where o.customer_email in (
    'lucia@example.com',
    'santiago@example.com',
    'martina@example.com'
  )
  or o.customer_email ilike '%@example.com'
  -- Order created during the initial end-to-end checkout test.
  or o.code = 'CP-56F0CB538C';

-- Restore stock only for orders that still hold reserved stock. Cancelled
-- orders already restored it (`stock_restored = true`), so skip them.
with movements as (
  select sm.product_id, sum(-sm.delta)::int as quantity
  from public.stock_movements sm
  join public.orders o on o.id = sm.order_id
  where sm.order_id in (select id from demo_orders)
    and sm.reason = 'reservation'
    and not o.stock_restored
  group by sm.product_id
)
update public.products p
set stock = p.stock + m.quantity
from movements m
where p.id = m.product_id;

-- Remove the audit trail for those orders before deleting them, otherwise the
-- `order_id` foreign key would be set to null and the rows would linger.
delete from public.stock_movements
where order_id in (select id from demo_orders);

delete from public.orders
where id in (select id from demo_orders);

commit;
