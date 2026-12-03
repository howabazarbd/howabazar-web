import type { MallProduct } from "../domain/mall/Product";
import type { ShopBanner, Vendor } from "../domain/mall/Vendor";

export interface VendorPort {
  getShops(params: {
    filter?: string;
    category?: string;
    upazila?: string;
    query?: string;
    limit?: number;
    offset?: number;
  }): Promise<Vendor[]>;
  getVendor(id: string): Promise<Vendor | null>;
  getVendorProducts(vendorId: string, page?: number): Promise<MallProduct[]>;
  getShopBanners(placement?: string): Promise<ShopBanner[]>;
}