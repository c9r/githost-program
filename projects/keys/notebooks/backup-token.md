# A backup job's token: `instance_export: read` (program#375)

*keys-run, 2026-12-16.*

## Why

A whole backup needed a site administrator's full-access token: no expiry, and all of an
administrator's power. A self-hoster's off-site cron job, and this program's own off-Cloudflare
copy later, need something that can only read a backup and ends if forgotten. githost.ai's own
scheduled backup doesn't need a token at all: port-backup-auth's engine egress seals its requests
(`{iss: "engine", purpose: "instance-export", run}`), and api's `exportReader` maps that seal onto the
same authority. So there's no "instance mints a token" path; keys-lead agreed (2026-12-16).

## Checked first: is there one admin check?

No (main at cc8f729d). Export authority was decided in three places: admin-ops `siteAdmin` /
`adminCaller` (refuses any `principal.token !== null`), org-people-ops `isSiteAdmin` (same refusal),
and export-ops `claimFor`. port-backup-auth's `exportReader(call)` in
apps/api/src/admin/instance-export.ts becomes the one place; this token is taken there and nowhere else.

## The shape (proposal/keys-run/1, with rev-auth)

- **lib:** `INSTANCE_PERMISSIONS = ["instance_export"]`, in `TOKEN_SCOPES` (a seal may carry it, and
  the gateway's copy opens it) but not `GRANT_PERMISSIONS`: no agent grant can name it.
- **auth (createToken, rotateToken):** only for a `User` who is a site administrator now, made by
  themselves signed in (madeBy = the account, madeWith `signed-in`); `{instance_export: "read"}`
  alone; `repositories: []`, refs/paths/agentsOrg null; it always ends (default 90 days, at most a
  year; "never" is 422). 403 for who may not, 422 for a shape that isn't it.
- **api:** `exportTokenHolder(principal)` (apps/api/src/admin/export-token.ts) names the
  administrator, or undefined. It insists on `madeSignedIn` and an end too, so a seal that somehow
  lacked them isn't read as one. exportReader then asks auth's checkSiteAdmin for that person on
  every use and acts `for` them, so demoting the administrator ends the token's power at once.
- `repositories: []` means the token reaches no repository through any other route, not even
  metadata. rev-auth asked to confirm that across api/repo/mcp.

## Assumptions not checked

- That every route treating a fine-grained token reads `repos: []` as "none" (repo's reach-grant and
  auth do; not read exhaustively).
- That lastUsedAt, which verify touches, is enough for "last use" on Settings › Tokens.

## Still to do

1. Wire `exportTokenHolder` into `exportReader` once port-backup-auth's reviewed api side is pushed
   (it may do it itself and say so); test that a token reads the export routes and nothing else, and
   that a demoted admin's token is refused.
2. Settings › Tokens: a form for site administrators to make one (no form exists; auth's route takes it).
3. Each export a token reads recorded against the token id in the admin record.
