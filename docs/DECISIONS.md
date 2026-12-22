# Decisions log

Every design or technology decision, with the reason, so the implementation chapter of the thesis can explain *why*.
Add new decisions at the bottom with the next number. Do not delete old ones: if a decision changes, add a new entry that replaces it.

| ID | Date | Decision | Why | Alternatives considered |
| -- | ---- | -------- | --- | ----------------------- |
| D-01 | 2026-12-21 | Backend in **Node.js + TypeScript** | The brief allows Python/FastAPI or Node.js. Node is installed on the dev machine (Python is not); one language for backend and frontend. | Python + FastAPI |
| D-02 | 2026-12-21 | **Fastify** as the web framework | Built-in schema validation, fast, generates OpenAPI docs via plugin. | Express, NestJS |
| D-03 | 2026-12-21 | **PostgreSQL + Drizzle ORM** | PostgreSQL is required by the brief. Drizzle keeps the schema readable in TypeScript and generates plain SQL migrations for the thesis appendix. | Prisma, raw SQL |
| D-04 | 2026-12-21 | Erasure recorded **per storage device**, not per asset | A laptop or server can hold several drives; NIST 800-88 certificates describe one medium at a time. | One erasure record per asset |
| D-05 | 2026-12-21 | Sanitization **method as Clear / Purge / Destruct**, technique stored separately | These are the levels used by both NIST SP 800-88 and IEEE 2883. | Free-text method |
| D-06 | 2026-12-21 | **Hash-chained custody events** (append-only) | Gives tamper evidence for chain of custody without blockchain infrastructure. | Plain audit table, blockchain |
| D-07 | 2026-12-21 | Document check by **SHA-256 of the PDF + random verification code in a QR code** | Anyone can verify without logging in; the code is unguessable, and the hash proves the file was not changed. | Digital PDF signatures (PAdES) — possible future work |
| D-08 | 2026-12-21 | Issued **PDFs stored in the database** (base64) | Simple for a prototype; the stored bytes are exactly what was hashed. | File system or object storage |
| D-09 | 2026-12-21 | **JWT** login with three roles: admin, technician, customer | Stateless and simple; matches the actors in an ITAD process. | Sessions with cookies, OAuth |
| D-10 | 2026-12-21 | **React + Vite** frontend | Widely used; fast development build. | Vue, server-rendered pages |
| D-11 | 2026-12-21 | **Vitest** for tests, **Faker** with a fixed seed for synthetic data | Same runner for all tests; seeded data is reproducible for the thesis. | Jest |
| D-12 | 2026-12-21 | NIST SP 800-88 cited **without section numbers** in code/docs for now | A newer revision (Rev. 2) has replaced Rev. 1; the thesis must pick one. | — |
| D-13 | 2026-12-22 | **Node.js confirmed** as the backend stack (answers Q-1) | Confirmed by Aniebiet; replaces the "to confirm" status of D-01. | Python + FastAPI |
| D-14 | 2026-12-22 | **PGlite** for development and tests; **Neon** (hosted PostgreSQL) for production. `DATABASE_URL` picks the driver: a folder or `memory://` → PGlite, `postgres://…` → node-postgres | Nothing to install on the dev machine; PGlite is real PostgreSQL (WebAssembly), so the same schema and SQL migrations run on both. Each test file gets a fresh in-memory database. | Local PostgreSQL / Docker, embedded-postgres, SQLite (not PostgreSQL) |
| D-15 | 2026-12-22 | Migrations applied by **our own script** (`src/db/migrate.ts`, Drizzle's migrator); drizzle-kit only generates them | One command works for both PGlite and PostgreSQL, and tests can migrate their in-memory database. | `drizzle-kit migrate` |

## Open questions

To decide with Aniebiet (and the supervisor, where needed). When one is decided, move it to the table above as a new D-xx.

| # | Question | Notes |
| - | -------- | ----- |
| Q-2 | Which NIST SP 800-88 revision does the thesis follow? | Rev. 1 (2014) or Rev. 2. |
| Q-3 | Which ESG/WEEE metrics go in the summary report? | Suggestion: weight per WEEE category, reuse vs recycling share, devices erased/destroyed, CO₂ avoided (if a source for factors is found). |
| Q-4 | Will the optional practical erasure tests be done? | Needs test drives and a Linux live USB (phase 5). |
| Q-5 | Is a commercial ITAD company involved (real requirements, test users)? | Affects usability testing and requirements. |
| Q-6 | Where will the app (backend + frontend) be hosted for production / evaluation? | The database will be Neon (D-14); hosting for the backend and frontend is not chosen yet. |
