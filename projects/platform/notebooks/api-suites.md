# The old api suites against the new system (plat-fetch, 2026-12-15)

What the suites in `tests/api` that ran on the old gateway still check that nothing on `serve:system`
does. It's here so the old gateway and its suites can be deleted without losing a check: a suite may go
once its rows below are done, or with this list kept.

**How far to trust it.** Three agents compared about 480 checks with the new code and tests by reading,
on a tree at about githost 0a3c2d724. Nothing was run. Most "covered" answers match a test's title, and
fewer than half of those tests were opened. So "broken" means the code reads that way, and a covered
check is a lead, not proof.

| Suites | Checks | Covered |
|---|---|---|
| run.ts | 73 | 45; 7 gone on purpose, 16 with a gap, 5 unsettled |
| v3.ts | 30 | 14; 16 with a gap |
| acceptance.ts | 4 | 4 |
| collab, protection, queue, pending, bypass-teams, overlap, pulls-engine, mergeable, conversation(s), graphql, record, decisions-feed, watches | 135 | 117; 18 with a gap |
| ci, witnessed, agents, tokens, delegation, provenance, archive, releases, retire, files, path-grants, scoped-agents, mcp, plugin, messages, oauth, pushhooks, settle, forks, engine-size | about 210 | most; the gaps are below |

`plans.ts` is ported to `serve:system` on proposal/plat-fetch/plans-1 (not run there yet).

## Broken or missing, api's own (plat-fetch)

Being fixed on proposal/plat-fetch/rest-conventions-1:
- No list sends an `ETag` or answers `304`; only a repository and one issue do (v3.ts:2456, 2269, 2575;
  run.ts:5322; ci.ts:3695; delegation.ts:241). docs/api/v3.md promises it on every JSON GET.
- `HEAD` is 405 on most reads; a 405 has no `Allow`; errors have no `documentation_url` (v3.ts:2269, 318, 1718).
- `DELETE /orgs/:org/teams/:slug` has no route (v3.ts:672).
- `DELETE …/pulls/:n/queue` has no route, and the documented `expected_head_sha` is ignored, so the
  stale-head guard does nothing (queue.ts:627).
- `GET /notifications?reason=` is ignored (watches.ts:284).
- `GET …/commits/<SHA>/pulls` refuses an uppercase SHA (collab.ts:1457).
- A release's `body_html` (releases.ts:701).
- Code search doesn't say what it left out (run.ts:3128).
- merge-upstream on a diverged branch makes a merge commit on purpose; the docs still say 409 (forks.ts:236).

Not started:
- A review's `delegated_by` and a pull request's `delegated_approvals` (delegation.ts:566, 917). Repo stores them.
- `decision_delegated` and `decision_reopened` come out as a bare `decision` on the timeline (delegation.ts:489, 807).
- A card's `assignees_active` (record.ts:2172).
- Documented and not served: `/api/repos/R/board`, `…/conversations`, `…/entries`, `…/promote`,
  `/api/events`, `/api/repos/R/events`, `GET /api/pulls`, `PUT /api/repos/R/protected`. Serve them or take them out of the docs.
- A job's `GITHUB_TOKEN` is 401 on REST (ci.ts:4566, 5866). The parity rows call it a difference, while
  docs/api/auth.md and docs/using/ci.md promise it. Actions that comment or set a status need it.
- A deleted repository's name is held for a restore window, and the docs say it's free at once (run.ts:2012).

## Broken or missing, others' areas

Not confirmed yet: each needs reproducing before its owner takes it.
- **Notifications:** a failed run tells nobody; `ci_activity` is never produced (ci.ts:5542). An invitation
  never reaches the invitee's inbox (v3.ts:979, 1306).
- **Retiring an agent:** its assignments and review requests don't move to its creator (retire.ts:342); a later
  mention of it never reaches its ancestor, as `retired_mention` is always null (retire.ts:522); the creator gets no notice (retire.ts:480).
- **Decisions:** no webhook and nothing in the event feed (delegation.ts:350, 857, 1083).
- **Code owners:** opening a pull request doesn't ask them for review, and nothing produces `code_owners`
  (collab.ts:2299, protection.ts:927).
- **What a push says:** `sessions_ignored=N` is never printed (provenance.ts:173); the overlap line has lost
  the agent, its owner and how long ago (overlap.ts:205, 328, 721).
- **Deleting a fork:** `head_ref_deleted` has no actor and no timeline row (collab.ts:2648).

## No check found, and the code looks right

Candidates for `serve:system`, most valuable first. A wrong answer in the first group lets something merge or push that shouldn't.
- **Protection:** unresolved conversations block a merge (protection.ts:812); the last pusher's approval
  doesn't count (729); approvals survive a push when stale ones aren't dismissed (670); strict checks refuse a
  branch that's behind (691); a CODEOWNERS file that's too big or unreadable blocks (927); a bypass is logged
  with its reason (1131); a rule change merges the 21st waiting auto-merge (1495).
- **Credentials:** an expired personal token is refused on git and REST (tokens.ts:80); `last_used_at` after git
  (tokens.ts:452); a fine-grained token's git refusal names `contents:write`, and an unlisted repository is hidden (run.ts:2111);
  a job finds no secret in its environment or open files (ci.ts:5098).
- **Git and files:** a push too big for the engine's class, refused and then landing on retry (run.ts:2993,
  engine-size.ts:180); 20 `refs/for` refs open 20 pull requests (run.ts:792); 8 file writes at once
  (files.ts:461); an empty `-o title=` (pulls-engine.ts:387); path history, blame, compare and archives match real git (run.ts:4464–4814).
- **Reviews:** a second pending review is refused (pending.ts:66); approving a draft after a new head records
  the older commit (pending.ts:254); a reader can't apply a suggestion (pulls-engine.ts:163).
- **Webhooks:** delivery to a real receiver (run.ts:1437, v3.ts:2134); `edited` and `released` (releases.ts:350).
- **Search:** after a repository is deleted and made again; a team's repository, found only by its team (run.ts:4017, 4059).
- **Others:** notifications over REST (run.ts:1612); invitations declined, then accepted (v3.ts:979); plan routes
  with plans off (run.ts:1852); ids the same in every view (v3.ts:575); a rollup past 100 check runs
  (graphql.ts:1330); a merge group held for githost's own runner (witnessed.ts:401); limits on messages and
  provenance (messages.ts:162, provenance.ts:661); tool hints over MCP (oauth.ts:1426); a patch survives `git am` (collab.ts:3145).

## Gone on purpose

Development hooks (A-617); the `/api/repos` and `/api/pulls` routes GitHub's shapes replaced (G-464, G-372,
A-191, A-267); the cookie session route (A-54, A-626, A-658); reindex (G-442); site admins reading private
repositories (G-286); `/<name>.git` (G-6); the guide read for a role (A-212); a mismatched Basic username
(A-42, G-git-10). The letters are rows in githost's `tests/parity`.
