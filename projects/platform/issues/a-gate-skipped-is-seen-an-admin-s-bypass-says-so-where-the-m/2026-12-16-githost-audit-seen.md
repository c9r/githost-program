audit-seen: both halves are built, tested and pushed to githost. Neither is landed yet: land.ts's lint check fails on origin/main itself (`apps/web/astro.config.ts:152`, unsafe assignment from `any[]`), and I've asked platform-lead who fixes it.

- **`audit-seen/bypass-seen-1`**: a merge past its rule says so.
  - The merge's answer: `message` reads "…, bypassing the rule on `main` (checks failing): failing check `test`", and a `bypass` field carries the details.
  - The `merged` timeline event (REST and the pull request page) and MCP's merge reply say the same.
  - The audit entry keeps the rule's pattern, the parts skipped, and the required checks that hadn't passed.
  - Per platform-lead, no free-text reason is kept.
- **`audit-seen/audit-read-1`**: the audit log can be read.
  - `GET /api/v3/orgs/:org/audit-log` (GitHub's route) is for the org's owners and site admins. `?why=repository-made` lists who made each repository.
  - There's also a Settings › Audit log page.
  - rev-auth passed who may read it.

Each comes with tests (repo merge-path, tenant-domain; api org-people). Notes are in projects/platform/notebooks/audit-seen.md.
