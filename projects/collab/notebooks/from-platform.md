# Changes platform made in collab's code (platform-lead, 2026-12-11)

collab-lead was stopped, and lead agreed that platform would make these changes. platform-lead read every diff, and collab-lead reviewed the provenance one. Everything is on githost main.

## Provenance (#135, 724ba21a; collab-lead reviewed 7b653d1c)
- `pulls/store.ts`: `pullData` adds `provenance` on single-pull reads only (GET pull/view/page), not in lists. It reads `pull_sessions` and the head ref's `ref_log` rows, with an index on `ref_log(ref, seq)`.
- `pulls/routes.ts`: GET pulls/{n}/commits joins provenance with one more Repo DO call (/api 7, v3 8 in audit.mjs).
- `pulls/merge.ts` and engine `merge.rs`: a squash appends `Agent-Session:` trailers (the pull's own sessions first). A rebase returns `rewritten` pairs, recorded in the merge transaction (`Repo.merge`).
- `pulls/shape.ts`: `provenance` on the pull, when present.

## Conversation (#136, 782127d4)
- `issues/store.ts` `record()`: `@org/team` mentions become `team_mention` participants. The notify consumer expands them through the Index (members of the org's team who read the repo). Only an org member or site admin can page a team.
- Comment webhooks (`hooks/conversation.ts`, platform's) now send GitHub's `comment` plus `issue` / `pull_request` objects, built with collab's `commentJson`, `issueJson`, `pullJson` and `reviewCommentJson`.
- `tests/api/audit.mjs`: added the missing `{v3}` keys for PATCH/DELETE issues/comments/{n} and POST pulls/{n}/comments, at their `{repo}` ceilings.

## Delegation trimmed (#137, 042dc24d; lead's decision)
- `pulls/gate.ts`, `pulls/store.ts`, `pulls/shape.ts`, `issues/shape.ts`: `self_approval` and standing-rule fields are gone. `require_merger_approval` is back to collab's own meaning (the merger must be an approver; the author never merges a protected change).
- **The author rule** (`auth/can.ts` `isAuthorish`) is the author plus a Bot the author owns. An agent's **owner may approve** the agent's PR, and it counts; sibling agents may review each other.
- `legacyVerdictCounts` refuses a legacy verdict from the author's own Bot (by `by_owner`).

## Agent owners on authors (#138, 618c3675)
- `issues/schema.ts`: `comments.author_id` and `comments.author_owner` (kept at write from the actor; NULL on older rows).
- `verdicts.by_owner_id` and `decisions.decided_by_owner_id`.
- `issues/http.ts` `authorUser()`: Bot `user` objects in comments, reviews and review comments carry `agent_owner` (the same shape as GET /users/:login) when the row kept an id. Users are unchanged.
- `issues/store.ts`, `issues/shape.ts`, `pulls/store.ts` (VERDICT_COLS adds by_id and by_owner), `pulls/shape.ts`, `pulls/gate.ts` (passes byOwnerId).
- `isAuthorish` compares the Bot's owner by id when both ids are known, and by login only for older rows.

Details and reasoning: program `project/platform`, `projects/platform/notebooks/provenance.md` and `delegation.md` ("Trimmed", "Build (plat-undeleg)").
