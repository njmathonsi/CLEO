-- CLEO FASHION — Supabase schema
-- Run this in the Supabase SQL editor on a fresh project.

create extension if not exists "uuid-ossp";

-- ============ CATEGORIES ============
create table categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ============ PRODUCTS ============
create table products (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on products(category_id);
create index products_active_idx on products(is_active);

-- ============ PRODUCT IMAGES ============
create table product_images (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  sort_order int not null default 0,
  alt text
);

create index product_images_product_idx on product_images(product_id);

-- ============ PRODUCT VARIANTS (size / color) ============
create table product_variants (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references products(id) on delete cascade,
  size text,
  color text,
  sku text unique,
  stock_qty int not null default 0 check (stock_qty >= 0),
  price_override numeric(10,2)
);

create index product_variants_product_idx on product_variants(product_id);

-- ============ CUSTOMERS ============
create table customers (
  id uuid primary key default uuid_generate_v4(),
  auth_user_id uuid references auth.users(id) on delete set null,
  full_name text,
  email text not null,
  phone text,
  created_at timestamptz not null default now()
);

create unique index customers_email_idx on customers(email);

-- ============ ADDRESSES ============
create table addresses (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references customers(id) on delete cascade,
  line1 text not null,
  line2 text,
  suburb text,
  city text not null,
  province text not null,
  postal_code text,
  country text not null default 'South Africa'
);

-- ============ ORDERS ============
create type order_status as enum ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');

create table orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text not null unique,
  customer_id uuid references customers(id) on delete set null,
  status order_status not null default 'pending',
  subtotal numeric(10,2) not null default 0,
  shipping_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  shipping_address_id uuid references addresses(id),
  paystack_reference text unique,
  paystack_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_customer_idx on orders(customer_id);
create index orders_status_idx on orders(status);

-- ============ ORDER ITEMS ============
create table order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references product_variants(id) on delete set null,
  product_name text not null,
  variant_label text,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  line_total numeric(10,2) not null
);

create index order_items_order_idx on order_items(order_id);

-- ============ ORDER NUMBER GENERATOR ============
create sequence order_number_seq start 1000;

create or replace function generate_order_number()
returns trigger as $$
begin
  if new.order_number is null then
    new.order_number := 'CLEO-' || nextval('order_number_seq');
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_generate_order_number
before insert on orders
for each row execute function generate_order_number();

-- ============ updated_at MAINTENANCE ============
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_products_updated_at
before update on products
for each row execute function set_updated_at();

create trigger trg_orders_updated_at
before update on orders
for each row execute function set_updated_at();

-- ============ STOCK DECREMENT ON PAID ORDER ============
create or replace function decrement_stock_on_paid()
returns trigger as $$
begin
  if new.status = 'paid' and old.status is distinct from 'paid' then
    update product_variants pv
    set stock_qty = greatest(pv.stock_qty - oi.quantity, 0)
    from order_items oi
    where oi.order_id = new.id
      and oi.variant_id = pv.id;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_decrement_stock
after update on orders
for each row execute function decrement_stock_on_paid();

-- ============ ROW LEVEL SECURITY ============
alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table product_variants enable row level security;
alter table customers enable row level security;
alter table addresses enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Public (storefront) read access — active catalog only
create policy "public read categories" on categories for select using (true);
create policy "public read active products" on products for select using (is_active = true);
create policy "public read product images" on product_images for select using (true);
create policy "public read variants" on product_variants for select using (true);

-- Customers can read/write only their own row (matched by auth uid) or via service role from server
create policy "customers manage own row" on customers
  for select using (auth.uid() = auth_user_id);

create policy "addresses owner only" on addresses
  for select using (
    exists (select 1 from customers c where c.id = addresses.customer_id and c.auth_user_id = auth.uid())
  );

-- Orders / order_items: no public policy — all writes happen server-side with the
-- service role key (checkout API route, Paystack webhook, admin dashboard).
-- Authenticated customers can view their own past orders:
create policy "customers view own orders" on orders
  for select using (
    exists (select 1 from customers c where c.id = orders.customer_id and c.auth_user_id = auth.uid())
  );

create policy "customers view own order items" on order_items
  for select using (
    exists (
      select 1 from orders o
      join customers c on c.id = o.customer_id
      where o.id = order_items.order_id and c.auth_user_id = auth.uid()
    )
  );

-- ============ STORAGE ============
-- Create a public bucket named "product-images" in the Supabase Storage UI,
-- then allow public read + authenticated (admin) write via storage policies.

-- ============ SEED DATA (adjust to real catalog) ============
insert into categories (name, slug, sort_order) values
  ('Jumpsuits & Co-ords', 'jumpsuits', 1),
  ('Denim', 'denim', 2),
  ('Dresses & Skirts', 'dresses', 3),
  ('Jackets & Outerwear', 'jackets', 4);

insert into products (category_id, name, slug, description, price, is_featured)
select id, 'Signature Jumpsuit', 'signature-jumpsuit', 'Tailored jumpsuit in a relaxed cut.', 250, true
from categories where slug = 'jumpsuits';

insert into products (category_id, name, slug, description, price, is_featured)
select id, 'Denim Two-Piece Set', 'denim-two-piece', 'Matching denim jacket and jeans set.', 240, true
from categories where slug = 'denim';

insert into products (category_id, name, slug, description, price)
select id, 'Flowy Maxi Skirt', 'flowy-maxi-skirt', 'Lightweight maxi skirt, available in multiple colours.', 120
from categories where slug = 'dresses';

insert into products (category_id, name, slug, description, price)
select id, 'Oversized Denim Jacket', 'oversized-denim-jacket', 'Classic oversized fit denim jacket.', 240
from categories where slug = 'jackets';
