# FEEDX Deployment Guide

## Frontend on Netlify

- Base directory: `FEEDX-MAIN-main`
- Build command: `npm run build`
- Publish directory: `dist`
- Config file: `netlify.toml`

Set these environment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_FXBOT_SUPABASE_URL`
- `VITE_FXBOT_SUPABASE_ANON_KEY`
- `VITE_API_BASE_URL`
- `VITE_API_URL`
- `VITE_SITE_URL`

## Backend on Render

- Root directory: `FEEDX-MAIN-main`
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Health check path: `/health`
- Config file: `render.yaml`

Set these environment variables:

- `NODE_ENV=production`
- `PORT=10000`
- `JWT_SECRET`
- `FRONTEND_URL`
- `CORS_ALLOWED_ORIGINS`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `FXBOT_SUPABASE_URL`
- `FXBOT_SUPABASE_ANON_KEY`
- `RESEND_API_KEY`

## Supabase

Apply:

- `supabase/migrations/001_final_serverless_cutover.sql`

Ensure the following are available:

- Auth users for admin accounts
- `admin_users` rows for allowed admins
- `uploads` and `images` storage buckets

## Verification

After deploy, validate:

1. `GET /health` returns `200`
2. `GET /api/health` returns `200`
3. Admin login succeeds
4. Admin user management succeeds
5. Content CRUD succeeds
6. Supabase Storage uploads succeed
7. SBTET routes respond
8. FXBOT routes respond
