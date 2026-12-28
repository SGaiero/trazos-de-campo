-- =============================================================================
-- Economía · usar la zona horaria configurada en `app_settings`
--
-- La versión anterior de `daily_financials` tenía
-- 'America/Argentina/Buenos_Aires' escrito a mano. `create_order` ya lee
-- `business_timezone` desde `app_settings`, así que las dos mitades del sistema
-- podían agrupar los pedidos en días distintos si se cambiaba la configuración.
--
-- Esta migración es idempotente: solo redefine la vista. No toca datos.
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
    (select today from bounds),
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
