# Requirements

Requirements for the prototype, each traced to the source that motivates it.
Fill in from the theory chapters; the IDs are referenced in tests and the thesis.
Cite the exact NIST SP 800-88 revision used (Rev. 1, 2014, or the newer Rev. 2) and its section numbers.

| ID     | Requirement                                                                  | Source                          | Implemented in                        |
| ------ | ---------------------------------------------------------------------------- | ------------------------------- | ------------------------------------- |
| R-01   | Each asset is tracked from collection to final outcome                       | WEEE Directive 2012/19/EU       | `assets`, `custody_events`            |
| R-02   | Chain-of-custody records cannot be altered without detection                 | Traceability / audit practice   | `lib/hash.ts` (hash chain)            |
| R-03   | Each data-bearing device has a recorded sanitization method and result       | NIST SP 800-88                  | `erasure_records`                     |
| R-04   | Sanitization method is classified as Clear / Purge / Destruct                | NIST SP 800-88, IEEE 2883-2022  | `sanitization_method` enum            |
| R-05   | A certificate of sanitization can be issued per device                       | NIST SP 800-88 (sample cert.)   | `modules/reports/pdf.ts`              |
| R-06   | Third parties can verify a certificate is genuine and unchanged              | —                               | `documents.sha256`, `/api/verify`     |
| R-07   | Customer receives a summary of collected weight per WEEE category            | WEEE Annex III, ESG reporting   | `POST /api/documents/weee-reports`    |
| R-08   | Customers only see data of their own organization                            | GDPR / confidentiality          | `plugins/auth.ts` + query scoping     |
| R-09   | ...                                                                          |                                 |                                       |
