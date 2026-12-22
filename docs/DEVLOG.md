# Development log

A dated record of every work session: what was done, what was decided and what comes next.
Newest entry at the top. This is also the raw material for the thesis implementation chapter.

---

## 2026-12-22 — Tracking docs, Node.js confirmed, PGlite database (Phase 1 done)

**Done**
- Added [TASK.md](../TASK.md): all tasks in 9 phases with status.
- Added [ARCHITECTURE.md](ARCHITECTURE.md), [DECISIONS.md](DECISIONS.md), [TESTING.md](TESTING.md) and this log.
- Added `CLAUDE.md` with the rules for keeping these docs up to date.
- Set up PGlite: `db/client.ts` picks PGlite or PostgreSQL from `DATABASE_URL`; new `db/migrate.ts`; seed closes the right connection.
- Ran the migration and the seed into `backend/.data/pglite` (200 assets, 254 drives, 1,069 custody events, 243 erasure records).
- Logged in through the frontend as admin, technician and customer — Phase 1 complete.
- Added `vitest.config.ts` (tests use in-memory PGlite) and the first integration test file (login, `/auth/me`): 14 tests passing.

**Decisions**
- Aniebiet confirmed Node.js for the backend (D-13; closes open question Q-1).
- PGlite for development and tests, Neon for production (D-14); migrations via own script (D-15).

**Problems / notes**
- PGlite does not create missing parent folders; `client.ts` now creates them.
- A PGlite folder can be opened by only one process: stop the dev server before running `db:migrate`, `db:seed` or `db:studio`.
- `npm audit` reports a moderate esbuild advisory inside drizzle-kit (dev tool only, affects esbuild's own dev server, which we don't use). Left as is.

**Next**
- Phase 2: assets endpoints with customer organization scoping, each with integration tests.

---

## 2026-12-21 — Project setup

**Done**
- Read the brief ([Intro.md](../Intro.md)) and summarised the scope.
- Chose the stack: Node.js + TypeScript, Fastify, PostgreSQL + Drizzle, React + Vite (see D-01 to D-11).
- Created the monorepo with `backend/` and `frontend/`; initialised git.
- Designed the database schema (7 tables) and generated the first migration.
- Built login with JWT and role checks; defined every API endpoint (501 until built).
- Built the hash-chain library for custody events and the erasure-certificate PDF with QR code.
- Wrote the synthetic test-data generator.
- Frontend: routing, login page, placeholder pages.
- Tests: 8 passing (hash chain, auth rules, PDF). Frontend builds and lints cleanly.
- Docs: README, requirements table, tools list ([PDF](tools-and-technologies.pdf)), abstract draft.

**Problems / notes**
- Python, Docker and PostgreSQL are not installed on the dev machine, so nothing database-related has run yet.
- npm 11 blocks package install scripts by default; esbuild still works because its binary comes from an optional dependency.

**Next**
- Set up PostgreSQL (phase 1).

---

<!-- Template for a new entry:

## YYYY-MM-DD — Short title

**Done**
-

**Decisions** (also add to DECISIONS.md)
-

**Problems / notes**
-

**Next**
-
-->
