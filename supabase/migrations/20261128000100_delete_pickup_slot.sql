-- =============================================================================
-- Admin · borrar días/horarios de retiro sin pedidos
--
-- `orders.pickup_slot_id` tiene ON DELETE RESTRICT, así que un DELETE directo
-- falla con 23503 si el día tiene reservas. Esta RPC lo verifica primero y
-- devuelve un error legible para el panel de disponibilidad:
--
--   SLOT_HAS_ORDERS:<n>  -> hay n pedidos (incluso cancelados) asociados
--   SLOT_NOT_FOUND       -> el día ya no existe
--   FORBIDDEN            -> el solitante no es administrador
--
-- Se cuenta también los pedidos cancelados: borrar el día rompería el histórico
-- de esos pedidos. Para ocultar un día con reservas, el admin debe desactivarlo.
-- =============================================================================

create or replace function public.delete_pickup_slot(p_slot_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_orders integer;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  -- Bloquea el slot para que no se pueda reservar mientras se decide el borrado.
  perform 1
  from public.pickup_slots
  where id = p_slot_id
  for update;

  if not found then
    raise exception 'SLOT_NOT_FOUND' using errcode = 'P0001';
  end if;

  select count(*) into v_orders
  from public.orders
  where pickup_slot_id = p_slot_id;

  if v_orders > 0 then
    raise exception 'SLOT_HAS_ORDERS:%', v_orders using errcode = 'P0001';
  end if;

  delete from public.pickup_slots where id = p_slot_id;
end $$;

revoke all on function public.delete_pickup_slot(uuid) from public;
grant execute on function public.delete_pickup_slot(uuid) to authenticated;

notify pgrst, 'reload schema';
