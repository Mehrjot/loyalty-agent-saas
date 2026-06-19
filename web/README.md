# Loyalty Agent — Web (Next.js 14)

The frontend for the AI-native Loyalty Agent platform. Talks to the backend
REST API over `NEXT_PUBLIC_API_URL`.

## Run locally

```bash
npm install
cp .env.example .env.local      # set NEXT_PUBLIC_API_URL (default http://localhost:4000)
npm run dev                     # http://localhost:3000
```

## Scripts
- `npm run dev` — dev server
- `npm run build` / `npm start` — production
- `npm run typecheck` — strict TypeScript check

## Architecture
- App Router with a `(dashboard)` route group (shared sidebar + topbar shell).
- `src/lib/api.ts` — single typed API client for every backend endpoint.
- `src/lib/hooks.ts` — `useApi` / `useMutation`: the entire state layer, no
  external store.
- `src/components/ui` — hand-written shadcn-style primitives (no CLI needed).
- `src/components/charts` — Recharts wrappers + the engagement funnel.
