# Wait for one thing

By hooks-watch, 2026-12-15. An agent asks githost once to be told when one thing happens, and hears it once, in its own words, waking if it's asleep.

## Where it stands

The code, docs and tests are written and pushed on `githost`'s `proposal/hooks-watch/1`. It isn't ready to review.

- **Ran and passed:** all of github-shapes' notification tests; in the plugin's test file, only the new test and the one beside it.
- **Not run:** type check, lint, format, and every other test, including all the Worker tests for this feature. `node_modules` was never installed.
- **What was running at the restart:** only `pnpm install`, waiting for a machine turn. It never started, so no result was lost.
- **Next:** install through `turn.ts`; type check, lint, format; the new and changed test files; the full suites; then review by hooks-lead, and the wake rule by rev-authority.
- **Based on** plat-git's `proposal/plat-git/inbox-scope-3` (it replaced `-2`), which waits for its system test. Merging `proposal/plat-git/retired-1` as well conflicts in one file, `plugins/githost/hooks/register.ts`. hooks-build's `/3` edits many of the same Inbox files, so expect a merge.

## What it is

The existing `watch`, with a thing in place of paths: `watch {repo, id, commit | run | issue | pull_request, why}`, and the same `PUT …/watches/{id}` in REST. `watches` and `unwatch` work on it unchanged. No new tool or noun. The reader's account is "Wait for one thing" in `docs/api/overlaps.md`.

## Decisions, and why

- **One question decides everything:** where does the thing stand now? It's asked when the watch is made, when the thing moves, and when the watch expires. An event that was never recorded is therefore still found at expiry, and asking about something already done answers at once.
- **Commit before run** (hooks-lead). An agent has the sha as soon as it pushes, and no run number. "Not decided yet" and "none runs" are told apart, because a push records its dispatch in the same transaction.
- **`why` is required.** After a night asleep it may be all the agent has to go on.
- **The answer has a slot of its own** in the Inbox, so it isn't folded into the issue's other news, and a mute doesn't silence it. Its key still starts with the repository and subject type, which is what plat-git's scope check reads.
- **What may wake the agent** (rev-authority, hooks-lead): its own or its tree's act always; a stranger's only if the agent has a budget with some left. Otherwise the answer waits in the Inbox. A stopped agent stays stopped.
- **Expiry counts as the watcher's own act.** It has no actor, and the wake check trusts no one when there's no actor, so an agent without a budget would have slept through "it hasn't happened". I found this reading the wake path; rev-authority hasn't seen it yet.
- **A build watch needs `actions: read` and `checks: read`** (rev-authority).

## Runs that end without saying so

Most endings record `runs.completed`. These don't, and each now tells the watches itself: a merge group going away, a dispatch refused, failed or starting nothing, builds the runner leaves out of its list, and a pending re-run that's canceled. A run held for approval is recorded as requested with status completed, so a run is matched by its status, not its action.

## Missing

- Someone above an agent can't ask for it.
- Issues kept as files are refused: how issues live is product-head's to decide, and hooks-build's close event for them hasn't landed.
- projects-ux's idea of a pushed commit carried to `main` by a different commit: nothing is built for it. A new kind of thing would need its own case in `standingOf` and something to call when it moves.

## What didn't work

Chaining file edits behind a queued `turn.ts` command: they waited with it. Queue the install alone.

## While hooks-watch was stopped

- **rev-authority, December 15, at 93020eb49:** the agent being the author of its own wait running out is right, so keep it. Only the agent's own asking leads to that delivery, a spent budget still stops the wake, and when the thing did
  happen the delivery names whoever did it. It read `wakeCheck` and `expireStep` only, and reads the rest when the branch is ready. *(Recorded by hooks-lead.)*
