# CLAUDE.md

Thesis prototype: web-based reporting and erasure-certificate system for IT Asset Disposition (see README.md and Intro.md).

## Keep the tracking docs current

After any work that changes the project, before ending the session:

1. **TASK.md**: tick finished tasks (`[x]`), mark started ones `[~]`, add new tasks under the right phase, and update the "Current focus" line and the phase table counts.
2. **docs/DEVLOG.md**: add or extend today's entry at the top (Done / Decisions / Problems / Next).
3. **docs/DECISIONS.md**: add a new D-xx row for every design or technology decision; move answered open questions into the table.
4. **docs/ARCHITECTURE.md**: update the API endpoint status table and the data model when they change.
5. **docs/TESTING.md**: add each new test case with its requirement ID, and update its status.

## Commands

- `npm test` — backend tests (Vitest); `npm run typecheck -w backend`
- `npm run build -w frontend`, `npm run lint -w frontend`
- `npm run db:generate` after changing `backend/src/db/schema.ts`; `npm run db:migrate`; `npm run db:seed`
- Database: `DATABASE_URL` folder/`memory://` → PGlite, `postgres://…` → PostgreSQL (Neon in production). A PGlite folder allows one process at a time: stop the dev server before `db:migrate` / `db:seed` / `db:studio`. Tests use in-memory PGlite automatically.

## Conventions

- Customer users must only ever see data of their own organization (`req.user.organizationId`) — check this on every new query.
- Custody events are append-only; never update or delete them.
- Do not put real credentials in docs or chat; demo passwords live in `.env` (`SEED_PASSWORD`).
