# Asset Inventory Planner

A demo web app for utility substation asset planning. It helps planners monitor asset condition, age, and maintenance history, then produces a prioritized replacement/maintenance plan with transparent reasoning.

## What it includes

- **Dashboard** — inventory health snapshot, high-risk count, replacement capital, and top priorities.
- **Asset inventory** — searchable/filterable substation assets with condition, age, lead time, and last inspection.
- **Asset detail** — full record, maintenance history timeline/table, and plan recommendation.
- **Prioritized plan** — Replace/Maintain/Monitor ranking with score, suggested date, lead-time-aware order date, and plain-language reasoning.
- **Transparent scoring** — weighted factors shown in UI: condition, age/life used, maintenance recency, criticality, and procurement lead time.

## Tech stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS + shadcn/ui
- TanStack React Query
- Supabase (Postgres, RLS, publishable key client) for assets, maintenance history, and damage markers

## Run locally

1. Create `.env.local` from `.env.example` and set your Supabase URL + publishable key.
2. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo admin account

For demo/operations, use the admin account (only admins can perform multiple operations):

- **Email:** `scientst.deepanshu@gmail.com`
- **Password:** `Royal@123`

## Build

```bash
npm run build
npm run start
```

## Assumptions

- Demo data is seeded into Supabase; scoring uses a fixed reference date (`2026-11-26`) for deterministic demo results.
- Remaining life is estimated as `expectedLifeYears - age`. This is a simple planning heuristic, not a predictive ML model.
- Priority score is transparent and weighted; weights are visible on the Plan page.
- Lead-time risk flags assets when estimated remaining life is close to procurement lead time.
- RLS is enabled with demo anon policies for v1 (no auth yet). Tighten policies when Supabase Auth is added.

## Project structure

- `app/` — Next.js App Router pages (dashboard, inventory, asset detail, plan, report, work orders, login)
- `api/` — domain clients and interfaces (`AssetsClient`/`IAssetsClient`, `WorkOrdersClient`/`IWorkOrdersClient`)
- `components/` — UI and feature components
- `hooks/` — React Query and auth hooks
- `models/` — shared domain types/interfaces
- `helpers/` — scoring, formatting, reference data, utilities
- `supabase/` — Supabase client and SQL migrations
- `docs/` — research and project notes
- `scripts/` — project scripts
- `assets/` — static project assets
- `public/` — Next.js public files
