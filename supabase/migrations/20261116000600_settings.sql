-- =============================================================================
-- 006 · Deployment settings
--
-- Business rules that used to be literals now live in `app_settings`:
--   * business_timezone -> validates `available_from` against the pickup date
--   * order_prefix      -> prefix of the public order code (default CP)
--
-- After migrating, set your values (RLS only allows admins to read/update):
--   update public.app_settings
--   set business_timezone = 'Europe/Madrid', order_prefix = 'MAD'
--   where id;
--
-- This migration also replaces `create_order` so it reads those settings.
-- It is safe to run on an existing database: no rows are touched.
-- =============================================================================

create table if not exists public.app_settings (
  id boolean primary key default true check (id),
  business_timezone text not null default 'America/Argentina/Buenos_Aires',
  order_prefix text not null default 'CP',
  updated_at timestamptz not null default now()
);

insert into public.app_settings (id)
values (true)
on conflict (id) do nothing;

alter table public.app_settings enable row level security;
revoke all on public.app_settings from public;

drop policy if exists "Admins can read app settings" on public.app_settings;
create policy "Admins can read app settings"
on public.app_settings for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can update app settings" on public.app_settings;
create policy "Admins can update app settings"
on public.app_settings for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

grant select, update on public.app_settings to authenticated;

drop trigger if exists app_settings_set_updated_at on public.app_settings;
create trigger app_settings_set_updated_at
before update on public.app_settings
for each row execute function public.set_updated_at();

