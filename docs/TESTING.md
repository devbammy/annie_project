# Testing plan

How the prototype is tested, and the status of each test. Task IDs refer to [TASK.md](../TASK.md) (phase 6 and 5).

## How to run

```powershell
npm test                      # all backend tests (Vitest; each file gets a fresh in-memory PGlite database)
npm run typecheck -w backend  # TypeScript check
npm run build -w frontend     # frontend type check + build
npm run lint -w frontend      # frontend lint
```

## Test levels

| Level | What | Tool | Status |
| ----- | ---- | ---- | ------ |
| Unit | Hash chain, canonical JSON, PDF generation, later: report calculations, log parsers | Vitest | 🟡 partly done |
| API (no database) | Routing, 401/403 rules | Vitest + `app.inject` | 🟡 partly done |
| Integration | Every endpoint against a real database | Vitest + in-memory PGlite (`DATABASE_URL=memory://`, set in `vitest.config.ts`) | 🟡 started (login) |
| Frontend | Pages and user flows | React Testing Library or Playwright (to choose) | ⬜ to do |
| Usability | Real users completing tasks | Task script + SUS questionnaire | ⬜ to do |
| Erasure (opt) | Real drives wiped with open-source tools | nwipe, nvme-cli, hdparm | ⬜ to do |

## Test cases

✅ passing · ⬜ not written yet

| ID | Test | Requirement | File | Status |
| -- | ---- | ----------- | ---- | ------ |
| T-01 | Canonical JSON is independent of key order | R-02 | `test/hash.test.ts` | ✅ |
| T-02 | Untouched custody chain is valid | R-02 | `test/hash.test.ts` | ✅ |
| T-03 | Modified custody event is detected | R-02 | `test/hash.test.ts` | ✅ |
| T-04 | Deleted custody event is detected | R-02 | `test/hash.test.ts` | ✅ |
| T-05 | Health endpoint responds | — | `test/app.test.ts` | ✅ |
| T-06 | Unauthenticated request to assets → 401 | R-08 | `test/app.test.ts` | ✅ |
| T-07 | Customer cannot register assets → 403 | R-08 | `test/app.test.ts` | ✅ |
| T-08 | Erasure certificate PDF is generated | R-05 | `test/pdf.test.ts` | ✅ |
| T-09 | Login: right password → token; wrong password, unknown email, malformed body → rejected; email case-insensitive | R-08 | `test/auth.integration.test.ts` | ✅ |
| T-09b | `/auth/me` returns role and organization from the token | R-08 | `test/auth.integration.test.ts` | ✅ |
| T-10 | Customer sees only own organization's assets and documents | R-08 | | ⬜ |
| T-11 | Appending custody events via API keeps the chain valid | R-01, R-02 | | ⬜ |
| T-12 | Certificate can only be issued for a *passed* erasure | R-05 | | ⬜ |
| T-13 | Verify endpoint: valid / revoked / unknown code | R-06 | | ⬜ |
| T-14 | Uploaded PDF with one changed byte fails verification | R-06 | | ⬜ |
| T-15 | WEEE report totals match the seeded data | R-07 | | ⬜ |
| T-16 | Erasure log parsers read the sample logs correctly | R-03 | | ⬜ |

## Usability testing

- **Participants:** 5 or more; mix of "customer" users and "technician" users if possible.
- **Tasks (draft):**
  1. Log in and find a specific asset by its asset tag.
  2. Check whether all drives of that asset were erased, and with which method.
  3. Download the erasure certificate for one drive.
  4. Verify a certificate by scanning its QR code / opening the verify link.
  5. Create a WEEE/ESG summary report for last quarter and download it.
  6. (Technician) Register a new asset and record an erasure result.
- **Measures:** task success, time per task, errors, System Usability Scale (SUS) score, short interview.
- **Record results in:** `docs/usability/` (one file per session, anonymised).

## Erasure tests (optional)

For each drive, record in `tools/erasure-import/samples/<tool>/`:

| Field | Example |
| ----- | ------- |
| Drive type, model, serial | NVMe SSD, Samsung 970 EVO, S4EVNX0… |
| Tool and version | nvme-cli 2.x |
| Exact command | `nvme sanitize /dev/nvme0 -a 2` |
| NIST/IEEE level | Purge |
| Start / end time | |
| Verification | How it was checked (e.g. read-back of sampled sectors) and result |
| Raw output | Saved log file |

Only use drives that hold no real data.
