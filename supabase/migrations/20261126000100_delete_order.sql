-- =============================================================================
-- Admin · borrar pedidos y descontarlos de la economía
--
-- `financial_summary` y `daily_financials` leen directamente de public.orders,
-- así que al borrar la fila el pedido deja de contar como facturación, COGS,
-- ticket promedio y ventas del día. No hace falta tocar las vistas.
--
-- Esta RPC hace todo en una sola transacción:
--   1. Si el pedido no estaba cancelado, devuelve el stock reservado.
--   2. Deja un movimiento de auditoría ('adjustment') sin order_id, con el
--      código del pedido en la nota, para no dejar filas huérfanas.
--   3. Borra los movimientos vinculados al pedido y el pedido en sí.
--      order_items y order_item_components se van en cascada.
--
-- Es idempotente en su definición: podés correrlo varias veces.
-- =============================================================================

create or replace function public.delete_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_movement record;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select *
  into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND' using errcode = 'P0001';
  end if;

  if v_order.status <> 'cancelled'
     and coalesce(v_order.stock_restored, false) = false then
    for v_movement in
      select product_id, sum(-delta)::int as quantity
      from public.stock_movements
      where order_id = v_order.id
        and reason = 'reservation'
        and product_id is not null
      group by product_id
    loop
      update public.products
      set stock = stock + v_movement.quantity
      where id = v_movement.product_id;

      insert into public.stock_movements (product_id, order_id, delta, reason, note)
      values (
        v_movement.product_id,
        null,
        v_movement.quantity,
        'adjustment',
        'Stock restaurado por borrado de pedido ' || v_order.code
      );
    end loop;
  end if;

  delete from public.stock_movements where order_id = v_order.id;
  delete from public.orders where id = v_order.id;
end $$;

revoke all on function public.delete_order(uuid) from public;
grant execute on function public.delete_order(uuid) to authenticated;

notify pgrst, 'reload schema';
