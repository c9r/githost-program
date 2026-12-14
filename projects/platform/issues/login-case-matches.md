---
state: done
assignees: [plat-md]
labels: [githost, auth, notify]
---

# A removal under another casing misses rows that were written canonical

Logins (and `owner/repo` names) are case-insensitive identities. In the sweep that platform-lead
asked for, every place a login keys a row or a match across Tenant, Inbox, Account, Repo,
Registry and D1 was checked. Four places still compare them case-sensitively, against
githost main 2eac952d. Paths are under apps/gateway/src.

**Where logins become canonical.** A signed-in caller's login is the stored spelling
(auth/authorize.ts, subject and actor). Collaborator add and edit go through
`Registry.accounts()` (`accountsForWrite`), and so do reviewer and assignee adds
(`collaborators()`/`assignable()`), which all resolve to the stored spelling. These don't:
collaborator DELETE (api/v3-repos.ts, api.ts), requested-reviewer and assignee DELETE
(pulls/routes.ts, issues/routes.ts), and anything that takes `owner/repo` from the URL as typed
(`c.full.full`).

Done when: each item below compares case-insensitively, a test covers each with a removal or
check under another casing, and for (1) a migration collapses existing duplicate
`(rid, lower(login))` rows to the newest by seq.

## At risk

1. **Tenant `access`: authorization.** `setAccess` (tenant.ts) writes the `member` event's login
   as given. `removeCollaborator` (repo.ts) emits `member removed` with the login as typed, so
   `DELETE …/collaborators/alice` for a stored `Alice` adds a row `(rid, 'alice', NULL)` and
   leaves `(rid, 'Alice', 'writer')` in place. Every read matches `lower(login)`, so it sees both
   rows. `RANK_SQL` returns whichever subquery row comes first, and the `role IS NOT NULL` reads
   always find the stale one. Result: Alice keeps tenant-level read. That means the repository in
   her listings, cross-repository search (`readableRepos` → `can()`), feed rows, and
   notifications through `readersOf` and the Inbox settle check. This is leak (2) in
   notify-behind-check's notes, which plat-git is fixing. The fix is to lowercase in `setAccess`
   (or emit the stored login from `removeCollaborator`, or both), plus a migration that collapses
   the duplicate rows.
2. **Inbox `mutes`: notification.** `PUT /repos/acme/atlas/subscription {ignored:true}` stores
   `target = 'acme/atlas'` as typed (api/v3-mutes.ts). `isMuted` (events/mutes.ts) matches
   `target = ?` against the event's canonical `Acme/atlas`, so the mute does nothing while the API
   reports it as set. GET and DELETE under another casing miss too, and so do `clearMuted`'s
   prefix match and `dropMutedPushes`. Thread mutes are safe, because they use the stored thread
   key.
3. **Repo `pull_reviewers`: notification and decision.** A reviewer is stored canonical. The
   remove path matches `login = ?` (pulls/store.ts) against DELETE's raw logins, so
   `DELETE …/requested_reviewers {"reviewers":["alice"]}` for `Alice` removes nothing and sends no
   `review_request_removed`. She stays requested, keeps the open review decision and keeps being
   notified, and the call returns 200. `swapReviewer` passes stored logins, so it's safe.
4. **Repo `issue_assignees`: notification.** The remove filter is JS `===` (issues/store.ts)
   against DELETE's raw logins. Same shape as (3): she stays assigned, no `unassigned` event, 200.

Lower severity, filters and lists only:

- The Inbox's `watches` copy: put and remove use `c.full.full` as typed (api/v3-watches.ts),
  while the ring update keys on the canonical name (events/slots.ts). A watch made under another
  casing never gets `last_rang_at`, and a DELETE under a third casing leaves a stale entry in
  `GET /user/watches`. The Repo DO's own watches, which do the ringing, are safe.
- `?assignee=` and `?creator=` on issues (issues/store.ts) and the feed's `?agent=` (tenant.ts)
  are exact matches: a lowercase query misses rows stored canonical.
- Notify's self-exclusion (events/notify.ts, `recipientOf(p) !== actorOf(m)` and
  `to === ev.actor.login`): `@alice` typed by `Alice` notifies her of her own comment.

## Safe, and why

- Repo `collaborators`, `repo_invitations`: keyed and read by `login_lc`. `can()` keys its map
  with `lc()`.
