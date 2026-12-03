# Rust (Axum) Backend Migration Contract for Contabo VPS

When migrating from Supabase to Rust on Contabo VPS:
1. Implement these endpoints in Axum matching `src/core/ports/*`:
   - `GET /v1/mall/tabs`
   - `GET /v1/mall/sections?tab=all&lang=en`
   - `GET /v1/mall/products` & `GET /v1/mall/products/:id`
   - `GET /v1/mall/categories`
   - `GET /v1/mall/shops` & `GET /v1/mall/shops/:id`
   - `POST /v1/mall/checkout` (Idempotency-Key + JWT required)
2. Set `NEXT_PUBLIC_BACKEND_DRIVER=rust` and `RUST_API_BASE_URL=https://api.howabazar.com` in `.env.local`.
3. Zero UI component changes required.