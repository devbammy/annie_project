# TASK.md — Project task tracker

The single list of what is built, what is in progress and what is left.
Update it whenever a task changes state, and add a line to [docs/DEVLOG.md](docs/DEVLOG.md) for each work session.

**Legend:** `[x]` done · `[~]` in progress · `[ ]` to do · `(opt)` optional · `R-xx` = requirement in [docs/requirements.md](docs/requirements.md)

---

## Current focus

> **Next step:** Phase 2. Build the assets endpoints (2.1–2.3), starting with `GET /api/assets` and customer organization scoping.

| Phase | Status | Done / total |
| ----- | ------ | ------------ |
| 0. Project setup | ✅ Done | 12 / 12 |
| 1. Local environment & database | ✅ Done | 5 / 5 |
| 2. Backend: core API | ⏳ Next | 0 / 10 |
| 3. Backend: documents & verification | ⬜ To do | 1 / 9 |
| 4. Frontend | ⬜ To do | 2 / 9 |
| 5. Erasure log import & practical tests (opt) | ⬜ To do | 0 / 7 |
| 6. Testing & evaluation | 🟡 Started | 3 / 9 |
| 7. Thesis writing | ⬜ To do | 1 / 10 |
| 8. Finalisation | ⬜ To do | 0 / 6 |

---

## Phase 0 — Project setup ✅

- [x] 0.1 Read the brief ([Intro.md](Intro.md)) and agree the scope
- [x] 0.2 Choose the stack: Node.js + TypeScript, Fastify, PostgreSQL + Drizzle, React + Vite ([D-01](docs/DECISIONS.md))
- [x] 0.3 Set up the monorepo (npm workspaces: `backend`, `frontend`), git, `.editorconfig`, `.gitignore`
- [x] 0.4 Design the database schema: 7 tables ([schema.ts](backend/src/db/schema.ts)) — R-01, R-03, R-04
- [x] 0.5 Generate the first SQL migration ([0000_init.sql](backend/src/db/migrations/0000_init.sql))
- [x] 0.6 Login endpoint + JWT + role checks (admin / technician / customer) — R-08
- [x] 0.7 Hash-chained custody events library + tests ([hash.ts](backend/src/lib/hash.ts)) — R-02
- [x] 0.8 Erasure-certificate PDF with QR code + test ([pdf.ts](backend/src/modules/reports/pdf.ts)) — R-05
- [x] 0.9 Synthetic test-data generator ([seed.ts](backend/src/db/seed.ts))
- [x] 0.10 Define all API endpoints with permissions (they return 501 until built)
- [x] 0.11 Frontend skeleton: routing, login page, placeholder pages
- [x] 0.12 Docs: README, requirements table, tools list (+ PDF), abstract draft

## Phase 1 — Local environment & database ✅

- [x] 1.1 Database without installing anything: PGlite (PostgreSQL in WebAssembly) for development and tests; real PostgreSQL (Neon) later for production ([D-14](docs/DECISIONS.md))
- [x] 1.2 `.env` → `DATABASE_URL=./.data/pglite` (data in `backend/.data/pglite`, git-ignored)
- [x] 1.3 `npm run db:migrate` — creates the tables (own migration script, works for PGlite and PostgreSQL)
- [x] 1.4 `npm run db:seed` — 5 organizations, 8 users, 200 assets, 254 drives, 1,069 custody events, 243 erasure records
- [x] 1.5 Logged in through the frontend as admin, technician and customer (end-to-end smoke test)

## Phase 2 — Backend: core API

Assets
- [ ] 2.1 `GET /api/assets`: list with filters (status, category, date range) + pagination; customers see only their organization — R-08
- [ ] 2.2 `GET /api/assets/:id`: detail with storage devices, custody events and erasure records
- [ ] 2.3 `POST /api/assets`: register a received asset and its storage devices (staff only)
- [ ] 2.4 Update asset status when custody/erasure events happen

Chain of custody
- [ ] 2.5 `GET /api/assets/:id/custody-events`: ordered events + `chainValid` flag — R-02
- [ ] 2.6 `POST /api/assets/:id/custody-events`: append an event in a transaction, compute its hash — R-01, R-02

Erasure records
- [ ] 2.7 `POST /api/erasure-records`: record a manual erasure result per drive — R-03, R-04
- [ ] 2.8 Validate that the method fits the drive type (e.g. no "overwrite = purge" on SSDs) — R-04

Cross-cutting
- [ ] 2.9 Organizations & users admin endpoints (create customer org, invite user) — admin only
- [ ] 2.10 Consistent error format + request validation on all endpoints (zod)

## Phase 3 — Backend: documents & verification

