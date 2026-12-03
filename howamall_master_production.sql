-- ============================================================================
-- HowaBazar & HowaMall — MASTER PRODUCTION SQL UPGRADE
-- Run once in Supabase SQL Editor (100% Idempotent / Safe to re-run)
-- ============================================================================

-- 1. Vendor ID, Documents & Pending Enforcement on mall_vendors
alter table public.mall_vendors add column if not exists vendor_code text;
alter table public.mall_vendors add column if not exists nid_number text;
alter table public.mall_vendors add column if not exists trade_license_no text;
alter table public.mall_vendors add column if not exists rejection_reason text;
alter table public.mall_vendors add column if not exists approved_at timestamptz;

update public.mall_vendors
   set vendor_code = 'HB-VND-' || upper(left(replace(id::text, '-', ''), 6))
 where vendor_code is null;

create unique index if not exists mall_vendors_code_uidx on public.mall_vendors (vendor_code);

create or replace function public.trg_mall_vendors_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.vendor_code is null or btrim(new.vendor_code) = '' then
    new.vendor_code := 'HB-VND-' || upper(left(replace(coalesce(new.id::text, gen_random_uuid()::text), '-', ''), 6));
  end if;
  if auth.uid() is not null and new.status is null then
    new.status := 'pending';
  end if;
  return new;
end $$;

drop trigger if exists mall_vendors_before_insert_trg on public.mall_vendors;
create trigger mall_vendors_before_insert_trg
  before insert on public.mall_vendors
  for each row execute function public.trg_mall_vendors_before_insert();

create or replace function public.vendor_submit_documents(
  p_nid_number text default null,
  p_trade_license text default null
)
returns void language plpgsql security definer set search_path = public as $$
declare v_vid text;
begin
  select m.id::text into v_vid from my_vendor() m limit 1;
  if v_vid is null then raise exception 'not_a_vendor'; end if;
  update public.mall_vendors
     set nid_number = nullif(left(btrim(coalesce(p_nid_number, '')), 40), ''),
         trade_license_no = nullif(left(btrim(coalesce(p_trade_license, '')), 60), '')
   where id::text = v_vid;
end $$;
revoke all on function public.vendor_submit_documents(text, text) from public;
grant execute on function public.vendor_submit_documents(text, text) to authenticated;

