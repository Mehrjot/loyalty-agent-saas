# Enhancements (Phase 1 + Phase 2)

These build on the base platform without touching existing business logic.
Both the frontend (`next build`) and backend (`tsc`) compile clean.

## 1. Dark / light mode
- `web/src/lib/theme.tsx` — theme provider; reads system preference, persists
  choice to `localStorage`, applies a `.dark` class on `<html>`.
- `web/src/app/globals.css` — full `.dark` token set (every component themes
  off CSS variables, so dark mode "just works").
- `web/src/components/layout/topbar.tsx` — moon/sun toggle in the top bar.
- `web/src/app/layout.tsx` — wraps the app in `<ThemeProvider>`.

## 2. Bulk customer import (CSV)
**Backend (additive endpoint):**
- `backend/src/controllers/import.controller.ts` — `POST /api/customers/import`
  parses CSV text, validates required columns, bulk-inserts into MySQL, and
  returns a per-row success/error report.
- `backend/src/routes/index.ts` — route registered.

**Frontend:**
- `web/src/components/customers/csv-importer.tsx` — drag-and-drop a `.csv`
  file or paste rows, with a live preview.
- `web/src/lib/api.ts` — `importCustomers(csv)` client method.
- Surfaced on the **Settings** page under "Bulk customer import".

CSV format (header row required; first three columns mandatory):
```
name,email,city,total_spend,orders_count,loyalty_tier,last_order_days_ago
Priya Singh,priya@example.com,Bangalore,2500,22,platinum,5
Rohit Patel,rohit@example.com,Ahmedabad,450,3,silver,45
```

## 3. Onboarding tour
- `web/src/components/onboarding/onboarding-tour.tsx` — a 5-step welcome flow
  that auto-opens on first visit (tracked in `localStorage`), with "Take me
  there" deep links into each section.
- Rendered from `web/src/app/(dashboard)/layout.tsx` so it's available app-wide.
- A **Restart tour** button lives on the Settings page.

## 4. Customer search
- `web/src/components/segments/searchable-customers-table.tsx` — wraps the
  customer table with a live filter over name, email, and city, plus a
  "showing X of Y" count and an empty state.
- Used on the **Segments** page for both rule-based segments and custom
  audiences.

---

## Test locally
1. Replace your `C:\loyalty-saas\backend` and `C:\loyalty-saas\web` with the
   folders from this zip (or copy the changed files listed above).
2. Backend terminal: `cd C:\loyalty-saas\backend` → `npm install` → `npm run dev`
3. Web terminal: `cd C:\loyalty-saas\web` → `npm install` → `npm run dev`
4. Open `http://localhost:3000`:
   - First load shows the **onboarding tour**.
   - Top-right **moon/sun** toggles dark mode.
   - **Settings → Bulk customer import** to upload a CSV.
   - **Segments → pick a segment** to use customer **search**.

No new npm dependencies were added — `npm install` is only needed because the
zip ships without `node_modules`.
