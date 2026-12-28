-- =============================================================================
-- Storefront · 001 · Core relational schema
-- PostgreSQL 15+ / Supabase
--
-- Design notes
--   * Money is stored as integer cents in the store currency to avoid floating
--     point drift.
--   * `products` holds both cookies and combos (`kind`). Combos have no stock
--     of their own: availability is derived from their component cookies.
--   * Cost is isolated in `product_costs` so the public catalog can never read
--     it, even with the anon key.
--   * `order_items` + `order_item_components` snapshot names, prices and costs
--     at reservation time. Editing a product later never rewrites history.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.product_kind as enum ('cookie', 'combo');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum (
    'pending', 'preparing', 'ready', 'delivered', 'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.expense_category as enum (
    'ingredients', 'packaging', 'transport', 'utilities',
    'marketing', 'equipment', 'other'
  );
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- Admin allow-list
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

comment on table public.admin_users is
  'Users allowed into /admin. Managed manually (or from a future settings UI).';

-- -----------------------------------------------------------------------------
-- Products (cookies + combos)
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  kind public.product_kind not null,
  slug text not null unique,
  name text not null constraint products_name_length check (char_length(trim(name)) between 2 and 120),
  description text not null default '',
  price_cents integer not null constraint products_price_non_negative check (price_cents >= 0),
  stock integer constraint products_stock_non_negative check (stock is null or stock >= 0),
  available_from date not null default current_date,
  is_active boolean not null default true,
  allergens text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_stock_by_kind check (
    (kind = 'cookie' and stock is not null)
    or (kind = 'combo' and stock is null)
  )
);

comment on column public.products.stock is
  'Physical stock. NULL for combos: their stock is derived from components.';
comment on column public.products.available_from is
  'First date the product can be reserved. Used for production lead times.';

create index if not exists products_kind_active_idx on public.products (kind, is_active);
create index if not exists products_available_from_idx on public.products (available_from);

