# Loyalty Agent — AI-Native Customer Loyalty SaaS

An AI-native loyalty marketing platform: turn a plain-language campaign goal
into customer **segments**, AI-written **campaigns**, personalized **offers**,
and an **engagement analytics** funnel — wrapped in a real B2B SaaS dashboard.

This repository pairs the existing **Node.js + Express + MongoDB + MySQL**
backend (reused almost entirely as-is) with a new **Next.js 14 + TypeScript +
Tailwind + Recharts** frontend.

```
loyalty-agent-saas/
├── backend/   Express REST API (reused; +3 additive endpoints)
└── web/       Next.js 14 dashboard (new)
```

## Feature highlights
- **Six product surfaces** — Executive Dashboard, Customer Segmentation,
  AI Campaign Generator, Offer Recommendation Center, Analytics, Settings.
- **AI generation** — campaign copy + per-segment offers via Anthropic (with a
  deterministic mock fallback, so it runs with zero API keys).
- **Dark / light mode** — system-aware, persisted, themed app-wide.
- **Bulk customer import** — drag-drop or paste CSV, validated and inserted
  server-side with a per-row report.
- **Onboarding tour** — a first-run guided walkthrough, re-runnable from Settings.
- **Customer search** — live filter over name, email, and city.
- **Responsive + resilient** — mobile drawer nav; every async view has loading,
  empty, and error states.

See `ENHANCEMENTS.md` for the file-by-file breakdown of the dark mode, CSV
import, onboarding, and search additions.

---

## 1. Architecture at a glance

```
                         ┌──────────────────────────────┐
                         │   Next.js 14 dashboard (web)  │
                         │  Dashboard · Segments ·       │
                         │  Campaigns · Offers ·         │
                         │  Analytics · Settings         │
                         └───────────────┬──────────────┘
                                         │ REST over NEXT_PUBLIC_API_URL
                                         ▼
                         ┌──────────────────────────────┐
                         │   Express REST API (backend)  │
                         │   /api/campaigns  /api/segments│
                         │   /api/.../offers /api/.../analytics
                         │   + /api/overview /api/customers (new)
                         └───────┬───────────────┬───────┘
                                 │               │
                    ┌────────────▼───┐     ┌─────▼──────────┐
                    │   MongoDB      │     │   MySQL        │
                    │  campaigns,    │     │  customers     │
                    │  offers,       │     │ (segmentation) │
                    │  engagement    │     └────────────────┘
                    └────────┬───────┘
                             │
                    ┌────────▼────────┐
                    │  Anthropic LLM  │  (deterministic mock fallback)
                    └─────────────────┘
```

The frontend is a **thin, fully-typed client** over the existing API. It adds
product surface (segmentation UI, an audience builder, business-impact
projections, global analytics) without changing backend business logic.

---

## 2. Backend changes (minimal & additive)

The backend is **reused unchanged** except for two purely additive endpoints
that the dashboard needs. No existing route, model, schema, or service behavior
was modified.

| New file | Purpose |
|---|---|
| `backend/src/controllers/customer.controller.ts` | `GET /api/customers` — all customers + count (powers the "total customers" KPI and the audience builder). |
| `backend/src/controllers/overview.controller.ts` | `GET /api/overview` — one aggregate payload for the Executive Dashboard (totals, segment sizes, campaigns-by-status, global funnel, recent campaigns). Saves the client from making 5 round-trips. |
| `backend/src/controllers/import.controller.ts` | `POST /api/customers/import` — bulk CSV customer import with per-row validation/reporting. |

| Edited file | Change |
|---|---|
| `backend/src/services/segmentation.service.ts` | Added `getAllCustomers()` and `getCustomerCount()` (additive helper functions). |
| `backend/src/routes/index.ts` | Registered the two new GET routes. |
| `backend/.env.example` | Added (documents existing env vars). |

Everything else — campaign creation, LLM workflows, offer recommendation,
engagement tracking, per-campaign analytics, segmentation rules — is the
original code.

---

## 3. Frontend structure (every folder & file)

```
web/
├── next.config.mjs            Next config (font optimization disabled for hermetic builds)
├── tailwind.config.ts         Design tokens (violet/amber palette, chart colors)
├── vercel.json                Vercel framework config
├── .env.example               NEXT_PUBLIC_API_URL
└── src/
    ├── app/
    │   ├── globals.css                CSS variables / theme / scrollbars
    │   ├── layout.tsx                 Root layout (Inter font, Sonner toaster)
    │   ├── page.tsx                   Redirects / → /dashboard
    │   └── (dashboard)/               Route group: shared app shell
    │       ├── layout.tsx             Sidebar + topbar + scroll container
    │       ├── dashboard/page.tsx     1) Executive Dashboard
    │       ├── segments/page.tsx      2) Customer Segmentation + audience builder
    │       ├── campaigns/page.tsx     3) AI Campaign Generator + history
    │       ├── campaigns/[id]/page.tsx   Campaign detail (overview/offers/analytics)
    │       ├── offers/page.tsx        4) Offer Recommendation Center + impact
    │       ├── analytics/page.tsx     5) Analytics Dashboard
    │       └── settings/page.tsx      6) Settings
    │
    ├── lib/
    │   ├── types.ts           TypeScript types mirroring backend responses
    │   ├── api.ts             Single typed fetch client (all endpoints) + ApiError
    │   ├── hooks.ts           useApi / useMutation — the entire state layer
    │   ├── format.ts          Number / currency (INR) / date / relative-time
    │   ├── segments.ts        Segment + channel metadata (labels, colors, rules)
    │   └── utils.ts           cn() class merger
    │
    └── components/
        ├── ui/                shadcn-style primitives (hand-written, no CLI):
        │                      button, card, badge, input, textarea, label,
        │                      select, separator, skeleton, table, tabs, dialog
        ├── layout/            logo, sidebar, topbar, nav-items
        ├── shared/            kpi-card, page-header, section-card, status-badge,
        │                      empty-state, error-state, stat-row
        ├── charts/            charts (bar/donut/trend) + engagement-funnel
        ├── segments/          segment-card, customers-table, segment-builder
        ├── campaigns/         generator-form, preview, table, status-control
        └── offers/            offer-card, offer-impact (projection model)
```