- [x] 3.1 PDF layout for the erasure certificate
- [ ] 3.2 Document numbering (`EC-2026-000001`, `WR-2026-000001`) without gaps or duplicates
- [ ] 3.3 `POST /api/documents/erasure-certificates`: issue a certificate for a passed erasure record, store PDF + SHA-256 + verification code — R-05, R-06
- [ ] 3.4 WEEE/ESG report: decide on the metrics (weight per WEEE category, reuse vs recycling rate, devices erased, …) — R-07
- [ ] 3.5 WEEE/ESG report PDF layout + `POST /api/documents/weee-reports` for an organization and period — R-07
- [ ] 3.6 `GET /api/documents` + `GET /api/documents/:id/pdf` (scoped to the customer's organization) — R-08
- [ ] 3.7 `GET /api/verify/:code`: public, returns valid / revoked / unknown — R-06
- [ ] 3.8 `POST /api/verify/:code/file`: upload a PDF, compare its SHA-256 with the stored one — R-06
- [ ] 3.9 Revoke a document (admin) — shows as "revoked" on verification

## Phase 4 — Frontend

- [x] 4.1 App shell, routing, API client with JWT
- [x] 4.2 Login page
- [ ] 4.3 Assets list page: table, filters, pagination
- [ ] 4.4 Asset detail page: drives, erasure results, custody timeline with "chain intact" badge
- [ ] 4.5 Reports & certificates page: list, download PDF, request a WEEE/ESG report for a period
- [ ] 4.6 Public verify page (opened from the QR code), incl. PDF upload check
- [ ] 4.7 Staff screens: register asset, add custody event, record erasure (technician)
- [ ] 4.8 Show/hide features by role
- [ ] 4.9 Basic visual design, loading/error/empty states, responsive layout

## Phase 5 — Erasure log import & practical tests (optional)

- [ ] 5.1 Get test drives (at least one HDD, one SATA SSD, one NVMe SSD) and a Linux live USB
- [ ] 5.2 Write the test protocol (see [docs/TESTING.md](docs/TESTING.md#erasure-tests-optional))
- [ ] 5.3 Run nwipe on the HDD; save the log to `tools/erasure-import/samples/nwipe/`
- [ ] 5.4 Run `nvme sanitize` on the NVMe drive; save the output
- [ ] 5.5 Run ATA Secure Erase (hdparm) on the SATA SSD; save the output
- [ ] 5.6 Parsers for the nwipe / nvme-cli / hdparm logs + `POST /api/erasure-records/import`
- [ ] 5.7 Import the real results and issue certificates for them

## Phase 6 — Testing & evaluation

- [x] 6.1 Unit tests: hash chain, canonical JSON
- [x] 6.2 API tests without a database: health, 401 and 403 checks
- [x] 6.3 PDF generation test
- [~] 6.4 Integration tests against a real database (in-memory PGlite per test file) — login done; add one per endpoint, incl. organization scoping
- [ ] 6.5 Test that tampering with a custody event or a PDF is detected (end to end)
- [ ] 6.6 Frontend tests (tool to be chosen: React Testing Library or Playwright)
- [ ] 6.7 Usability test plan: tasks, participants, SUS questionnaire
- [ ] 6.8 Run usability tests (5+ users) and record results
- [ ] 6.9 Analyse results; list fixes; re-test if time allows

## Phase 7 — Thesis writing

- [x] 7.1 Abstract (first draft — update with results at the end)
- [ ] 7.2 Introduction: background, problem, objectives, research questions, scope
- [ ] 7.3 Theory: EU WEEE Directive and reporting obligations
- [ ] 7.4 Theory: ESG / CSRD reporting (ESRS E5)
- [ ] 7.5 Theory: data sanitization — NIST SP 800-88 (choose Rev. 1 or Rev. 2), IEEE 2883
- [ ] 7.6 Requirements chapter (finish [docs/requirements.md](docs/requirements.md))
- [ ] 7.7 Design chapter: architecture, data model, security, verification
- [ ] 7.8 Implementation chapter (use DEVLOG + DECISIONS as source)
- [ ] 7.9 Testing & evaluation chapter (results from phase 6 and 5)
- [ ] 7.10 Conclusion, limitations, future work; references

## Phase 8 — Finalisation

- [ ] 8.1 Screenshots of every page for the thesis
- [ ] 8.2 Demo script + demo data
- [ ] 8.3 Final README (installation, usage)
- [ ] 8.4 Production build check (backend `npm run build`, frontend `npm run build`)
- [ ] 8.5 Production database: create a Neon project, set `DATABASE_URL=postgres://…?sslmode=require`, run `npm run db:migrate` against it
- [ ] 8.6 Tag the final version in git

---

## Open questions

See [docs/DECISIONS.md → Open questions](docs/DECISIONS.md#open-questions).
