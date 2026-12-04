# Deploying HowaBazar Rust API on Contabo VPS (When Ready)

Your live website & Android app stay on Supabase (`NEXT_PUBLIC_BACKEND_DRIVER=supabase`) with zero downtime.
Whenever you buy a Contabo VPS (Ubuntu 24.04):

1. Install Docker & Docker Compose on the VPS:
   `curl -fsSL https://get.docker.com | sh`
2. Clone `howabazar-web` and enter `rust-backend/`:
   `cd howabazar-web/rust-backend && cp .env.example .env`
3. Fill `.env` with:
   - `DATABASE_URL` (Supabase Postgres Pooler / Direct connection string)
   - `RUST_INTERNAL_SECRET` (generate 64 random hex chars; set the exact same value in Vercel)
   - `SUPABASE_JWT_SECRET` (from Supabase -> Project Settings -> API -> JWT Secret)
4. Start the Rust server:
   `docker compose up -d --build`
5. Put Nginx/Caddy in front with HTTPS (`api.howabazar.com -> localhost:8080`).
6. In Vercel (`howabazar-web`), set:
   - `NEXT_PUBLIC_BACKEND_DRIVER=rust`
   - `RUST_API_BASE_URL=https://api.howabazar.com`
   - `RUST_INTERNAL_SECRET=<same secret>`
   and redeploy!