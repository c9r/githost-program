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

## Where it stands (keys-run, 2026-12-16, evening)

- **proposal/keys-run/2: passed by rev-auth.** Built on port-backup-auth's scheduled-backup branch;
  lands right after it. It has the token, rev-auth's condition, and the wiring into exportReader.
- **proposal/keys-run/4** (on /2): each export a backup token starts is written to its
  administrator's audit log, through that token. That's a repository's `POST …/export`, and the first
  page of `GET /api/admin/export/accounts`. With rev-auth.
- **proposal/keys-run/3** (on main): Settings › Tokens gets an "Instance backup" choice for site
  administrators; the list labels such a token and says what it can do. Astro check passes; nobody
  has looked at it in a browser yet.

## rev-auth's condition: the token reaches only the export, by construction

A fine-grained token with no repositories can still act for its person on routes that aren't about
a repository (messages, notifications, stars). For a site administrator's token kept on a cron box,
that matters. So:
- auth seals an instance_export token only for `aud ∩ {api, auth}`, and refuses (401) any front but
  api before charging anything. mcp, git, web and repo never take it. auth stays in the audience
  because api's charge of a cached seal presents it there.
- api's `exportTokenReader`, called where adminCaller and callerOf open a credential, returns 403 for
  a token with the scope on anything outside port-backup-auth's `EXPORT_READS`. On those routes it
  asks auth whether the maker is a site admin now, then serves the request exactly as it serves the
  scheduled backup: an ExportCaller acting `for` the maker with no seal, with account reads on
  S(api, instance-export).

## The record of each export

The audit log records changes of access. An export is a read, so it gets a new `what: "export"`,
written at the token's account: on that account, `after: {token, repository}` (repository is null
for the accounts), by the admin through the token, `admin: true`. That way whoever reads the log can
tell which token did it and revoke that one. It goes through auth's
`POST /tokens/:tokenId/exported`, which takes only S(api, instance-export) acting for the account,
and only for a live backup token. That's one more subrequest on the two routes that start an export
(their bounds go from CALLER_CALLS + 2 to + 3). Nothing shows the audit log on a page yet. For now,
Settings › Tokens shows "last used".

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

- Land /2 after port-backup-auth's branch, then /4 after rev-auth passes it, then /3.
- Look at /3's form in a browser (WebKit and Chrome, by keyboard too) and take pictures.
- docs/selfhost/backup.md: say to use an Instance backup token for `pnpm backup backup`, not a full one.
