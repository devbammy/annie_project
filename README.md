# ITAD Reporting & Erasure-Certificate Prototype

Thesis prototype: *Design and Implementation of a Web-Based Reporting and
Erasure-Certificate Prototype for IT Asset Disposition Services* (see [Intro.md](Intro.md)).

## Stack

| Layer     | Technology                                                       |
| --------- | ---------------------------------------------------------------- |
| Database  | PostgreSQL 17, schema + migrations with Drizzle ORM              |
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
│   │   │   ├── client.ts        # PostgreSQL connection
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
├── docs/
│   ├── requirements.md          # requirements traced to WEEE / ESG / NIST / IEEE
│   └── thesis/                  # theory-part notes
├── tools/erasure-import/        # logs from practical erasure tests on test drives
└── docker-compose.yml           # local PostgreSQL
```

## Data model

```
organizations ─┬─< users
               ├─< assets ─┬─< storage_devices ──< erasure_records
               │           └─< custody_events (hash-chained, append-only)
               └─< documents (certificates / reports: PDF, sha256, verification_code)
```

## Getting started

Requires Node.js 22+ and PostgreSQL (via Docker Desktop, or a local install).

```powershell
npm install
copy .env.example .env      # then adjust if needed
docker compose up -d        # or use your own PostgreSQL and set DATABASE_URL
npm run db:migrate          # create tables
npm run db:seed             # fill with synthetic data
npm run dev:backend         # http://localhost:3000  (API docs: /docs)
npm run dev:frontend        # http://localhost:5173
```

Demo users created by the seed: `admin@itad.test`, `tech1@itad.test`,
`customer1@itad.test`, … with the password set in `SEED_PASSWORD`.

After changing `backend/src/db/schema.ts`, run `npm run db:generate` to create a new migration.

## Status

| Done                                              | To do                                              |
| ------------------------------------------------- | -------------------------------------------------- |
| Database schema + first migration                 | Asset, custody, erasure and document endpoints (currently return 501) |
| Login, JWT, role checks                           | WEEE/ESG report PDF                                |
| Hash-chained custody events (with tests)          | nwipe / nvme-cli log importers                     |
| Erasure-certificate PDF with QR code (with test)  | Front-end pages beyond login                       |
| Synthetic data generator                          | Integration tests against a real database, usability tests |
