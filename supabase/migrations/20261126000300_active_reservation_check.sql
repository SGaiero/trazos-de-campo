-- Aviso de reserva duplicada en el checkout.
--
-- Consulta sólo lectura: no impide confirmar. Devuelve el pedido activo más
-- reciente con el mismo email/celular/horario, o `null`. Idempotente.

drop function if exists public.has_active_reservation(text, text, uuid);

create or replace function public.has_active_reservation(
  p_email text,
  p_phone text,
  p_slot_id uuid
)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select jsonb_build_object(
      'code', o.code,
      'pickupAt', o.pickup_at
    )
    from public.orders o
    where lower(o.customer_email) = lower(trim(coalesce(p_email, '')))
      and right(regexp_replace(o.customer_phone, '\D', '', 'g'), 8)
        = right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 8)
      and o.pickup_slot_id = p_slot_id
      and o.status in ('pending', 'preparing', 'ready')
    order by o.created_at desc
    limit 1
  ), 'null'::jsonb);
$$;

comment on function public.has_active_reservation(text, text, uuid) is
  'Pedido activo más reciente con el mismo email, celular y horario, o null.';

revoke all on function public.has_active_reservation(text, text, uuid) from public;
grant execute on function public.has_active_reservation(text, text, uuid) to anon, authenticated;
