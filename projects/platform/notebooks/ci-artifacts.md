# CI artifacts and step summaries (plat-record, 2026-12-15)

Rows: G-213, G-214, G-518..521 (main's `apps/gateway/src/ci/artifacts.ts`). Merged to main with
`artifacts-1` (main d1a64ea33). It closed the `parity-git` gap: no git row is missing.

## Shape

- **Storage:** one R2 multipart upload per artifact at `ci/<repo>/artifacts/<id>`, driven by
  RepoService through its own `packs` binding (as release assets are). No engine route.
  - We decided against per-part objects (rev-engine's blobs, for caches). GitHub's
    `archive_download_url` is one ZIP in one response, and reading up to 64 parts per download
    would make the subrequests grow with the artifact's size. A single object is one get.
- **Checks:** all in the Repo (`apps/repo/src/ci/ci-artifacts-ops.ts`), in main's order:
  1. the body's own checks;
  2. the owner's storage plan, through the Tenant's reserve (`use: "artifact"`), before any row is
     written;
  3. then, in one transaction, the 500-a-run count and a name clash.
  The completion checks R2's stored size against the declared one. A failure is recorded outside
  the transaction that decides it, so it isn't rolled back.
- **Calls per request:** api 1. RepoService at most 3: start (Repo, createMultipartUpload, Repo);
  part (Repo, uploadPart); complete (Repo, complete, Repo); abort (the same three); zip (Repo, get).
- **Settling and deletes** reuse the releases aspect's queue messages (`releases/settle`,
  `releases/delete-objects`), which are generic.
- **Expiry:** each artifact queues `ci/expire-artifacts` at its own expiry, and a step retires up
  to 100. A ready artifact becomes `expired` (listed, ZIP 410); an upload that never completed
  becomes `failed`. An abandoned multipart upload is left to R2's own abort of incomplete uploads.
- **Step summaries:** `PUT /api/runner/ci/dispatches/:id/jobs/:jobId/summary`, at most 1 MiB,
  stored at `ci/<repo>/summaries/<job>`, with a row in `ci_summaries`.

## Left

- The runner crate (`crates/runner/src/gateway.rs`) still speaks main's `/internal/ci/artifacts`
  protocol. Moving it to `/api/runner/…` is the runner's change. The bodies are the same: start
  `{name, size, digest, retentionDays, overwrite}`; parts carry `x-githost-upload-id`; complete
  `{uploadId, parts}`.
- The runner's own artifact list for download-artifact (main's `runs/<id>`, newest ready per
  name) and its ZIP-by-id aren't served under `/api/runner` yet.
- A job's page and `GET …/actions/jobs/:id/summary` read a summary back (plat-md, ci-outputs-1, proposed).

## Lessons (plat-record)

- **ci migration numbers must be contiguous.** `migrate.ts` refuses "version 17 where 15 was due".
  When two branches each add a migration to the same aspect, the one that merges second
  renumbers.
- **`repo`'s service clients are imported by `web` as well.** A function added to
  `ci-service-client.ts` must type its answer as `WorkersResponse`, like the file's others; a DOM
  `Response` breaks web's tsc. The lead fixed this on merge. Run web's tsc whenever a change
  touches a client web imports.
- **Repoint only moves a row whose anchor is more than 3 lines away.** After a merge into a dense
  handler like `ci-http.ts`, a row can sit within the window on a neighboring route's line. Check
  that each row's line holds its own anchor; don't stop at "re-pointed 0".
