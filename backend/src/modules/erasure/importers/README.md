# Erasure log importers (optional part of the thesis)

One parser per tool. Each turns the tool's raw output into the fields of an
`erasure_records` row (see `src/db/schema.ts`) and keeps the raw text in `raw_log`
as evidence.

| File (to add)  | Tool       | Typical NIST 800-88 mapping                                  |
| -------------- | ---------- | ------------------------------------------------------------ |
| `nwipe.ts`     | nwipe      | HDD overwrite → **clear**; with verification pass            |
| `nvme-cli.ts`  | nvme-cli   | `nvme sanitize` (block/crypto erase) → **purge**             |
| `hdparm.ts`    | hdparm     | ATA Secure Erase (Enhanced) → **purge** on SATA SSD/HDD      |

Sample logs from the practical tests go in `tools/erasure-import/samples/`
so the parsers can be unit-tested against real output.
