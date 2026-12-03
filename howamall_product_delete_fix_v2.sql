-- ============================================================================
-- HowaMall — BULLETPROOF Product Delete, Hide & Stock Update Fix v2
-- Run this in Supabase SQL Editor
-- ============================================================================

create or replace function public.vendor_delete_product(p_id text)
returns text
language plpgsql security definer set search_path = public as $$
declare v_vid text; v_n int;
begin
  select m.id::text into v_vid from my_vendor() m limit 1;
  if v_vid is null then raise exception 'not_a_vendor'; end if;

  if not exists (select 1 from public.mall_products where id::text = p_id and vendor_id::text = v_vid) then
    raise exception 'product_not_found';
  end if;

  -- If product already has orders, archive/hide safely (matches VendorProductsViewModel)
  begin
    if exists (select 1 from public.mall_order_items where product_id::text = p_id limit 1) then
      update public.mall_products set active = false, stock = 0 where id::text = p_id and vendor_id::text = v_vid;
      return 'archived';
    end if;
  exception when undefined_table or undefined_column then null;
  end;

  -- Safely clean child tables (ignores if table/column name differs)
  begin delete from public.mall_product_images where product_id::text = p_id; exception when others then null; end;
  begin delete from public.mall_product_variants where product_id::text = p_id; exception when others then null; end;
  begin delete from public.mall_product_views where product_id::text = p_id; exception when others then null; end;
  begin delete from public.mall_cart_items where product_id::text = p_id; exception when others then null; end;
  begin delete from public.mall_wishlist where product_id::text = p_id; exception when others then null; end;
  begin delete from public.mall_wishlists where product_id::text = p_id; exception when others then null; end;
  begin delete from public.mall_videos where product_id::text = p_id; exception when others then null; end;

  begin
    delete from public.mall_products where id::text = p_id and vendor_id::text = v_vid;
    get diagnostics v_n = row_count;
    if v_n = 0 then raise exception 'product_not_found'; end if;
    return 'deleted';
  exception when foreign_key_violation then
    update public.mall_products set active = false, stock = 0 where id::text = p_id and vendor_id::text = v_vid;
    return 'archived';
  end;
end $$;
revoke all on function public.vendor_delete_product(text) from public;
grant execute on function public.vendor_delete_product(text) to authenticated;

create or replace function public.vendor_set_product_active(p_id text, p_active boolean)
returns void
language plpgsql security definer set search_path = public as $$
declare v_vid text;
begin
  select m.id::text into v_vid from my_vendor() m limit 1;
  if v_vid is null then raise exception 'not_a_vendor'; end if;
  update public.mall_products set active = p_active where id::text = p_id and vendor_id::text = v_vid;
end $$;
revoke all on function public.vendor_set_product_active(text, boolean) from public;
grant execute on function public.vendor_set_product_active(text, boolean) to authenticated;

create or replace function public.vendor_set_product_stock(p_id text, p_stock int)
returns void
language plpgsql security definer set search_path = public as $$
declare v_vid text;
begin
  select m.id::text into v_vid from my_vendor() m limit 1;
  if v_vid is null then raise exception 'not_a_vendor'; end if;
  update public.mall_products set stock = greatest(0, coalesce(p_stock, 0)) where id::text = p_id and vendor_id::text = v_vid;
end $$;
revoke all on function public.vendor_set_product_stock(text, int) from public;
grant execute on function public.vendor_set_product_stock(text, int) to authenticated;