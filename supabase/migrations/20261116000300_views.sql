-- =============================================================================
-- Storefront · 003 · Read models (views)
--
-- `security_invoker = true` makes the views honour the RLS policies of the
-- caller. The public catalog view omits every private column (cost).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Public catalog
-- -----------------------------------------------------------------------------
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
  end as components
from public.products p
where p.is_active = true;

comment on view public.catalog_items is
  'Public storefront read model. Exposes derived combo stock, never cost.';

revoke all on public.catalog_items from public;
grant select on public.catalog_items to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Pickup slots with their current occupancy (used by checkout + admin)
-- -----------------------------------------------------------------------------
create or replace view public.pickup_slots_availability
with (security_invoker = true)
as
select
  s.id,
  s.starts_at,
  s.ends_at,
  s.capacity,
  s.is_active,
  s.created_at,
  (
    select count(*)::integer
    from public.orders o
    where o.pickup_slot_id = s.id
      and o.status <> 'cancelled'
  ) as booked
from public.pickup_slots s;

revoke all on public.pickup_slots_availability from public;
grant select on public.pickup_slots_availability to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Financial summary (admin only, enforced by RLS on the base tables)
-- -----------------------------------------------------------------------------
create or replace view public.financial_summary
with (security_invoker = true)
as
with delivered_orders as (
  select id, total_cents
  from public.orders
  where status = 'delivered'
),
delivered_cogs as (
  select coalesce(sum(oi.quantity * oi.unit_cost_cents), 0)::bigint as cogs_cents
  from public.order_items oi
  join delivered_orders o on o.id = oi.order_id
),
total_expenses as (
  select coalesce(sum(amount_cents), 0)::bigint as expenses_cents
  from public.expenses
),
pipeline as (
  select
    count(*)::integer as orders,
    coalesce(sum(total_cents), 0)::bigint as revenue_cents
  from public.orders
  where status in ('pending', 'preparing', 'ready')
)
select
  (select count(*)::integer from delivered_orders) as delivered_orders,
  (select coalesce(sum(total_cents), 0)::bigint from delivered_orders) as revenue_cents,
  (select cogs_cents from delivered_cogs) as cogs_cents,
  (select revenue_cents from pipeline) as pipeline_revenue_cents,
  (select orders from pipeline) as pipeline_orders,
  (select expenses_cents from total_expenses) as expenses_cents,
  (select coalesce(sum(total_cents), 0)::bigint from delivered_orders)
    - (select cogs_cents from delivered_cogs) as gross_profit_cents,
  (select coalesce(sum(total_cents), 0)::bigint from delivered_orders)
    - (select cogs_cents from delivered_cogs)
    - (select expenses_cents from total_expenses) as net_balance_cents,
  case
    when (select count(*) from delivered_orders) = 0 then 0
    else round(
      (select coalesce(sum(total_cents), 0)::numeric from delivered_orders)
      / (select count(*) from delivered_orders)
    )::bigint
  end as average_ticket_cents;

revoke all on public.financial_summary from public;
grant select on public.financial_summary to authenticated;

-- -----------------------------------------------------------------------------
-- Daily P&L for the dashboard chart (last 30 days + today)
-- -----------------------------------------------------------------------------
create or replace view public.daily_financials
with (security_invoker = true)
as
with days as (
  select generate_series(
    (current_date - interval '29 days')::date,
    current_date,
    interval '1 day'
  )::date as day
),
revenue as (
  select pickup_at::date as day, sum(total_cents)::bigint as total_cents
  from public.orders
  where status = 'delivered'
  group by 1
),
cogs as (
  select o.pickup_at::date as day, sum(oi.quantity * oi.unit_cost_cents)::bigint as total_cents
  from public.orders o
  join public.order_items oi on oi.order_id = o.id
  where o.status = 'delivered'
  group by 1
),
expenses as (
  select incurred_on as day, sum(amount_cents)::bigint as total_cents
  from public.expenses
  group by 1
)
select
  d.day,
  coalesce(r.total_cents, 0) as revenue_cents,
  coalesce(c.total_cents, 0) as cogs_cents,
  coalesce(e.total_cents, 0) as expenses_cents,
  coalesce(r.total_cents, 0) - coalesce(c.total_cents, 0) - coalesce(e.total_cents, 0)
    as net_cents
from days d
left join revenue r on r.day = d.day
left join cogs c on c.day = d.day
left join expenses e on e.day = d.day
order by d.day;

revoke all on public.daily_financials from public;
grant select on public.daily_financials to authenticated;
