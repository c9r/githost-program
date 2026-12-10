# Accounts, can() and tokens: notebook

## plat-accounts, 2026-12-09

**Order changed on platform-lead's request:** authorize() + can() land first, as an adapter over
today's Registry grants (reader → read, writer → write), so collab/code/ci can drop their
stopgaps; the Account DO / owner/name / Registry-as-lookups work follows, behind the same
`authorize()` signature.

**Decisions**
- `auth/actions.ts`: the MODEL.md §2 table as data (`min`, token permissions, `ref` kind:
  `write` = scope + protection, `merge` = scope only, `scope` = scope if a ref is given).
- `auth/can.ts`: MODEL.md signature plus two optional extensions, flagged to platform-lead:
  `Subject.token.refs` (token ref patterns, MODEL §3) and `RepoPolicy.botOwner` (MODEL §2
  "admin if they own the Bot that owns it" needs it, and the owner Account DO supplies it).
- Grant ref patterns apply only when no other source (base role, team, org owner, repo owner)
  already gives write; token patterns always narrow. A ref must match every applicable list.
- `can(…, "contents:write")` with no ref is the coarse check (may push at all); callers pass
  each ref again. refs/for/* is open to any writer (scope not applied, as before);
  refs/reviews/* refused to all.
- Error texts kept byte-for-byte where tests grep them ("not permitted: outside this agent's
  ref scope", "protected: merge a review instead (…)", "forbidden: read-only access"); `hint`
  added to API errors.
- Anonymous on a private repo → 401 (git: challenge); outsiders → 404.
- `auth/credentials.ts`: Bearer, `token` (gh's form), Basic, cookie; one parser.

**Found:** `pnpm test` was red on main here: the Workers Vitest pool resolved
`../build/wire.wasm` from the wrong directory. Fixed with a `resolve.alias` in
apps/gateway/vitest.config.ts.

**Coordination:** plat-events owns the index tables/readers and the outbox (moving to
src/events/); I emit `repository/created` and `member/*` from the access table via
`emit(sql, ev)` once it lands. No `repo_readers` table in the Registry: the Index DO builds
its own visibility table from those events.