-- 2. Admin Vendor Approval & Notification System
create table if not exists public.admin_alerts (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  title text not null,
  body text not null,
  ref_id text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.admin_alerts enable row level security;

create or replace function public.trg_notify_vendor_events()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.admin_alerts(type, title, body, ref_id)
    values (
      'vendor_application',
      'New Seller Application: ' || coalesce(new.store_name, 'Store'),
      'Store ID ' || coalesce(new.vendor_code, '') || ' is pending document verification.',
      new.id::text
    );
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status::text = 'approved' then
      insert into public.notifications(user_id, title, body, type, ref_id)
      values (
        new.user_id,
        'Store Approved!',
        'Congratulations! Your store "' || coalesce(new.store_name, 'Shop') || '" (' || coalesce(new.vendor_code, '') || ') is now live on HowaMall.',
        'vendor_approved',
        new.id::text
      );
    elsif new.status::text in ('suspended', 'rejected') then
      insert into public.notifications(user_id, title, body, type, ref_id)
      values (
        new.user_id,
        'Store Status Update',
        'Your store "' || coalesce(new.store_name, 'Shop') || '" status changed to ' || new.status::text || coalesce('. Reason: ' || nullif(new.rejection_reason, ''), ''),
        'vendor_rejected',
        new.id::text
      );
    end if;
  end if;
  return new;
end $$;

drop trigger if exists mall_vendors_notify_trg on public.mall_vendors;
create trigger mall_vendors_notify_trg
  after insert or update on public.mall_vendors
  for each row execute function public.trg_notify_vendor_events();

create or replace function public.admin_review_vendor(
  p_vendor_id text,
  p_status text,
  p_reason text default null
)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_status not in ('approved', 'pending', 'suspended', 'rejected') then
    raise exception 'invalid_status';
  end if;
  update public.mall_vendors
     set status = p_status,
         rejection_reason = p_reason,
         approved_at = case when p_status = 'approved' then now() else approved_at end
   where id::text = p_vendor_id;
end $$;
revoke all on function public.admin_review_vendor(text, text, text) from public;
grant execute on function public.admin_review_vendor(text, text, text) to service_role;

-- 3. Order & Courier Notifications (Buyer + Seller)
alter table public.mall_orders add column if not exists courier_name text;
alter table public.mall_orders add column if not exists delivery_zone text;

create or replace function public.trg_notify_order_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications(user_id, title, body, type, ref_id)
    values (
      new.user_id,
      'Order Placed #' || coalesce(new.order_number, left(new.id::text, 8)),
      'Your order of BDT ' || coalesce(new.total::text, '0') || ' has been received.',
      'mall_order',
      new.id::text
    );
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.notifications(user_id, title, body, type, ref_id)
    values (
      new.user_id,
      'Order #' || coalesce(new.order_number, left(new.id::text, 8)) || ' is ' || initcap(new.status::text),
      case
        when new.status::text = 'shipped' and new.tracking_number is not null
          then 'Shipped via ' || coalesce(new.courier_name, 'Courier') || '. Tracking: ' || new.tracking_number
        else 'Your order status is now: ' || initcap(new.status::text)
      end,
      'mall_order',
      new.id::text
    );
  end if;
  return new;
end $$;

drop trigger if exists mall_orders_notify_trg on public.mall_orders;
create trigger mall_orders_notify_trg
  after insert or update on public.mall_orders
  for each row execute function public.trg_notify_order_status();

create or replace function public.trg_notify_seller_new_order_item()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_seller_uid uuid; v_ord_no text;
begin
  select v.user_id into v_seller_uid
    from public.mall_products p
    join public.mall_vendors v on v.id::text = p.vendor_id::text
   where p.id::text = new.product_id::text
   limit 1;

  if v_seller_uid is not null then
    select o.order_number into v_ord_no from public.mall_orders o where o.id::text = new.order_id::text limit 1;
    insert into public.notifications(user_id, title, body, type, ref_id)
    values (
      v_seller_uid,
      'New Mall Order #' || coalesce(v_ord_no, left(new.order_id::text, 8)),
      new.quantity || 'x ' || left(coalesce(new.title, 'Product'), 60) || ' - BDT ' || (new.unit_price * new.quantity),
      'vendor_order',
      new.order_id::text
    );
  end if;
  return new;
end $$;

drop trigger if exists mall_order_items_notify_seller_trg on public.mall_order_items;
create trigger mall_order_items_notify_seller_trg
  after insert on public.mall_order_items
  for each row execute function public.trg_notify_seller_new_order_item();

-- 4. FIX vendor_dashboard (Fixes "This Month's Sales = 0" bug!)
create or replace function public.vendor_dashboard()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_vid text;
  v_today bigint := 0;
  v_month bigint := 0;
  v_pending int := 0;
  v_products int := 0;
  v_low_stock int := 0;
  v_payouts bigint := 0;
  v_total_earned bigint := 0;
  v_dhaka_today date := (now() at time zone 'Asia/Dhaka')::date;
begin
  select m.id::text into v_vid from my_vendor() m limit 1;
  if v_vid is null then raise exception 'not_a_vendor'; end if;

  select
    coalesce(sum(case when (o.created_at at time zone 'Asia/Dhaka')::date = v_dhaka_today then oi.unit_price::bigint * oi.quantity else 0 end), 0),
    coalesce(sum(case when date_trunc('month', o.created_at at time zone 'Asia/Dhaka') = date_trunc('month', now() at time zone 'Asia/Dhaka') then oi.unit_price::bigint * oi.quantity else 0 end), 0),
    coalesce(sum(case when o.status::text in ('confirmed','processing','shipped','delivered') then oi.unit_price::bigint * oi.quantity else 0 end), 0)
  into v_today, v_month, v_total_earned
  from public.mall_order_items oi
  join public.mall_orders o on o.id::text = oi.order_id::text
  join public.mall_products p on p.id::text = oi.product_id::text
  where p.vendor_id::text = v_vid
    and o.status::text not in ('cancelled', 'returned');

  select count(distinct o.id) into v_pending
    from public.mall_orders o
    join public.mall_order_items oi on oi.order_id::text = o.id::text
    join public.mall_products p on p.id::text = oi.product_id::text
   where p.vendor_id::text = v_vid
     and o.status::text = 'pending';

  select count(*), count(*) filter (where coalesce(stock, 0) <= 5)
    into v_products, v_low_stock
    from public.mall_products
   where vendor_id::text = v_vid;

  select coalesce(sum(amount), 0) into v_payouts
    from public.mall_vendor_payouts
   where vendor_id::text = v_vid
     and status::text in ('pending', 'paid', 'approved');

  return jsonb_build_object(
    'today_sales', v_today,
    'month_sales', v_month,
    'pending_orders', v_pending,
    'total_products', v_products,
    'low_stock_count', v_low_stock,
    'available_balance', greatest(0, v_total_earned - v_payouts)
  );
end $$;
revoke all on function public.vendor_dashboard() from public;
grant execute on function public.vendor_dashboard() to authenticated;

-- 5. Courier Zone Rates (Inside Kushtia vs Outside Kushtia All Bangladesh)
insert into public.mall_shipping_options(id, name, fee, eta_min_days, eta_max_days, active) values
  ('kushtia_std', 'Kushtia Standard Delivery', 60, 1, 2, true),
  ('kushtia_exp', 'Kushtia Same-Day Express', 80, 0, 1, true),
  ('outside_std', 'All BD Courier (Steadfast / Pathao / RedX)', 120, 2, 4, true),
  ('outside_exp', 'All BD Priority Express Courier', 150, 1, 2, true)
on conflict (id) do update
  set name = excluded.name,
      fee = excluded.fee,
      eta_min_days = excluded.eta_min_days,
      eta_max_days = excluded.eta_max_days,
      active = true;

create or replace function public.get_shipping_options_for_address(p_address_id text default null)
returns table (id text, name text, fee bigint, eta_min_days int, eta_max_days int)
language plpgsql stable security definer set search_path = public as $$
declare v_district text := ''; v_is_kushtia boolean := true;
begin
  if p_address_id is not null and btrim(p_address_id) <> '' then
    select lower(coalesce(a.district, '')) into v_district
      from public.mall_addresses a
     where a.id::text = p_address_id
     limit 1;
    if v_district <> '' then
      v_is_kushtia := (v_district like '%kushtia%' or v_district like '%কুষ্টিয়া%');
    end if;
  end if;

  if v_is_kushtia then
    return query
      select s.id::text, s.name::text, s.fee::bigint, s.eta_min_days::int, s.eta_max_days::int
        from public.mall_shipping_options s
       where s.active = true and s.id::text like 'kushtia_%'
       order by s.fee asc;
  else
    return query
      select s.id::text, s.name::text, s.fee::bigint, s.eta_min_days::int, s.eta_max_days::int
        from public.mall_shipping_options s
       where s.active = true and s.id::text like 'outside_%'
       order by s.fee asc;
  end if;
end $$;
revoke all on function public.get_shipping_options_for_address(text) from public;
grant execute on function public.get_shipping_options_for_address(text) to anon, authenticated;

create or replace function public.trg_mall_orders_courier_parse()
returns trigger language plpgsql as $$
begin
  if new.tracking_number is not null and position(':' in new.tracking_number) > 0 then
    new.courier_name := btrim(split_part(new.tracking_number, ':', 1));
    new.tracking_number := btrim(split_part(new.tracking_number, ':', 2));
  end if;
  return new;
end $$;

drop trigger if exists mall_orders_courier_parse_trg on public.mall_orders;
create trigger mall_orders_courier_parse_trg
  before insert or update of tracking_number on public.mall_orders
  for each row execute function public.trg_mall_orders_courier_parse();

-- 6. Populate real drawable images on any demo mall_products missing image_url
update public.mall_products
   set image_url = case
     when lower(title) like '%smart watch%' or lower(title) like '%smartwatch%' then 'drawable:cat_e_smartwatch'
     when lower(title) like '%sneaker%' or lower(title) like '%shoe%' then 'drawable:cat_s_sneakers'
     when lower(title) like '%headphone%' or lower(title) like '%earbud%' then 'drawable:cat_m_tws'
     when lower(title) like '%handbag%' or lower(title) like '%purse%' then 'drawable:cat_bg_handbag'
     when lower(title) like '%backpack%' then 'drawable:cat_bg_backpack'
     when lower(title) like '%shirt%' then 'drawable:cat_man_shirt'
     when lower(title) like '%kurti%' then 'drawable:cat_w_kurti'
     when lower(title) like '%toy%' then 'drawable:cat_k_toys'
     when lower(title) like '%phone%' then 'drawable:cat_m_smartphone'
     else image_url
   end
 where image_url is null or btrim(image_url) = '';