-- =============================================================================
-- Economía · incluir entregas futuras en el gráfico diario
--
-- daily_financials generaba días solo hasta "hoy". Si un pedido se marcaba
-- como entregado con pickup_at en una fecha futura, sumaba en financial_summary
-- pero no aparecía en el gráfico de los últimos N días.
--
-- Ahora el rango llega hasta el mayor entre hoy y la última fecha de retiro de
-- un pedido entregado (con tope de hoy + 60 días para evitar series enormes).
-- =============================================================================

create or replace view public.daily_financials
with (security_invoker = true)
as
with settings as (
  select coalesce(
    nullif(trim((select business_timezone from public.app_settings where id)), ''),
    'UTC'
  ) as tz
),
bounds as (
  select (now() at time zone s.tz)::date as today
  from settings s
),
days as (
  select generate_series(
    (select today - interval '29 days' from bounds)::date,
    greatest(
      (select today from bounds),
      least(
        (select today + interval '60 days' from bounds)::date,
        coalesce(
          (
            select max((o.pickup_at at time zone s.tz)::date)
            from public.orders o
            cross join settings s
            where o.status = 'delivered'
          ),
          (select today from bounds)
        )
      )
    ),
    interval '1 day'
  )::date as day
),
revenue as (
  select
    (o.pickup_at at time zone s.tz)::date as day,
    sum(o.total_cents)::bigint as total_cents
  from public.orders o
  cross join settings s
  where o.status = 'delivered'
  group by 1
),
cogs as (
  select
    (o.pickup_at at time zone s.tz)::date as day,
    sum(oi.quantity * oi.unit_cost_cents)::bigint as total_cents
  from public.orders o
  join public.order_items oi on oi.order_id = o.id
  cross join settings s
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

notify pgrst, 'reload schema';
