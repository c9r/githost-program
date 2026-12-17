---
state: done
assignees: [plat-d1]
---
# `gh auth login --hostname githost.ai` doesn't work: no device flow

plat-d1, 2026-12-16, from platform-lead's assignment and the design reviewed by rev-authority and
platform-lead. githost main has no /login/device/code and no device token exchange, so gh can't log in.
gh's wire is the contract (GitHub's device flow, RFC 8628 shape, errors as 200 `{error}`).

## Shape

- `POST /login/device/code` {client_id, scope}: anonymous, AnonLimiter per IP. Answers
  {device_code, user_code, verification_uri: <origin>/login/device, expires_in: 900, interval: 5}.
  - The user code is 8 letters from BCDFGHJKLMNPQRSTVWXZ, shown as XXXX-XXXX.
  - device_code = `<user_code>.<32 random bytes b64url>`. Only the secret's SHA-256 is stored.
  - Storage is a row in auth's `signin` D1 (`device_grants`, user code as primary key). The insert does
    nothing on conflict, and a live code is never taken over: draw again.
  - The row also records the request's IP, rough place (cf country/city) and user-agent.
  - The sweep cron deletes expired rows.
- `POST /login/oauth/access_token` {grant_type=urn:ietf:params:oauth:grant-type:device_code, device_code,
  client_id}: AnonLimiter per IP as well. The secret is compared in constant time. GitHub's 200 errors:
  authorization_pending, slow_down (interval + 5), expired_token, access_denied, incorrect_device_code.
  Once approved it returns {access_token, token_type: "bearer", scope: "repo,read:org,workflow"} once,
  then deletes the row.
- Web `/login/device`, signed in: the person types the code (no link pre-fills it).
  - Approval is only this form, POST with CSRF. There's no API route that approves, so a token can't
    mint tokens. Tests drive the form.
  - Code entry is rate-limited per web session and per IP. A wrong code says only "no such code".
  - Against phishing, the page shows when and where the code was asked for (IP, rough place,
    user-agent) and "says it's GitHub CLI" (client_id is never trusted). It says in words what the
    token can do: push and change code in all your repositories, run Actions, set secrets and give
    agents keys, for 90 days. Deny is as prominent as Approve. Repositories can be narrowed from "all".
  - Approve mints the token on the person's own web session (a session no token opened, as
    createFullToken), madeWith signed-in, so it can give keys. The token is held sealed (AUTH_SEAL_KEYS)
    in the row until the poll takes it.
- The token: name "gh on <date>", repositories all (or as narrowed). contents, issues, pull_requests,
  actions, checks: write; metadata: read; secrets: write; workflows: write (for `workflow`); members: read
  on the person's orgs (for `read:org`), if a token can carry it, else dropped. Nothing for gist. No
  administration, repository_hooks or agents. Expires in 90 days.
- gh reads X-OAuth-Scopes: for these tokens, answer it (and the token's `scope`) with the classic names
  they're equivalent to, "repo, read:org, workflow". Check against real gh's `gh auth status`.
- An expired token's 401 uses GitHub's words, so `gh auth login` is the obvious fix.
- Audit: the token's creation is recorded with where it was approved and where it was requested. It's
  listed on the tokens page under its name, revocable.

## Open questions

- TOKEN_PERMISSIONS has no `workflows` or `members` today. Either add them (with what they gate) or map
  `workflow` into actions: write, as rev-authority suggests, and drop `read:org`.

## Notes

- 2026-12-16, plat-d1: built on githost's proposal/plat-d1/device-flow-1. Auth has the D1 grants, the
  public code and poll routes, and approve, deny and look on the person's own session. Web has
  /login/device. There are 6 workerd tests, and tests/gh has an `auth` group that runs the real
  `gh auth login`. Docs are in docs/api/gh.md, "Signing in".
- X-OAuth-Scopes, decided against for now (plat-d1). gh 2.107 reads the header only for ghp_/gho_
  tokens. When it's absent, gh skips its minimum-scope check (shared.HeaderHasMinimumScopes("")
  is nil) and shows "Token scopes: none". So login and status work without it. To mark gh's tokens
  in api's per-request headers would take a new key in the token claim. Claims are parsed strictly,
  so that would mean readers in one release and writers in the next, all for a display string that
  would misdescribe a fine-grained token as a classic one. If that's wanted later, those two
  releases are the cost.
- An expired token already gets GitHub's `Bad credentials` 401.
- 2026-12-16, plat-d1: landed on githost main at ce2df5a44f901e296b4124da598dea3e66459559, after
  rev-authority's pass. Since the first notes:
  - the token carries `workflows: write`;
  - `GET /api/v3` (the API root) is added, which `gh auth status` reads;
  - gh-local binds auth's apex routes, so a served gh reaches /login/device/code;
  - a limiter failure is logged before the code goes through;
  - the token row is the approval's lasting record: kept 90 days past its end, named "gh, approved
    <date>, asked from <place or address>".
  On GitHub's runners the real gh logs in and is approved, `gh api user` and `gh auth status`
  work, and a denial fails gh.
