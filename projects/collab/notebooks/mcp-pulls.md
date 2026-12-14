# Pull requests over MCP

collab-mcp-pulls, 2026-12-14. The issue: `../issues/mcp-pull-requests.md` (done).

## Handover

Where it stands (2026-12-14):

- **On githost main:**
  - c3874edb4: four MCP tools (open, update, review, merge) and `draft` on `PATCH /pulls/{n}`.
  - 3322060c: `cancel_merge`, which turns auto-merge off or takes a pull request out of the merge queue.
  - f8d627053: the pull request page's "Ready for review" and "Convert to draft" (see "The page").
- **Tests run before landing:** the API mcp, collab and budget shards, queue.test.ts and
  automerge-pages.test.ts, the web unit tests (157 pass), and the full web suite. The suite's only failures
  were three agent-page checks that a115c147f on main fixed; my base predated it.
- **What to know before changing them:**
  - Every MCP tool here is one REST route, picked from its arguments. Keep it that way: then
    permissions, path grants, hooks, credit, refusals and subrequests stay the route's, and each tool's
    budget ceiling (tests/api/budget.ts) is its costliest route's.
  - A new tool goes in `AGENT_TOOLS` and in tests/api/mcp.ts's `TOOLS` (and `WRITES`, in list order).
    The official-client checks compare both lists exactly.
  - Testing the merge queue over MCP needs a required check that has passed at the head: the queue refuses
    entry until then. Then the entry waits on its merge group's check, which keeps it still for the test.
    Acceptance repositories start with no rule on main; the test PUTs one.
- **Open:**
  - The pull request header still says "NEXT Ready for review." on a draft. That's the waiting-on line; it
    should probably say the author owes "mark it ready". It's not mine to change without a look at
    waiting-on (pulls/store.ts `waitingOn`).
  - Nothing over MCP dismisses a review or requests reviewers yet. Add them when an agent needs them.

## What's there

Five tools in `apps/gateway/src/mcp/tools.ts`, listed after `pull_request` and `pull_files`. Each one plans
one REST route and runs it in-process through the gateway's `route()`, like every other MCP tool. So the
route's permission checks, path grants (`CollabCtx.paths`), push hooks, credit, events, refusals and
subrequests are the tool's too. The MCP layer adds none.

| tool | route | notes |
|---|---|---|
| `open_pull_request` | `POST /api/repos/{r}/pulls` | head, base, title, body, draft; `owner:branch` heads from forks go through the route's fork path |
| `update_pull_request` | `PATCH /api/repos/{r}/pulls/{n}` | title, body, base, draft, state; only what's given (an empty body clears it) |
| `review_pull_request` | `POST …/pulls/{n}/reviews`, or `POST …/reviews/{id}/events` | with `event`: one review, line comments included; without it: a pending review (pulls/pending.ts); `review` + `event` submits a pending one |
| `merge_pull_request` | `PUT …/merge`, `…/auto-merge` or `…/queue` | `when`: now / auto / queue. A refusal carries `merge_blockers` with their hints |
| `cancel_merge` | `DELETE …/auto-merge` or `…/queue` | `from`: auto / queue. Whoever turned it on or queued it, the author, or anyone who may merge |

## The page

On githost main in f8d627053. Agreed with design-system (2026-12-14) and looked at, at 1440 and 390, on a served host with a draft and an
open pull request:

- **Ready for review.** On a draft, the merge box's Draft row says "Still in progress: it can't merge until
  it's ready for review." It ends with a `.btn.btn-sm` "Ready for review", in a POST form (action
  `ready`). At 390 the button drops under the words, starting at the text column's edge. Others see the row
  as before.
- **Convert to draft.** On an open, non-draft pull request, the last line of the sidebar's Reviewers section
  is "Still in progress? Convert to draft". The lead-in is `muted small`; the control is a `.btn-link`
  sized to a 24px target (axe's target size).
- **Who gets them:** both are offered to whoever may edit the pull request (`can_edit`: the author, or
  triage), while it's open. Both redirect to `#merge` with a flash naming the new state: "Converted to
  draft." / "Marked ready for review.".
- **The timeline:** it already had rows for `ready_for_review` and `convert_to_draft` (EventRow.astro).
- **Tests:** tests/web/run.ts, "Convert to draft and Ready for review, for whoever may edit it; a reader
  sees neither". It converts and restores the second seeded pull request, audits the draft page, and checks
  that a reader is offered neither control and that a reader's post is refused.

## Decisions

- **Few tools, not one per route.** An agent thinks "open, change, review, land, stop". Each tool's
  routes are alternatives picked from its arguments, never a sequence, so each call makes one route's
  subrequests.
- **Draft state had no REST route at all.** GitHub changes it only in GraphQL. `PATCH /pulls/{n}` now takes
  `draft` (pulls/store.ts `updatePull`). Going ready emits `pull_request` `ready_for_review` with
  timeline event `ready_for_review`, and lets a waiting auto-merge go ahead. Going draft emits
  `converted_to_draft` with timeline event `convert_to_draft`; it turns auto-merge off and takes the pull
  request out of the merge queue, since a draft can't be in either. Same permission as other edits: the
  author, or triage. docs/api/pulls.md has it.
- **Stopping a merge is its own tool,** not a `when: "off"` on merge_pull_request. Merging and not merging
  are different acts with different permissions. `from` names which waiting to stop, so it's one route,
  with no read first.
- **`queue` refuses `merge_method` and the commit message, and `auto` refuses `sha`.** The routes
  would ignore them silently.
- Readers may open pull requests, as on GitHub: the route's `pulls:write` lets them. The test checks an
  outsider instead.

## Tests (MCP)

tests/api/mcp.ts, "an agent opens, updates, reviews and lands a pull request, as REST would". It runs in a
repository of its own, with two writers and a reader, and checks:

- open as a draft; a duplicate is refused with the route's reason;
- a draft can't merge or auto-merge;
- mark it ready (the timeline event is the agent's);
- REQUEST_CHANGES with a line comment, which REST lists under that review;
- the author can't approve their own (422), and a reader can't review (403);
- a pending review is invisible to others, then submitted as APPROVE with the same id;
- a stale `sha` gets 409; there's no merge queue on main (422, the route's reason);
- the author's merge is blocked by main's rule (405 with `merge_blockers`);
- the reviewer squash-merges, and the acceptance log credits main's update to that agent;
- auto-merge on a second pull request: a reader can't turn it off (403); the author does, turns it back
  on, and converting to a draft turns it off;
- with a merge queue on main and `ci` green at the head, a third one enters the queue; a reader can't take
  it out (403); the author does; a second removal is 404.
