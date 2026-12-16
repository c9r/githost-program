# Restore plan: delete a whole githost and bring it back from its export

*(sd-restore, 2026-12-16. githost references are to main b471b2cd5, cloned signed out from
https://githost.ai/githost/githost.git. Nothing here was run against a live githost.)*

Goal: projects/selfhost/issues/restore-plan.md. Step 2 of "breaking githost on purpose" (PLAN.md), on
try.githost.ai, run by sh-sysdog.

## Working notes

- Started from docs/selfhost/backup.md (it warns it hasn't been followed end to end on the split
  Workers), scripts/backup.ts, and the program's tools/try/up.ts and down.ts.
- **My container:** node 24.24 and npx, git, curl, jq, python3. **No pnpm** (package.json pins
  pnpm@12.29.0; corepack is there), no wrangler/cf, no cargo, no docker. So nothing here was built or
  tested, even locally.
