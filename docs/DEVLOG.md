# Development log

A dated record of every work session: what was done, what was decided and what comes next.
Newest entry at the top. This is also the raw material for the thesis implementation chapter.

---

## 2026-12-22 — Progress tracking docs

**Done**
- Added [TASK.md](../TASK.md): all tasks in 9 phases with status.
- Added [ARCHITECTURE.md](ARCHITECTURE.md), [DECISIONS.md](DECISIONS.md), [TESTING.md](TESTING.md) and this log.
- Added `CLAUDE.md` with the rules for keeping these docs up to date.

**Next**
- Phase 1: install PostgreSQL, run the migration and the seed, test a login.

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
