# Agentic Trading Assistant v2.5 (Lite)

- Next.js 14 (app router), TypeScript, Tailwind
- JWT auth (demo login), in-memory vector memory
- Signals from analysis endpoint (Edge-friendly heuristic)
- Dashboard for upload + viewing signals and memory

## Env

- `JWT_SECRET` (optional)
- `DEMO_EMAIL` and `DEMO_PASS` (optional demo login)

## Scripts

- `npm run dev`
- `npm run build && npm run start`

## Deploy

- `vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-63d5a6e1`
