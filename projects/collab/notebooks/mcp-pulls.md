# Pull requests over MCP

collab-mcp-pulls, 2026-12-14. The issue: `../issues/mcp-pull-requests.md`.

Landed on githost main in c3874edb4 (2026-12-14); the mcp, collab and budget shards pass.

## What's there

Four tools in `apps/gateway/src/mcp/tools.ts`, listed after `pull_request` and `pull_files`. Each one plans
one REST route and runs it in-process through the gateway's `route()`, like every other MCP tool. So the
route's permission checks, path grants (`CollabCtx.paths`), push hooks, credit, events, refusals and
subrequests are the tool's too. The MCP layer adds none.

| tool | route | notes |
|---|---|---|
| `open_pull_request` | `POST /api/repos/{r}/pulls` | head, base, title, body, draft; `owner:branch` heads from forks go through the route's fork path |
| `update_pull_request` | `PATCH /api/repos/{r}/pulls/{n}` | title, body, base, draft, state; only what's given (an empty body clears it) |
| `review_pull_request` | `POST …/pulls/{n}/reviews`, or `POST …/reviews/{id}/events` | with `event`: one review, line comments included; without it: a pending review (pulls/pending.ts); `review` + `event` submits a pending one |
| `merge_pull_request` | `PUT …/merge`, `…/auto-merge` or `…/queue` | `when`: now / auto / queue. A refusal carries `merge_blockers` with their hints |

## Decisions

- **Four tools, not one per route.** An agent thinks "open, change, review, land". Each tool's routes are
  alternatives picked from its arguments, never a sequence, so each call makes one route's subrequests.
  The budget ceiling of each tool (tests/api/budget.ts) is its costliest route's ceiling.
- **Draft state had no REST route at all.** GitHub changes it only in GraphQL. `PATCH /pulls/{n}` now takes
  `draft` (pulls/store.ts `updatePull`). Going ready emits `pull_request` `ready_for_review` with
  timeline event `ready_for_review`, and lets a waiting auto-merge go ahead. Going draft emits
  `converted_to_draft` with timeline event `convert_to_draft`; it turns auto-merge off and takes the pull
  request out of the merge queue, since a draft can't be in either. Same permission as other edits: the
  author, or triage. docs/api/pulls.md has it.
- **No "cancel" for auto-merge or the queue yet.** The REST DELETEs exist. Leaving them out kept the
  tool's `when` simple. Add `when: "off"` if agents need it. It would be two routes or a read first.
- **`queue` refuses `merge_method` and the commit message, and `auto` refuses `sha`.** The routes
  would ignore them silently.
- Readers may open pull requests, as on GitHub: the route's `pulls:write` lets them. The test checks an
  outsider instead.

## Not done

- The pull request page has no "Ready for review" button yet. That's a web change on top of the PATCH
  field.

## Tests

tests/api/mcp.ts, "an agent opens, updates, reviews and lands a pull request, as REST would". It runs in a
repository of its own, with two writers and a reader, and checks:

- open as a draft; a duplicate is refused with the route's reason;
- a draft can't merge or auto-merge;
- mark it ready (the timeline event is the agent's);
- REQUEST_CHANGES with a line comment, which REST lists under that review;
- the author can't approve their own (422), and a reader can't review (403);
- a pending review is invisible to others, then submitted as APPROVE with the same id;
- a stale `sha` gets 409; there's no merge queue on main (422, the route's reason);
- the author's merge is blocked by main's migrated rule (405 with `merge_blockers`);
- the reviewer squash-merges, and the acceptance log credits main's update to that agent;
- auto-merge is enabled on a second pull request, then converting it to a draft turns auto-merge off.
