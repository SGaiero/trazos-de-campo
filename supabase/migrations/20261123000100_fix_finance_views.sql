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
  select
    count(*)::integer as expenses_count,
    coalesce(sum(amount_cents), 0)::bigint as expenses_cents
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
  end as average_ticket_cents,
  (select expenses_count from total_expenses) as expenses_count;

revoke all on public.financial_summary from public;
grant select on public.financial_summary to authenticated;

create or replace view public.daily_financials
with (security_invoker = true)
as
with bounds as (
  select (now() at time zone 'America/Argentina/Buenos_Aires')::date as today_ar
),
days as (
  select generate_series(
    (select today_ar - interval '29 days' from bounds)::date,
    (select today_ar from bounds),
    interval '1 day'
  )::date as day
),
revenue as (
  select
    (pickup_at at time zone 'America/Argentina/Buenos_Aires')::date as day,
    sum(total_cents)::bigint as total_cents
  from public.orders
  where status = 'delivered'
  group by 1
),
cogs as (
  select
    (o.pickup_at at time zone 'America/Argentina/Buenos_Aires')::date as day,
    sum(oi.quantity * oi.unit_cost_cents)::bigint as total_cents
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
