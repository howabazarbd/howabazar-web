import { BACKEND_DRIVER } from "@/core/config/backend";
import type { HomePort } from "@/core/ports/HomePort";
import type { ProductPort } from "@/core/ports/ProductPort";
import type { CategoryPort } from "@/core/ports/CategoryPort";
import type { VendorPort } from "@/core/ports/VendorPort";
import { SupabaseHomeRepo } from "./supabase/repositories/SupabaseHomeRepo";
import { SupabaseProductRepo } from "./supabase/repositories/SupabaseProductRepo";
import { SupabaseCategoryRepo } from "./supabase/repositories/SupabaseCategoryRepo";
import { SupabaseVendorRepo } from "./supabase/repositories/SupabaseVendorRepo";
import { RustHomeRepo } from "./rust-api/repositories/RustHomeRepo";
import { RustProductRepo } from "./rust-api/repositories/RustProductRepo";

/** Single switch point for migrating Supabase -> Rust Axum on Contabo VPS */
export const repositories: {
  home: HomePort;
  product: ProductPort;
  category: CategoryPort;
  vendor: VendorPort;
} = {
  home: BACKEND_DRIVER === "rust" ? new RustHomeRepo() : new SupabaseHomeRepo(),
  product: BACKEND_DRIVER === "rust" ? new RustProductRepo() : new SupabaseProductRepo(),
  category: new SupabaseCategoryRepo(),
  vendor: new SupabaseVendorRepo(),
};