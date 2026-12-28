-- -----------------------------------------------------------------------------
-- Fix: public slot availability for anonymous customers.
--
-- `pickup_slots_availability` counts orders, but the view uses
-- `security_invoker = true` and `anon` has no SELECT privilege on `orders`
-- (by design: order data is private). Postgres therefore rejected the whole
-- view query for anonymous visitors, so the checkout showed no pickup slots.
--
-- We keep the view as security invoker and move the aggregate into a small
-- SECURITY DEFINER function that only exposes a count per slot. No order data
-- is leaked: callers pass a slot id they already know from the public slots.
-- -----------------------------------------------------------------------------

create or replace function public.slot_booked_count(p_slot_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.orders
  where pickup_slot_id = p_slot_id
    and status <> 'cancelled';
$$;

revoke all on function public.slot_booked_count(uuid) from public;
grant execute on function public.slot_booked_count(uuid) to anon, authenticated;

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
  public.slot_booked_count(s.id) as booked
from public.pickup_slots s;

revoke all on public.pickup_slots_availability from public;
grant select on public.pickup_slots_availability to anon, authenticated;

notify pgrst, 'reload schema';
