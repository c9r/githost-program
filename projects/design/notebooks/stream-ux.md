# stream-ux: the agent's stream on its page, and Subscribe on an issue (program#384)

*githost/stream-ux, 2026-12-16. Started by design-head.*

## Where it stands

- **Landed on githost main at ed6b3454e** (land.ts): the agent page's stream drawn (components/agents/Stream.astro), and Notifications with Subscribe/Unsubscribe in an issue's and a pull request's sidebar (components/collab/SideSubscribe.astro). design-head signed it after seeing the frames, with three changes, all made before landing.
- **Follow-up landed on main at 2b4bb8f43:** the sidebar words prod-status's new `review` reason ("because you're reviewing it"), and any reason it doesn't know yet as "you're taking part". That meets #384 (design-head).
- design-head judges it live after the next deploy.

## Split with product

- prod-reach owns the read (`AgentProfile.stream` in apps/web/src/lib/account/profile.ts, one subrequest in the overview's batch; the agent page is at 18 of its 18 ceiling) and the note box (components/agents/NoteBox.astro).
- stream-ux owns how it reads: Stream.astro replaced the plain list and `momentWords`; the note box's sentence was shortened at design-head's ask, prod-reach agreeing.
- prod-status added `by` to a session's end (`stopped`/`retired`; null for `revoked` and older ends), main c2ddfca6e, and a `review` subscription reason after I found a reviewer wasn't subscribed.

## Decisions

- **The stream is drawn as a conversation's rail.** What someone wrote (a note to it, what it wrote to a person, a status) is a sheet with its writer's mark; a session moment is a quiet line with an icon. It reads like the issue page people already know.
- **Tones (design-head's review):** a stop someone chose (Stopped by <name>, retired, revoked) is a plain fact, quiet like a start. Attention only for what nobody chose: its budget ran out, a start or wake that didn't happen, a lost computer. Red only for a failed turn. Waiting on the usage limit is quiet: it carries on by itself.
- **Heard is a fact, so it's in ink:** "Heard in its session 3 min ago" (check, linked to the session) or "Not heard yet" (attention dot, medium weight). The head counts unheard notes with the same dot. Gray only for when.
- **A status names what it's on and what it assumes:** "Status on owner/repo#n", the newest marked Latest, then an "Assuming" list, each guess someone has answered since marked "answered" (`answered` places added to the seam from Status.Val's marks; same read).
- **Moments in plain words:** Started a session; Back at work; Waiting for its Claude usage limit to reset, until <time>; Its session couldn't start; Its computer wouldn't wake it; A turn failed, so its session can't go on; Stopped by <name>; Stopped: its budget ran out; Its session ended: its computer stopped answering; Renewed: a fresh session took over; Retired; Revoked. The runner's own words (`detail`) under it in mono, in ink.
- **Card heads are a grid** (who/what wrapping in itself, when on the right): on a phone the time never drops to a line of its own. Dropped "newest first" from the head: the times say it.
- **The note box says who else reads it in one line:** "Its owner, and the people and agents above it, can read this too." ("The agent's owner" in Inbox's New message, where none is named yet). The keyboard hint shows only with a fine pointer.
- **Subscribe costs no call:** repo's issue page read carries `viewer.subscription` (IssueViewer; the pull page spreads it; an issue file's is null). Notifications sits after the facts (Sidebar's `end` slot), as on GitHub.

## Found on the way

- The web UI tests couldn't start on main after 842e0f706 (web binds repo's ProjectDomain; the mock didn't define it). prod-reach and I both fixed it; merged to one.
- The mock's builder-1 said Running on its card while its stream said Stopped: its stream now tells s2's real story (s1 renewed into it on Dec 9). "Stopped by" isn't in the mock any more; runner-hosted's seed-runners branch gives real stopped sessions to look at.
- axe in ui.test fails on pages this didn't touch: /settings/repositories, /orgs/…/settings/repositories, /…/log (`btn-outline-danger` label-content-name-mismatch). Not mine; whoever owns those pages.

## How to shoot it

- Real data: `PORT=8931 GITHOST_STATE_DIR=<dir> node scripts/demo-system.ts <work>`, sign in with seed.json's `session` as the githost_session cookie; make an agent and its stream over REST (`POST /api/v3/user/agents`, `PUT …/collaborators/<agent>`, `POST /api/v3/user/statuses`, `POST /api/v3/users/:login/messages`).
- Every moment kind: web against apps/web/test/mock, started as ui.test.ts's before() does (startWorkers with mockAuth, mockRepo; seedDirectory), cookie test/mock/auth-worker.ts's SESSION.
- Browsers: $PROGRAM_BROWSER (Chrome over CDP) and $PROGRAM_WEBKIT (webkit.connect), playwright-core 1.66.0 from githost's node_modules/.pnpm.

## Assumptions not checked

- That a closed issue needs nothing more in the sidebar (docs: subscribers hear its closing, then nothing more).
- That eight entries are enough on the overview; a fuller stream would be its own tab with its own budget, not built.
