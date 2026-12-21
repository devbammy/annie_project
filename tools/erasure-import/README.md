# Practical erasure tests (optional)

Run open-source sanitization tools on **test drives only**, save their output
here, and import it through `POST /api/erasure-records/import`.

```
samples/
  nwipe/      # nwipe --logfile=... output (HDD overwrite + verification)
  nvme-cli/   # `nvme sanitize` / `nvme sanitize-log` output (NVMe purge)
  hdparm/     # ATA Secure Erase output (SATA SSD/HDD)
```

Record for each test: drive model and serial, tool and version, command used,
start/end time and the verification result. These become `erasure_records`
rows and the basis for the thesis's comparison of methods.
