# AI Note

## Where AI was used

- **Scaffolding and boilerplate** — AI helped generate the initial Next.js/shadcn/Tailwind setup commands, component structure, and TypeScript types.
- **Seed data drafting** — AI generated realistic-looking substation asset and maintenance history records, which I reviewed for consistency (dates, life/age, lead times, condition).
- **Scoring module** — AI drafted the transparent scoring/ranking function and reasoning text; I reviewed the weights, thresholds, and lead-time logic.
- **UI composition** — AI helped build React pages/components (dashboard, inventory, detail, plan) using shadcn/ui and TanStack React Query.
- **Documentation** — AI drafted README/research/AI notes, which I edited for accuracy and honesty.

## How I checked it

- Ran `npm run build` and fixed TypeScript/Next.js prerender issues until the build passed.
- Smoke-tested routes (`/`, `/assets`, `/plan`, `/assets/[id]`) with local production server and confirmed HTTP 200 responses.
- Reviewed scoring outputs against seeded data to ensure reasons matched the displayed values (age, condition, lead time, maintenance recency).
- Checked that assignment must-haves were present: inventory with condition/age/maintenance history, prioritized plan, and reasoning behind ranking.

## One place I overruled AI

AI initially used shadcn Select `onValueChange` handlers that passed the setter directly (`onValueChange={setSubstation}`), but the generated shadcn/base-nova Select type expects `(value: string | null, eventDetails) => void`. I overruled that and wrapped handlers as `(v) => setSubstation(v ?? "all")` to satisfy TypeScript and keep a safe default. I also had to wrap `usePathname()`/params-dependent UI in `<Suspense>` for Next.js 16 Cache Components prerendering, instead of keeping the simpler structure the AI first produced.