create or replace function public.create_order(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_notes text,
  p_slot_id uuid,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_slot public.pickup_slots%rowtype;
  v_booked integer;
  v_request jsonb;
  v_demand jsonb;
  v_locked_ids uuid[];
  v_missing integer;
  v_total_units integer;
  v_item record;
  v_component record;
  v_product record;
  v_business_day date;
  v_timezone text;
  v_order_prefix text;
  v_order_id uuid;
  v_order_code text;
  v_order_item_id uuid;
  v_subtotal integer := 0;
  v_unit_cost integer := 0;
  v_code_attempts integer := 0;
begin
  -- Deployment settings. They live in the database so the transactional rules
  -- can be changed without editing this function.
  select business_timezone, order_prefix
  into v_timezone, v_order_prefix
  from public.app_settings
  where id;

  v_timezone := coalesce(nullif(v_timezone, ''), 'UTC');
  v_order_prefix := coalesce(nullif(v_order_prefix, ''), 'CP');

  -- ---------------------------------------------------------------------------
  -- 1. Validate customer input
  -- ---------------------------------------------------------------------------
  if p_customer_name is null or char_length(trim(p_customer_name)) < 2 then
    raise exception 'INVALID_NAME' using errcode = 'P0001';
  end if;

  if p_customer_email is null
     or p_customer_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'INVALID_EMAIL' using errcode = 'P0001';
  end if;

  if p_customer_phone is null or char_length(trim(p_customer_phone)) < 6 then
    raise exception 'INVALID_PHONE' using errcode = 'P0001';
  end if;

  if p_notes is not null and char_length(p_notes) > 500 then
    raise exception 'NOTES_TOO_LONG' using errcode = 'P0001';
  end if;

  if p_slot_id is null then
    raise exception 'SLOT_REQUIRED' using errcode = 'P0001';
  end if;

  -- ---------------------------------------------------------------------------
  -- 2. Validate and aggregate the cart
  -- ---------------------------------------------------------------------------
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART' using errcode = 'P0001';
  end if;

  if jsonb_array_length(p_items) > 20 then
    raise exception 'TOO_MANY_ITEMS' using errcode = 'P0001';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_items) e
    where e->>'productId' is null
       or e->>'quantity' is null
       or (e->>'productId') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or (e->>'quantity') !~ '^[0-9]+$'
       or (e->>'quantity')::int < 1
       or (e->>'quantity')::int > 20
  ) then
    raise exception 'INVALID_CART_ITEM' using errcode = 'P0001';
  end if;

  select coalesce(sum((e->>'quantity')::int), 0) into v_total_units
  from jsonb_array_elements(p_items) e;

  if v_total_units > 100 then
    raise exception 'CART_TOO_LARGE' using errcode = 'P0001';
  end if;

  select coalesce(jsonb_object_agg(product_id::text, qty), '{}'::jsonb)
  into v_request
  from (
    select
      (e->>'productId')::uuid as product_id,
      sum((e->>'quantity')::int)::int as qty
    from jsonb_array_elements(p_items) e
    group by 1
  ) aggregated;

  -- ---------------------------------------------------------------------------
  -- 3. Lock the pickup slot: capacity is checked while holding its row lock,
  --    so two simultaneous checkouts cannot oversell the same time window.
  -- ---------------------------------------------------------------------------
  select * into v_slot
  from public.pickup_slots
  where id = p_slot_id
  for update;

  if not found then
    raise exception 'SLOT_NOT_FOUND' using errcode = 'P0001';
  end if;

  if v_slot.is_active = false or v_slot.starts_at <= now() + interval '2 hours' then
    raise exception 'SLOT_UNAVAILABLE' using errcode = 'P0001';
  end if;

  select count(*) into v_booked
  from public.orders
  where pickup_slot_id = p_slot_id
    and status <> 'cancelled';

  if v_booked >= v_slot.capacity then
    raise exception 'SLOT_FULL' using errcode = 'P0001';
  end if;

  v_business_day := (v_slot.starts_at at time zone v_timezone)::date;

  -- ---------------------------------------------------------------------------
  -- 4. Lock every product involved in ONE ordered statement.
  --    Includes combo components, so concurrent checkouts serialize correctly.
  -- ---------------------------------------------------------------------------
  select array_agg(id order by id) into v_locked_ids
  from (
    select (key)::uuid as id from jsonb_each_text(v_request)
    union
    select ci.component_id
    from public.combo_items ci
    where ci.combo_id in (
      select (key)::uuid from jsonb_each_text(v_request)
    )
  ) involved;

  if v_locked_ids is null then
    raise exception 'EMPTY_CART' using errcode = 'P0001';
  end if;

  perform 1
  from public.products
  where id = any(v_locked_ids)
  order by id
  for update;

  select count(*) into v_missing
  from jsonb_each_text(v_request) r
  where not exists (
    select 1 from public.products p where p.id = (r.key)::uuid
  );

  if v_missing > 0 then
    raise exception 'PRODUCT_NOT_FOUND' using errcode = 'P0001';
  end if;

  -- ---------------------------------------------------------------------------
  -- 5. Validate requested products (availability + combo composition)
  -- ---------------------------------------------------------------------------
  for v_item in
    select
      p.id,
      p.kind,
      p.name,
      p.price_cents,
      p.is_active,
      p.available_from,
      (r.value)::int as quantity
    from jsonb_each_text(v_request) r
    join public.products p on p.id = (r.key)::uuid
    order by p.id
  loop
    if v_item.is_active = false then
      raise exception 'PRODUCT_UNAVAILABLE:%', v_item.name using errcode = 'P0001';
    end if;

    if v_item.available_from > v_business_day then
      raise exception 'NOT_YET_AVAILABLE:%', v_item.name using errcode = 'P0001';
    end if;

    if v_item.kind = 'combo' and not exists (
      select 1 from public.combo_items ci where ci.combo_id = v_item.id
    ) then
      raise exception 'COMBO_EMPTY:%', v_item.name using errcode = 'P0001';
    end if;
  end loop;

  -- ---------------------------------------------------------------------------
  -- 6. Expand combos into component demand and validate component stock
  -- ---------------------------------------------------------------------------
  select coalesce(jsonb_object_agg(product_id::text, qty), '{}'::jsonb)
  into v_demand
  from (
    select product_id, sum(qty)::int as qty
    from (
      -- Cookies sold directly
      select (r.key)::uuid as product_id, (r.value)::int as qty
      from jsonb_each_text(v_request) r
      join public.products p on p.id = (r.key)::uuid
      where p.kind = 'cookie'

      union all

      -- Cookies consumed by combos
      select ci.component_id, ci.quantity * (r.value)::int
      from jsonb_each_text(v_request) r
      join public.products p on p.id = (r.key)::uuid and p.kind = 'combo'
      join public.combo_items ci on ci.combo_id = p.id
    ) expanded
    group by product_id
  ) demand;

  for v_component in
    select (e.key)::uuid as product_id, (e.value)::int as quantity
    from jsonb_each_text(v_demand) e
    order by 1
  loop
    select id, name, stock, is_active, available_from
    into v_product
    from public.products
    where id = v_component.product_id;

    if v_product.is_active = false then
      raise exception 'COMPONENT_UNAVAILABLE:%', v_product.name using errcode = 'P0001';
    end if;

    if v_product.available_from > v_business_day then
      raise exception 'COMPONENT_NOT_AVAILABLE:%', v_product.name using errcode = 'P0001';
    end if;

    if coalesce(v_product.stock, 0) < v_component.quantity then
      raise exception 'INSUFFICIENT_STOCK:%', v_product.name using errcode = 'P0001';
    end if;
  end loop;

  -- ---------------------------------------------------------------------------
  -- 7. Create the order (subtotal filled after line items are priced)
  -- ---------------------------------------------------------------------------
  loop
    begin
      insert into public.orders (
        code,
        customer_name,
        customer_email,
        customer_phone,
        notes,
        pickup_slot_id,
        pickup_at,
        subtotal_cents
      ) values (
        -- 40 bits from a v4 UUID: same entropy as 5 random bytes, but it uses a
        -- built-in function so it works no matter where pgcrypto is installed.
        v_order_prefix || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
        trim(p_customer_name),
        lower(trim(p_customer_email)),
        trim(p_customer_phone),
        nullif(trim(p_notes), ''),
        v_slot.id,
        v_slot.starts_at,
        0
      )
      returning id, code into v_order_id, v_order_code;
      exit;
    exception when unique_violation then
      v_code_attempts := v_code_attempts + 1;
      if v_code_attempts >= 5 then
        raise exception 'ORDER_CODE_COLLISION' using errcode = 'P0001';
      end if;
    end;
  end loop;

  -- ---------------------------------------------------------------------------
  -- 8. Snapshot line items (prices + costs come from the DB, never the client)
  -- ---------------------------------------------------------------------------
  for v_item in
    select
      p.id,
      p.kind,
      p.name,
      p.price_cents,
      (r.value)::int as quantity
    from jsonb_each_text(v_request) r
    join public.products p on p.id = (r.key)::uuid
    order by p.id
  loop
    if v_item.kind = 'combo' then
      select coalesce(sum(ci.quantity * coalesce(pc.cost_cents, 0)), 0)
      into v_unit_cost
      from public.combo_items ci
      left join public.product_costs pc on pc.product_id = ci.component_id
      where ci.combo_id = v_item.id;
    else
      select coalesce(pc.cost_cents, 0)
      into v_unit_cost
      from public.product_costs pc
      where pc.product_id = v_item.id;
    end if;

    insert into public.order_items (
      order_id,
      product_id,
      product_kind,
      name_snapshot,
      quantity,
      unit_price_cents,
      unit_cost_cents
    ) values (
      v_order_id,
      v_item.id,
      v_item.kind,
      v_item.name,
      v_item.quantity,
      v_item.price_cents,
      v_unit_cost
    )
    returning id into v_order_item_id;

    if v_item.kind = 'combo' then
      insert into public.order_item_components (
        order_item_id,
        product_id,
        product_name_snapshot,
        quantity,
        unit_cost_cents
      )
      select
        v_order_item_id,
        c.id,
        c.name,
        ci.quantity,
        coalesce(pc.cost_cents, 0)
      from public.combo_items ci
      join public.products c on c.id = ci.component_id
      left join public.product_costs pc on pc.product_id = c.id
      where ci.combo_id = v_item.id;
    end if;

    v_subtotal := v_subtotal + (v_item.quantity * v_item.price_cents);
  end loop;

  update public.orders
  set subtotal_cents = v_subtotal
  where id = v_order_id;

  -- ---------------------------------------------------------------------------
  -- 9. Decrement stock (rows are already locked) and audit every movement
  -- ---------------------------------------------------------------------------
  for v_component in
    select (e.key)::uuid as product_id, (e.value)::int as quantity
    from jsonb_each_text(v_demand) e
    order by 1
  loop
    update public.products
    set stock = stock - v_component.quantity
    where id = v_component.product_id
      and stock >= v_component.quantity;

    if not found then
      -- Defensive: the check above should have caught this, but never allow
      -- negative stock even if data changed inside the transaction.
      raise exception 'INSUFFICIENT_STOCK' using errcode = 'P0001';
    end if;

    insert into public.stock_movements (product_id, order_id, delta, reason)
    values (v_component.product_id, v_order_id, -v_component.quantity, 'reservation');
  end loop;

  return jsonb_build_object(
    'orderId', v_order_id,
    'code', v_order_code,
    'subtotalCents', v_subtotal,
    'totalCents', v_subtotal,
    'pickupAt', v_slot.starts_at
  );
end;
$$;
comment on function public.create_order is
  'Atomic reservation: locks products, validates availability/stock/capacity, decrements stock and creates the order. Rolls back on any conflict.';

revoke all on function public.create_order(text, text, text, text, uuid, jsonb) from public;
grant execute on function public.create_order(text, text, text, text, uuid, jsonb) to anon, authenticated;

notify pgrst, 'reload schema';
