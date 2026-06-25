# FEEDX

FEEDX is deployed as a serverless web platform with:

- Netlify for the React/Vite frontend
- Render for the Express API
- Supabase for Auth, Postgres, and Storage

## Local development

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
node server/index-json.js
```

## Required setup

1. Configure frontend variables from `.env.example`
2. Configure backend variables from `server/.env.example`
3. Apply `supabase/migrations/001_final_serverless_cutover.sql`
4. Deploy using `netlify.toml` and `render.yaml`

## Production routes

- `GET /health`
- `GET /api/health`
- `GET /api/attendance`
- `GET /api/results`
- `GET /api/exam-sessions`
- `GET /api/sbtet/verify-pin`
- `GET /api/fxbot/*`
- `POST /api/admin/users`
- `GET /api/admin/users`
- `GET /api/admin/activity-logs`
- `POST /api/admin/activity-logs`

## Deployment reference

See `FINAL_DEPLOYMENT_REPORT.md`.
