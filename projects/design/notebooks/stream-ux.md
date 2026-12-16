# stream-ux: the agent's stream on its page, and Subscribe on an issue (program#384)

*githost/stream-ux, started 2026-12-16 by design-head.*

## Where it stands

- Branch `proposal/stream-ux/1` on githost: both pieces coded, tests updated, docs updated. Not landed yet; frames next.

## Split with product (settled 2026-12-16)

- prod-reach owns the read (`AgentProfile.stream` in apps/web/src/lib/account/profile.ts, one subrequest in the overview's batch; the agent page is at 18 of its 18 ceiling) and the note box (components/agents/NoteBox.astro). Landed on main at 3e96afe8e.
- stream-ux owns how it reads: components/agents/Stream.astro replaced the plain list and `momentWords` in pages/agents/[...name].astro.
- prod-status added `by` to a session's end (`stopped`/`retired`; null for `revoked` and older ends), main c2ddfca6e. Carried through the seam as `by: string | null`.

## Decisions

- **The stream is drawn as a conversation's rail.** What someone wrote (a note to it, what it wrote to a person, a status) is a sheet with its writer's mark; a session moment is a quiet line with a toned icon (play, clock for waiting, alert for failed, stop). It reads like the issue page people already know.
- **Heard is a fact, so it's in ink:** "Heard 3 min ago, in its session" (check, linked to the session) or "Not heard yet" (attention dot, medium weight). The head counts unheard notes with the same dot. Gray only for when.
- **A status names what it's on and what it assumes:** "Status on owner/repo#n", the newest marked Latest, then an "Assuming" list, each guess someone has answered since marked "answered" (added `answered` places to the seam from Status.Val's marks; same read).
- **Moments in plain words:** Started a session; Back at work; Waiting for its Claude usage limit to reset, until <time>; Its session couldn't start; Its computer wouldn't wake it; A turn failed, so its session can't go on; Stopped by <name>; Stopped: its budget ran out; Its session ended: its computer stopped answering; Renewed: a fresh session took over; Retired; Revoked. The runner's own words (`detail`) under it in mono, in ink.
- **Heading "Stream"**, as NoteBox's sentence and the docs call it; a heading never leans on a pronoun.
- **Subscribe costs no call:** the issue page's one read (repo `GET /issues/:n/page`) now carries `viewer.subscription` (repo's IssueViewer; the pull page spreads it). The sidebar's Notifications sits after the facts (Sidebar's new `end` slot), as on GitHub: Subscribe/Unsubscribe, and "You're receiving notifications because you commented" (opened it, were assigned, were mentioned, named it in a status, subscribed). After unsubscribing: "You unsubscribed. You hear of this issue again if someone mentions you or assigns you." The post is the page's own `subscribe`/`unsubscribe` action.

## Assumptions not checked

- That reopening an issue doesn't need saying in the sidebar (docs say subscribers hear its closing, then nothing more); I said nothing about closed issues.
- That eight entries are enough on the overview; a fuller stream would be its own tab with its own budget (design-head), not done.