### State management
Deliberately lightweight: a hand-rolled `useApi` (fetch + `useState`/`useEffect`
+ manual `refetch`) and `useMutation`. No Redux/Zustand/React-Query — easy to
read, zero extra bundle, and a clear talking point in interviews.

### The six pages
1. **Executive Dashboard** — KPI cards (customers, active segments, campaigns,
   AI offers), customers-by-segment bar, campaigns-by-status donut, global
   engagement funnel, recent activity table.
2. **Customer Segmentation** — all rule-based segments with live sizes and
   share bars, a **segment/audience builder** that previews matching customers
   in real time, and drill-down customer tables.
3. **AI Campaign Generator** — brand/goal/channel brief, live AI preview
   (copy + recommended segments + channels), and full campaign history.
4. **Offer Recommendation Center** — per-segment AI offers for a campaign with
   **projected business impact** (reach, est. redemptions, est. revenue).
5. **Analytics Dashboard** — engagement & conversion KPIs, 6-week campaign
   trend, status mix, segment performance, and a single-campaign deep-dive.
6. **Settings** — live API status, AI model/mode, environment-variable
   reference, and session preferences.

Every async surface has explicit **loading** (skeletons), **empty**, and
**error** (with retry) states. The layout is responsive down to mobile, with a
drawer sidebar.

---

## 4. Local setup

### Prerequisites
- Node.js 18+
- MongoDB running locally
- MySQL running locally

### Backend
```bash
cd backend
npm install
cp .env.example .env          # set MYSQL_PASSWORD; optionally ANTHROPIC_API_KEY
npm run seed                  # load 10 sample customers into MySQL
npm run dev                   # http://localhost:4000  (GET /health to verify)
```
Leave `ANTHROPIC_API_KEY` blank to run in **mock mode** (no network/key needed);
set it for **live** Claude-generated copy and offers.

### Frontend
```bash
cd web
npm install
cp .env.example .env.local    # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                   # http://localhost:3000
```

Open `http://localhost:3000` → you'll land on the dashboard. Generate a
campaign, then visit Offers to produce per-segment offers, and Analytics to see
the funnel (use "Simulate engagement" on a campaign to populate sample events).

---

## 5. Deployment (Vercel + Railway)

### Backend → Railway
1. Push this repo to GitHub. In Railway, **New Project → Deploy from repo**,
   root directory `backend/`.
2. Add **MongoDB** and **MySQL** plugins (or external connection strings).
3. Set variables: `MONGO_URI`, `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`,
   `MYSQL_PASSWORD`, `MYSQL_DATABASE`, and optionally `ANTHROPIC_API_KEY` /
   `ANTHROPIC_MODEL`. `PORT` is provided by Railway.
4. `railway.json` already sets build (`npm run build`) and start
   (`npm run start`). After first deploy, run the seed once from the Railway
   shell: `npm run seed`.
5. Note the public URL, e.g. `https://your-api.up.railway.app`.

### Frontend → Vercel
1. In Vercel, **New Project**, root directory `web/`.
2. Set env var `NEXT_PUBLIC_API_URL` = your Railway URL (no trailing slash).
3. Deploy. `vercel.json` pins the Next.js framework preset.

The backend already enables permissive CORS, so the Vercel origin can call the
Railway API out of the box. Tighten it before any real production use.

---

## 6. Resume framing

> Built a full-stack, AI-native loyalty SaaS: a Next.js 14 + TypeScript
> dashboard over a Node/Express API with MongoDB + MySQL, featuring LLM-driven
> campaign generation, rule-based and ad-hoc customer segmentation, per-segment
> offer recommendations with revenue-impact projections, and an engagement
> analytics funnel. Typed end-to-end, responsive, and deployed on Vercel +
> Railway.

---

## 7. Suggested next steps
- Persist custom segments via a new `segments` collection + evaluation endpoint.
- Auth (e.g. Clerk/Auth.js) and multi-tenant workspaces.
- Schedule campaigns and wire real channel delivery (email/SMS providers).
- Replace the projection model in `offers/offer-impact.tsx` with measured rates.
EOF
echo "top-level README written"