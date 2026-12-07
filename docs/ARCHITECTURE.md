# DRIVEHUB Architecture & Schema Summary
- **Backend (`8090`):** Modular Express + TypeScript (`config`, `constants`, `models`, `validators`, `middleware`, `integrations`, `services`, `controllers`, `routes`, `sockets`), auto-falling back to embedded local MongoDB & in-memory cache when external daemons aren't active.
- **Database:** 31 Mongoose schemas covering identity/branches, fleet availability windows, inspections, dynamic pricing, payments/refunds, maintenance & governance.
- **Frontend (`5178`):** React 18 + Vite + Redux Toolkit + TanStack Query across 4 strictly guarded portals (`CUSTOMER`, `BRANCH_MANAGER`, `OPERATIONS_STAFF`, `ADMIN`).
