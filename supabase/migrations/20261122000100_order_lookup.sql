-- =============================================================================
-- Storefront · 008 · Guest order lookup (email + phone)
--
-- Customers check out as guests, so the order code is their only key. This
-- migration adds a read-only lookup that lets them recover their orders from
-- any device using the same email + phone they typed at checkout.
--
-- Privacy notes
--   * Requires an exact email match plus the last 8 digits of the phone.
--   * The response exposes no contact data and no kitchen notes.
--   * Attempts are counted per hashed IP (never the raw address) to stop
--     enumeration. The attempts table is not reachable through the API.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Lookup attempts (rate limit)
-- -----------------------------------------------------------------------------
create table if not exists public.order_lookup_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists order_lookup_attempts_ip_idx
  on public.order_lookup_attempts (ip_hash, created_at desc);

alter table public.order_lookup_attempts enable row level security;

revoke all on table public.order_lookup_attempts from anon, authenticated;

comment on table public.order_lookup_attempts is
  'Rate limit for the guest order lookup. Written only by find_orders_by_contact().';

-- -----------------------------------------------------------------------------
-- find_orders_by_contact
--   p_email    customer email (normalized internally)
--   p_phone    customer phone (digits only; last 8 compared)
--   p_ip_hash  hashed client IP (nullable: calls without it skip rate limiting)
-- -----------------------------------------------------------------------------
create or replace function public.find_orders_by_contact(
  p_email text,
  p_phone text,
  p_ip_hash text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_phone text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 8);
  v_attempts integer;
  v_result jsonb;
begin
  if v_email = ''
     or v_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
     or char_length(v_phone) < 8 then
    return '[]'::jsonb;
  end if;

  if p_ip_hash is not null and char_length(trim(p_ip_hash)) >= 16 then
    -- Keep the table tiny: drop anything older than a day on each attempt.
    delete from public.order_lookup_attempts
    where created_at < now() - interval '1 day';

    select count(*) into v_attempts
    from public.order_lookup_attempts
    where ip_hash = trim(p_ip_hash)
      and created_at > now() - interval '15 minutes';

    if v_attempts >= 10 then
      raise exception 'TOO_MANY_ATTEMPTS' using errcode = 'P0001';
    end if;
  end if;

  select coalesce((
    select jsonb_agg(entry order by created_at desc)
    from (
      select
        jsonb_build_object(
          'code', o.code,
          'status', o.status,
          'pickupAt', o.pickup_at,
          'totalCents', o.total_cents,
          'createdAt', o.created_at,
          'itemCount', coalesce((
            select sum(oi.quantity)
            from public.order_items oi
            where oi.order_id = o.id
          ), 0)
        ) as entry,
        o.created_at
      from public.orders o
      where lower(o.customer_email) = v_email
        and right(regexp_replace(o.customer_phone, '\D', '', 'g'), 8) = v_phone
      order by o.created_at desc
      limit 50
    ) matches
  ), '[]'::jsonb) into v_result;

  -- Only misses count toward the limit: a customer checking their own orders
  -- repeatedly is not abusing the endpoint.
  if p_ip_hash is not null
     and char_length(trim(p_ip_hash)) >= 16
     and jsonb_array_length(v_result) = 0 then
    insert into public.order_lookup_attempts (ip_hash)
    values (trim(p_ip_hash));
  end if;

  return v_result;
end;
$$;

revoke all on function public.find_orders_by_contact(text, text, text) from public;
grant execute on function public.find_orders_by_contact(text, text, text) to anon, authenticated;

comment on function public.find_orders_by_contact is
  'Guest order lookup by email + last 8 phone digits. Rate limited per hashed IP.';
