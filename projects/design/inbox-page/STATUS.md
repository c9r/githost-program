# inbox-page: Notifications (J5), parity row #21

*2026-12-17.* Nothing of this is on githost main yet. The page is on the design train (githost `project/design`),
from branch `proposal/inbox-page/1`. A small follow-up is on `proposal/inbox-page/2`.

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
4. **New message** (`proposal/inbox-page/2`): `/notifications/new?to=<agent>` opens the two-tab box on that agent's
   page. With no agent named, the page is a message box.

## Checked, and not

- Suites ran on GitHub (run 50201483167) on the branch before its last rebase. Passed: test:web, git/api/mcp/auth,
  engine/hooks/packages, cargo, repo shard 2/2.
- Web unit was red because parity rows pointed at old line numbers. Fixed; the test passes.
- Repo shard 1/2 and test:system were red on two faults that aren't this work's, and any run on main can hit either
  until `proposal/pack-upkeep/4` lands: `kept-removed.test.ts` is reclaim's timing, and `reclaim.test.ts` ("goes ahead
  of a flood") is a race in the test itself, with the object's own alarm.
- **Nobody has used the page on a running githost yet.** That's next, signed in on the shared demo at 390 and 1440,
  light and dark. The unit test's mock has few threads, so expect the look to turn things up.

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

- Use the page on the demo, fix what's wrong, then send parity-audit row #21 with the SHA and shots.
- `notifications/[id].astro`: "<person> via <token name>" through `Who` once `platform/parity-10` is on main.
- The decision line leaves `lib/ready.ts` once `platform/decisions-out` is on main.
