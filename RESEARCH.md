# Research Note — Asset Inventory Planner

## What I studied

I reviewed common utility asset management practices and how planners prioritize maintenance/replacement for expensive substation equipment. I focused on:

- **Asset registers and maintenance history** — utilities track asset identity, location, install/age, condition, inspection results, and work history to support lifecycle decisions.
- **Condition-based and risk-based maintenance** — prioritization combines asset health, likelihood of failure, consequence/criticality, and maintenance history rather than age alone.
- **Lifecycle planning and lead time** — long procurement lead times for major electrical equipment (transformers, breakers) mean replacement decisions must be made before end-of-life, not after failure.
- **Transparent decision support** — planners need explainable reasoning, not just a black-box score, so they can defend budgets and schedule work.

## Sources

- ISO 55000 / ISO 55001 asset management principles (lifecycle value, risk-based decision making, asset information). https://www.iso.org/standard/55088.html
- U.S. DOE, "Maintaining Reliability in the Modern Power Grid" / grid asset reliability context (general utility reliability and aging infrastructure concerns). https://www.energy.gov/oe/grid-modernization-initiative
- NERC reliability and asset performance context (critical infrastructure reliability). https://www.nerc.com/
- IBM Maximo / SAP EAM / general EAM product patterns (asset register, work history, condition, planning) — used as product behavior references, not copied. https://www.ibm.com/products/maximo/asset-management
- Common utility practice: transformer/breaker procurement lead times and condition assessment (DGA, inspections, corrective history) as planning inputs; reflected as assumptions in seeded data.

## Why I chose this design

- **Inventory + detail + plan** maps directly to the assignment must-haves: inventory with condition/age/maintenance history, and a prioritized replacement/maintenance plan with reasoning.
- **Transparent scoring** instead of ML fits the 8–12 hour scope and makes the ranking auditable. The UI shows weights and per-asset reasons.
- **Lead-time-aware ordering** addresses the real utility problem: expensive equipment takes long to procure, so "order by" is surfaced when remaining life is close to lead time.
- **Seeded demo data** gives a reliable end-to-end demo without external setup; the data layer is isolated so Supabase can replace it later.
- **Next.js + React Query + TypeScript** provides a deployable, typed, componentized app with clean data hooks and room to grow.
