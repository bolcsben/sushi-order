-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- Tables
-- ============================================================

create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(8,2) not null,
  category text not null,
  image_url text,
  available boolean default true,
  sort_order int default 0
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  pickup_time timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending','confirmed','in_preparation','ready_for_pickup','completed','cancelled')),
  total_price numeric(10,2) not null,
  notes text,
  created_at timestamptz default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  menu_item_id uuid references menu_items(id),
  name text not null,
  quantity int not null check (quantity > 0),
  unit_price numeric(8,2) not null
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table menu_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- menu_items: public read
create policy "menu_items_public_read"
  on menu_items for select
  to anon, authenticated
  using (true);

-- orders: public insert only (anon can submit orders)
create policy "orders_public_insert"
  on orders for insert
  to anon, authenticated
  with check (true);

-- order_items: public insert only
create policy "order_items_public_insert"
  on order_items for insert
  to anon, authenticated
  with check (true);

-- ============================================================
-- Realtime
-- ============================================================

-- Enable realtime for orders (admin dashboard subscribes via service role / JWT)
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table order_items;
