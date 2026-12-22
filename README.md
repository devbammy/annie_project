# ITAD Reporting & Erasure-Certificate Prototype

Thesis prototype: *Design and Implementation of a Web-Based Reporting and
Erasure-Certificate Prototype for IT Asset Disposition Services* (see [Intro.md](Intro.md)).

## Stack

| Layer     | Technology                                                       |
| --------- | ---------------------------------------------------------------- |
| Database  | PostgreSQL: PGlite (in-process) for dev/tests, Neon in production; Drizzle ORM |
| Back end  | Node.js + TypeScript, Fastify REST API, JWT auth with roles      |
| Front end | React + TypeScript (Vite), React Router                          |
| PDFs      | PDFKit + `qrcode`; SHA-256 of each issued PDF stored for checks  |
| Tests     | Vitest (unit + API tests using `app.inject`)                     |

## Project structure

```
annie_project/
├── backend/
│   ├── src/
│   │   ├── server.ts            # entry point
│   │   ├── app.ts               # builds the Fastify app, registers plugins + routes under /api
│   │   ├── config.ts            # environment variables (validated with zod)
│   │   ├── db/
│   │   │   ├── schema.ts        # ← all tables and enums (the data model)
│   │   │   ├── client.ts        # DB connection: PGlite or PostgreSQL, chosen by DATABASE_URL
│   │   │   ├── migrate.ts       # applies the SQL migrations (npm run db:migrate)
│   │   │   ├── seed.ts          # synthetic test-data generator
│   │   │   └── migrations/      # generated SQL migrations
│   │   ├── plugins/auth.ts      # JWT login + role-based access (admin / technician / customer)
│   │   ├── lib/hash.ts          # SHA-256, hash-chained custody events, verification codes
│   │   └── modules/             # one folder per feature
│   │       ├── auth/            # POST /auth/login, GET /auth/me
│   │       ├── assets/          # assets and their storage devices
│   │       ├── custody/         # chain-of-custody events
│   │       ├── erasure/         # erasure records + importers for nwipe / nvme-cli logs
│   │       ├── reports/         # erasure certificates and WEEE/ESG reports (pdf.ts)
│   │       └── verify/          # public verification of a PDF by code / hash
│   └── test/
├── frontend/
│   └── src/
│       ├── api/client.ts        # fetch wrapper with JWT
│       ├── auth/                # login state
│       ├── components/Layout.tsx
│       └── pages/               # Login, Assets, AssetDetail, Documents, Verify (public)
├── TASK.md                      # ← progress tracker: what is built / left
├── docs/
│   ├── DEVLOG.md                # dated log of each work session
│   ├── ARCHITECTURE.md          # components, data model, roles, API status
│   ├── DECISIONS.md             # design decisions + open questions
│   ├── TESTING.md               # test plan and test-case status
│   ├── requirements.md          # requirements traced to WEEE / ESG / NIST / IEEE
│   └── thesis/                  # theory-part notes
├── tools/erasure-import/        # logs from practical erasure tests on test drives
└── docker-compose.yml           # optional: local PostgreSQL server instead of PGlite
```

## Data model

```
organizations ─┬─< users
               ├─< assets ─┬─< storage_devices ──< erasure_records
               │           └─< custody_events (hash-chained, append-only)
               └─< documents (certificates / reports: PDF, sha256, verification_code)
```

## Getting started

Requires only Node.js 22+. The database runs inside Node with PGlite, stored in `backend/.data/pglite`.

```powershell
npm install
copy .env.example .env      # then adjust if needed
npm run db:migrate          # create tables
npm run db:seed             # fill with synthetic data
npm run dev:backend         # http://localhost:3000  (API docs: /docs)
npm run dev:frontend        # http://localhost:5173
```

Demo users created by the seed: `admin@itad.test`, `tech1@itad.test`,
`customer1@itad.test`, … with the password set in `SEED_PASSWORD`.

After changing `backend/src/db/schema.ts`, run `npm run db:generate` to create a new migration.

## Status and documentation

Progress is tracked in **[TASK.md](TASK.md)**. Other project docs:

| Document | Contents |
| -------- | -------- |
| [TASK.md](TASK.md) | All tasks by phase: done, in progress, to do; current focus |
| [docs/DEVLOG.md](docs/DEVLOG.md) | Dated log of each work session |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Components, data model, roles, API endpoints and their status |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Design decisions with reasons; open questions |
| [docs/TESTING.md](docs/TESTING.md) | Test plan, test cases and status, usability and erasure test plans |
| [docs/requirements.md](docs/requirements.md) | Requirements traced to WEEE / ESG / NIST / IEEE |
| [docs/tools-and-technologies.pdf](docs/tools-and-technologies.pdf) | Tools and technologies list |
