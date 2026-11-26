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
- Seeded demo data (TypeScript) — designed to be replaceable with Supabase later

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm run start
```

## Assumptions

- Demo uses seeded data and a fixed reference date (`2026-11-26`) for deterministic scoring.
- Remaining life is estimated as `expectedLifeYears - age`. This is a simple planning heuristic, not a predictive ML model.
- Priority score is transparent and weighted; weights are visible on the Plan page.
- Lead-time risk flags assets when estimated remaining life is close to procurement lead time.
- No authentication, real ERP integration, notifications, or persistent database in v1.

## Project structure

- `src/lib/types.ts` — domain types
- `src/lib/data.ts` — seeded substation assets and maintenance history
- `src/lib/scoring.ts` — transparent ranking/scoring logic
- `src/hooks/` — React Query hooks
- `src/app/` — Dashboard, Inventory, Asset Detail, Plan pages
