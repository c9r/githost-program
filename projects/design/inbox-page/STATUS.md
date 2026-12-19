# inbox-page: Notifications (J5), parity row #21

*2026-12-18.* On githost main since 77c435aeb0, with the rest of design's merged branches. **Nobody has used it on a
running githost yet**, so row #21 isn't done. Three follow-ups are together on `fix/failed-read-says-so`, checked and not
landed: New message, failed reads, and Ready for you read separately.

## What it does

1. **The page.** Ready for you comes first, led by account notices and incidents. Messages follow, one line per
   sender, then what's said where you take part. Repeats fold into one line with a count. Each line opens its one
   act through its thread: a review opens the changes, a mention opens its comment.
   - Overlap notices, watches' rings and retired agents' threads stay out of Unread and Participating, and show
     under All, so nothing is out of reach.
   - Every unread line keeps Mark as read. Done, Mute, Mark all read and the filters stay.
   - A review, mention or assignment reads as it does on /agents: same verb, same button, from
     `apps/web/src/lib/ready.ts`. /agents doesn't import it yet; team-pages can.
   - A mention from another repository names that repository and the issue's title (`referencedWords` in
     github-shapes).
2. **Failures in plain words.** The causes table in `apps/auth/src/session/ending.ts` gives each cause its words and
   its one act: sign the Claude login in again, fund, start again, or billing. agent-life moves it to
   `packages/lib/src/causes.ts` as the one causes table; don't add a second list.
3. **Retiring an agent ends the review requests it made** on its own pull requests.
4. **New message** (not on main yet): `/notifications/new?to=<agent>` opens the two-tab box on that agent's
   page. With no agent named, the page is a message box.
5. **A read that fails says so** (not on main yet; from `proposal/plat-walkfix/6`): `CouldntRead.astro`, "Couldn't
   read <what> just now." with Reload, where a section would otherwise look empty. The file is the same as the one on
   `proposal/home-feed/1`, so either can land first. It's used on the agent page. Notifications says when the
   reader's access holds some back, and no longer says "You're caught up" when a page held only hidden threads and
   older ones remain.
6. **What's ready is read separately** (same branch). Threads come newest first, 50 to a page, and Ready for you was
   picked out of that page, so a review request fell off it once 50 newer threads arrived. The Inbox's list takes
   `ready` (READY_FOR_YOU and the account's notices, messages aside) and the first page reads it as well. No number
   beside the heading, since it's an offer and not a backlog; past 50, "More that's ready for you" opens the rest. The
   page's subrequest ceiling goes from 10 to 14.

## Checked, and not

- On main: every change of this work is there after the merge, compared line by line. Types, the Astro check, the parity
  rows and `merge-queue.test.ts` (retire's hand-back) pass.
- `fix/failed-read-says-so`, merged with main: `land.ts` passed its scans, types, lint, format and parity rows, and then
  the Inbox domain, rest notifications, and Notifications and agent page tests. It was stopped in the landing line to
  free the disk, so run `land.ts --tests` again.
- No page test covers "More that's ready for you", the held-back line or the "older ones are on the next page" line:
  the mock's Inbox has one short page and holds nothing back. The Inbox's `ready` filter has a domain test.
- The full web suite hasn't run on these follow-ups. On New message alone it failed three checks, none naming
  Notifications; main has since fixed one (deleting a Project), and the other two (the reviewers sidebar on pull 8, the
  unrequested `copy.astro`) aren't checked against main.
- Not yet: any of it in a browser. The unit test's mock has few threads, so expect the look to turn things up.

## Decided, and why

- **Mark all read doesn't move Home's marker** (plat-record's caught-up-1 is left out). It's the marker behind "since
  you last looked", so marking notifications read would hide landings that never made a notification. Home reads
  nothing from Notifications, and nothing would read the new `caughtUpAt`.
- **Which reasons are ready for you** is the reasons table's to say (`platform/events-1`). `account` becomes
  ready_for_you there with events-2; until then the page puts account notices first itself (`isNotice`).
- **`?to=` goes to the agent's page** because that page already knows what the agent is working on. A box here would
  need a second copy of that rule.
- /agents' Ready for you reads pull request lists (`lib/account/team.ts`), not notifications. The two agree by sharing
  words and buttons, so they can still list different things: an open pull request you may review shows on /agents
  without anyone having asked you, and makes no notification.

## Next

- Land `fix/failed-read-says-so`, then delete it and `feat/new-message-agent-box`, which it contains.
- On the demo, judge whether Ready for you reads as a queue to work through; it shouldn't.
- Use the page on the demo, fix what's wrong, then send parity-audit row #21 with the SHA and shots.
- `notifications/[id].astro`: "<person> via <token name>" through `Who` once `platform/parity-10` is on main.
- The decision line leaves `lib/ready.ts` once `platform/decisions-out` is on main.
