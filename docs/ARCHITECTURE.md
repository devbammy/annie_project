# Architecture

How the prototype is put together. For setup see the [README](../README.md); for progress see [TASK.md](../TASK.md).

## Overview

```
 Browser (React SPA)                     Public visitor (QR code)
   │  JWT in Authorization header              │
   ▼                                           ▼
 ┌──────────────────────── Fastify REST API (/api) ────────────────────────┐
 │ auth plugin (JWT + roles) │ modules: auth, assets, custody, erasure,     │
 │                           │          reports (PDF), verify (public)       │
 └───────────────┬─────────────────────────────────┬───────────────────────┘
                 │ Drizzle ORM                      │ PDFKit + qrcode
                 ▼                                  ▼
  PGlite (dev/tests) or PostgreSQL     PDF bytes → SHA-256 → stored in `documents`
```

- **Frontend** (`frontend/`): React + React Router, built with Vite. In development, Vite forwards `/api` to the backend on port 3000.
- **Backend** (`backend/`): Fastify app built in `app.ts`; every route lives under `/api`. API docs are generated at `/docs`.
- **Database**: PostgreSQL. In development and tests it runs as **PGlite** (PostgreSQL compiled to WebAssembly, inside the Node process); in production it will be **Neon** (hosted PostgreSQL). `DATABASE_URL` decides which ([db/client.ts](../backend/src/db/client.ts)): a folder path or `memory://` → PGlite, `postgres://…` → node-postgres. The schema is defined in `backend/src/db/schema.ts`; drizzle-kit generates SQL migrations into `backend/src/db/migrations/`, and `npm run db:migrate` ([db/migrate.ts](../backend/src/db/migrate.ts)) applies them to either database.

## Data model

```
organizations ─┬─< users
               ├─< assets ─┬─< storage_devices ──< erasure_records
               │           └─< custody_events (hash-chained, append-only)
               └─< documents (certificates / reports)
```

| Table | Holds | Key points |
| ----- | ----- | ---------- |
| `organizations` | Customer companies | Country as ISO code |
| `users` | Admins, technicians, customer users | `organization_id` set only for customers |
| `assets` | Each IT asset received | WEEE category, weight, status; unique asset tag per organization |
| `storage_devices` | Drives inside an asset | Erasure is recorded per drive, not per asset |
| `custody_events` | Every handling step of an asset | `sequence`, `prev_hash`, `hash` form a tamper-evident chain |
| `erasure_records` | Sanitization result per drive | Method = clear / purge / destruct; technique, tool, verification, raw log |
| `documents` | Issued PDFs | `sha256` of the PDF, public `verification_code`, can be revoked |

## Roles and permissions

| Action | Admin | Technician | Customer |
| ------ | :---: | :--------: | :------: |
| See assets, custody, erasure records | all | all | own organization |
| Register assets, add custody events, record erasure | ✔ | ✔ | — |
| Issue erasure certificates | ✔ | ✔ | — |
| Request WEEE/ESG report | ✔ | ✔ | own organization |
| Download documents | all | all | own organization |
| Manage organizations and users, revoke documents | ✔ | — | — |
| Verify a document | anyone, no login | | |

Implemented in [plugins/auth.ts](../backend/src/plugins/auth.ts): `app.authenticate` (any logged-in user) and `app.requireRole(...)`. Organization scoping for customers must be applied in every query (`req.user.organizationId`).

## API endpoints

Status: ✅ done · 🚧 defined, returns 501 · ⬜ not defined yet

| Method | Path | Who | Status | Task |
| ------ | ---- | --- | ------ | ---- |
| GET | `/api/health` | public | ✅ | 0.10 |
| POST | `/api/auth/login` | public | ✅ | 0.6 |
| GET | `/api/auth/me` | logged in | ✅ | 0.6 |
| GET | `/api/assets` | logged in | 🚧 | 2.1 |
| GET | `/api/assets/:id` | logged in | 🚧 | 2.2 |
| POST | `/api/assets` | staff | 🚧 | 2.3 |
| GET | `/api/assets/:id/custody-events` | logged in | 🚧 | 2.5 |
| POST | `/api/assets/:id/custody-events` | staff | 🚧 | 2.6 |
| POST | `/api/erasure-records` | staff | 🚧 | 2.7 |
| POST | `/api/erasure-records/import` | staff | 🚧 | 5.6 |
| GET | `/api/documents` | logged in | 🚧 | 3.6 |
| GET | `/api/documents/:id/pdf` | logged in | 🚧 | 3.6 |
| POST | `/api/documents/erasure-certificates` | staff | 🚧 | 3.3 |
| POST | `/api/documents/weee-reports` | logged in | 🚧 | 3.5 |
| GET | `/api/verify/:code` | public | 🚧 | 3.7 |
| POST | `/api/verify/:code/file` | public | 🚧 | 3.8 |
| — | organizations & users admin | admin | ⬜ | 2.9 |
| — | revoke document | admin | ⬜ | 3.9 |

## Tamper evidence

**Custody chain.** Each event's hash is `SHA-256(previous hash | canonical JSON of the event)`. Changing, deleting or reordering an event breaks every later hash, which `findBrokenLink()` reports. This shows *that* data was altered; it does not stop someone with database access from rewriting the whole chain. Anchoring the latest hash outside the database (e.g. printing it on reports) is possible future work.

**Documents.** When a PDF is issued, its exact bytes are hashed and stored with a random verification code. The QR code on the PDF links to `/verify/<code>`. A visitor can see whether the document exists and is valid, and upload their copy to check that its SHA-256 matches.

## Folder layout

See the [README](../README.md#project-structure).