-- Private cost data, admin-only.
create table if not exists public.product_costs (
  product_id uuid primary key references public.products (id) on delete cascade,
  cost_cents integer not null default 0 constraint product_costs_non_negative check (cost_cents >= 0),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Images (1:N)
-- -----------------------------------------------------------------------------
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text not null default '',
  position smallint not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_images_product_idx
  on public.product_images (product_id, position);

-- -----------------------------------------------------------------------------
-- Combo composition (many-to-many: combo <-> cookie)
-- -----------------------------------------------------------------------------
create table if not exists public.combo_items (
  combo_id uuid not null references public.products (id) on delete cascade,
  component_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null constraint combo_items_quantity_range check (quantity between 1 and 20),
  primary key (combo_id, component_id),
  constraint combo_items_no_self_reference check (combo_id <> component_id)
);

create index if not exists combo_items_component_idx
  on public.combo_items (component_id);

-- A combo may only contain cookies (no nested combos, no cycles).
create or replace function public.enforce_combo_item_kind()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_combo_kind public.product_kind;
  v_component_kind public.product_kind;
begin
  select kind into v_combo_kind from public.products where id = new.combo_id;
  select kind into v_component_kind from public.products where id = new.component_id;

  if v_combo_kind is distinct from 'combo' then
    raise exception 'COMBO_ITEM_PARENT_NOT_COMBO' using errcode = 'P0001';
  end if;

  if v_component_kind is distinct from 'cookie' then
    raise exception 'COMBO_ITEM_COMPONENT_NOT_COOKIE' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists combo_items_enforce_kind on public.combo_items;
create trigger combo_items_enforce_kind
before insert or update on public.combo_items
for each row execute function public.enforce_combo_item_kind();

-- Product kind is immutable so historical orders keep their meaning.
create or replace function public.prevent_product_kind_change()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.kind <> old.kind then
    raise exception 'PRODUCT_KIND_IMMUTABLE' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists products_kind_immutable on public.products;
create trigger products_kind_immutable
before update of kind on public.products
for each row execute function public.prevent_product_kind_change();

-- Every product always has a cost row (defaults to 0).
create or replace function public.ensure_product_cost()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.product_costs (product_id, cost_cents)
  values (new.id, 0)
  on conflict (product_id) do nothing;
  return new;
end;
$$;

drop trigger if exists products_ensure_cost on public.products;
create trigger products_ensure_cost
after insert on public.products
for each row execute function public.ensure_product_cost();

-- -----------------------------------------------------------------------------
-- Pickup slots (date + time windows with capacity)
-- -----------------------------------------------------------------------------
create table if not exists public.pickup_slots (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null unique,
  ends_at timestamptz not null,
  capacity integer not null default 8 constraint pickup_slots_capacity_positive check (capacity > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint pickup_slots_range check (ends_at > starts_at)
);

create index if not exists pickup_slots_starts_idx on public.pickup_slots (starts_at);

-- -----------------------------------------------------------------------------
-- Orders
-- -----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique
    default ('CP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  notes text,
  status public.order_status not null default 'pending',
  pickup_slot_id uuid not null references public.pickup_slots (id) on delete restrict,
  pickup_at timestamptz not null,
  subtotal_cents integer not null default 0 constraint orders_subtotal_non_negative check (subtotal_cents >= 0),
  discount_cents integer not null default 0 constraint orders_discount_non_negative check (discount_cents >= 0),
  total_cents integer generated always as (subtotal_cents - discount_cents) stored,
  is_paid boolean not null default false,
  paid_at timestamptz,
  stock_restored boolean not null default false,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_total_non_negative check (subtotal_cents >= discount_cents)
);

create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_pickup_at_idx on public.orders (pickup_at);
create index if not exists orders_slot_idx on public.orders (pickup_slot_id);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- -----------------------------------------------------------------------------
-- Order lines + component snapshots
-- -----------------------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  product_kind public.product_kind not null,
  name_snapshot text not null,
  quantity integer not null constraint order_items_quantity_range check (quantity between 1 and 100),
  unit_price_cents integer not null constraint order_items_price_non_negative check (unit_price_cents >= 0),
  unit_cost_cents integer not null default 0 constraint order_items_cost_non_negative check (unit_cost_cents >= 0),
  line_total_cents integer generated always as (quantity * unit_price_cents) stored,
  constraint order_items_unique_product unique (order_id, product_id)
);

create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.order_item_components (
  order_item_id uuid not null references public.order_items (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  product_name_snapshot text not null,
  quantity integer not null constraint order_item_components_qty_positive check (quantity > 0),
  unit_cost_cents integer not null default 0 constraint order_item_components_cost_non_negative check (unit_cost_cents >= 0),
  primary key (order_item_id, product_id)
);

-- Audit trail for every stock change (reservations, cancellations, adjustments).
create table if not exists public.stock_movements (
  id bigint generated always as identity primary key,
  product_id uuid not null references public.products (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  delta integer not null constraint stock_movements_delta_non_zero check (delta <> 0),
  reason text not null constraint stock_movements_reason_check
    check (reason in ('reservation', 'cancellation', 'adjustment')),
  note text,
  created_at timestamptz not null default now()
);

create index if not exists stock_movements_product_idx
  on public.stock_movements (product_id, created_at desc);
create index if not exists stock_movements_order_idx
  on public.stock_movements (order_id);

-- -----------------------------------------------------------------------------
-- Expenses (losses, ingredients, packaging, etc.)
-- -----------------------------------------------------------------------------
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  description text not null constraint expenses_description_length check (char_length(trim(description)) between 2 and 160),
  category public.expense_category not null default 'other',
  amount_cents integer not null constraint expenses_amount_positive check (amount_cents > 0),
  incurred_on date not null default current_date,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists expenses_incurred_on_idx on public.expenses (incurred_on desc);

-- -----------------------------------------------------------------------------
-- updated_at helper
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists product_costs_set_updated_at on public.product_costs;
create trigger product_costs_set_updated_at
before update on public.product_costs
for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();