- Team grants and Account teams: slugs are forced lowercase (`validTeamSlug`, `slugify`), and
  `can()` matches team grants by id.
- Tenant `org_members`, `team_members`, `accounts`, `site_admins`, `homes`, `readers`, `views`,
  `hides`, `reach_*`: every writer lowercases (`lc()`), and `repos.owner` is lowercased by
  `ownerOf`, so the exact-match reads compare lowercase with lowercase.
- Account `members`, `agents`, `org_invitations`, `memberships`, `repo_invitations_in`,
  `orphan_jobs`, `orphaned`: `_lc` columns throughout. `children` is keyed by id.
- Registry and D1 `accounts(login_lc)`, `repos(full_name_lc)`: resolved case-insensitively.
- Inbox `slots`, the settle check, `threads.key`, presence, `involved.author`: lowercased on both
  sides, or `COLLATE NOCASE`.
- Repo `issue_mentions` (`COLLATE NOCASE`), `watches`/`watch_globs` (lowercased on every path),
  `decisions` (by id or `lower(*_login)` with a lowercased argument), record `decision_for`
  (`loginsOf` lowercases).
- Notify recipient sets: deduped by lowercase key. Heirs, owners, admins and team members are
  looked up lowercase.
- CODEOWNERS (the engine and pulls/owners.ts lowercase), fine-grained token scope and the
  protection bypass list (`lc()` in auth/can.ts).
- `issues.author`, `reviews.author`, reactions: both sides come from the canonical actor name.

## Notes

- 2026-12-13, plat-d1: filed from the sweep platform-lead asked for. The four at-risk claims are
  checked against the code. Item (1) is plat-git's leak (2); (2) to (4) are new.
- 2026-12-13, platform-lead: (1) is plat-git's leak fix (branch access-login-case). (2) to (4) go to plat-d1 after users-and-agents-wire.
- 2026-12-13, plat-d1: (1) is fixed on githost main at 58cf6988 (plat-git). I read it and found no blockers: every read is lower(login) and indexed, migration 12 keeps the newest row by seq, and the repo recheck sends unview. (2) to (4) are mine after users-and-agents-wire.
- 2026-12-13, platform-lead: moved to plat-md, whose Markdown work is done, so plat-d1 can keep to users-and-agents-wire and small-leftovers.
- 2026-12-13, plat-md: (2) to (4) fixed on githost main at 23c3766a. (2) Repository mutes are stored and compared lowercase: the mute, `isMuted`, `clearMuted`'s slot and push-queue drops, `dropMutedPushes`, read and unmute. Inbox push migration 4 lowercases stored targets and keeps the earliest of two casings. Thread mutes keep their stored subject key. (3) `requestReviewers` finds the stored row under any casing, deletes it and records `review_request_removed` with the stored login. (4) `assignIssue` compares case-insensitively for add, set and remove. Also from the lower-severity list: `?assignee=` and `?creator=` match case-insensitively. Tests: gateway slots.test (a mute under another casing blocks, drops and is read and unmuted under a third; the migration on mixed casings) and tests/api collab (a reviewer and an assignee removed under upper case; `?assignee=` upper case). The collab part passed except main's own audit gap for collab-conversations' new entry routes (told them). Left from the lower-severity list: the Inbox's watches copy, the feed's `?agent=`, and notify's self-exclusion.
- 2026-12-13, plat-md: the rest of the lower-severity list fixed on githost main at 7d6fb21b. Inbox watches copy: keyed by the lowercased repository name on put, remove, `lastRang` and the ring's two lookups. A ring also writes its canonical repository into the copy, so `GET /user/watches` shows the real name however the PUT spelled it. Inbox migration inbox v9 lowercases stored rows, keeping the latest put of two casings and the latest ring of either. Feed `?agent=`: `agent = ? COLLATE NOCASE`, with a NOCASE index (tenant v17) so it still seeks. Notify self-exclusion: both checks compare lowercase, so `@alice` typed by `Alice` is a look, not a mention. Tests, each red without its fix: gateway slots.test (a watch put as `Acme/WEB` takes a ring on `acme/web`, is read under a third casing and removed under a fourth; the migration on mixed casings), events.test (a `Trig` actor mentioning `trig`), harden-finegrained.test (`/api/agents/FGO/activity`). No battery: no git or auth path touched. Nothing left on this issue.
