-- ============================================================================
-- HowaMall — Daraz-Grade Seller KYC (Private NID Front/Back + Payout Account)
-- Run in Supabase SQL Editor
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mall-vendor-kyc', 'mall-vendor-kyc', false, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update
  set public = false,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/webp','image/jpeg','image/png'];

drop policy if exists "kyc_insert_own" on storage.objects;
create policy "kyc_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'mall-vendor-kyc' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "kyc_select_own" on storage.objects;
create policy "kyc_select_own" on storage.objects for select to authenticated
  using (bucket_id = 'mall-vendor-kyc' and (storage.foldername(name))[1] = auth.uid()::text);

alter table public.mall_vendors add column if not exists nid_front_path text;
alter table public.mall_vendors add column if not exists nid_back_path text;
alter table public.mall_vendors add column if not exists trade_license_path text;
alter table public.mall_vendors add column if not exists payout_method text;
alter table public.mall_vendors add column if not exists payout_account text;

create or replace function public.vendor_submit_kyc_v2(
  p_nid_number text,
  p_nid_front_path text,
  p_nid_back_path text,
  p_trade_license_no text default null,
  p_trade_license_path text default null,
  p_payout_method text default 'bkash',
  p_payout_account text default null
)
returns void language plpgsql security definer set search_path = public as $$
declare v_vid text;
begin
  select m.id::text into v_vid from my_vendor() m limit 1;
  if v_vid is null then raise exception 'not_a_vendor'; end if;
  if char_length(btrim(coalesce(p_nid_number, ''))) < 10 then raise exception 'invalid_nid'; end if;
  if btrim(coalesce(p_nid_front_path, '')) = '' or btrim(coalesce(p_nid_back_path, '')) = '' then
    raise exception 'nid_photos_required';
  end if;

  update public.mall_vendors
     set nid_number = left(btrim(p_nid_number), 30),
         nid_front_path = left(btrim(p_nid_front_path), 300),
         nid_back_path = left(btrim(p_nid_back_path), 300),
         trade_license_no = nullif(left(btrim(coalesce(p_trade_license_no, '')), 60), ''),
         trade_license_path = nullif(left(btrim(coalesce(p_trade_license_path, '')), 300), ''),
         payout_method = case when p_payout_method in ('bkash','nagad','bank') then p_payout_method else 'bkash' end,
         payout_account = nullif(left(btrim(coalesce(p_payout_account, '')), 40), '')
   where id::text = v_vid;
end $$;
revoke all on function public.vendor_submit_kyc_v2(text, text, text, text, text, text, text) from public;
grant execute on function public.vendor_submit_kyc_v2(text, text, text, text, text, text, text) to authenticated;