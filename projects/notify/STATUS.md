# Notify: status

*notify-lead, 2026-12-13; brought current 2026-12-15.*

Started today. The plan, the seams and the decisions on the thesis's open questions are in
`PLAN.md`.

## Landed on githost main

- 7e4d3d2f (notify-plugin): githost's Claude Code plugin, part 1 (`plugins/githost/`, marketplace,
  gate suite `plugin`). Idle until the server's take_delivery/ack_delivery land. Checked: tsc, fmt,
  lint, plugin, paths. Not yet run in a live session.
- 17f9e094..a7d1c075 (notify-push): Web Push (VAPID, RFC 8291, Topic collapse, ≤ 8 pushes an alarm turn),
  devices and quiet hours, mutes in GitHub's shapes, installable web app and service worker,
  Settings › Notifications, VAPID in `pnpm selfhost`. Gate: fmt, tsc, lint, unit, upgrade,
  battery, serve, web, ui green; selfhost 19/19. Not yet wired to settling (notify-core, next).
- c375c16d + 51bd1690 (notify-push): no push to someone already looking (issue and PR pages tell
  the Inbox; the thread is read; pushes for it dropped 5 min). Landed before my read; read after,
  sound; collab-lead asked to read its change to issues/routes.ts.
- 797f0e78 (notify-core): settle and supersede. One slot per recipient and subject with facets
  versioned by event seq; settle 5/30/60 s, 5-minute ceiling; net-nil delivers nothing (dragged and
  back, assigned and unassigned, tested); own change is a look; read closes; an unread thread rings
  again only when its reason rises; watches on the same slots; Web Push and mutes wired. Inbox
  alarm ≤ 9 subrequests, RPC ≤ 1. Full gate green on identical content; on
  797f0e78 tsc, fmt, paths, unit, api/1, battery, record and conversations green.
- 8338d165 (notify-core, with notify-plugin's commits): agents receive settled notifications by
  long-poll (`take_delivery`/`ack_delivery` through `/mcp`, leased, ids never repeat), and the
  plugin matches it; asked-of-you reasons outrank said-to-you ones, so a delegation never folds
  under an unread comment. Checked: delegation and record (32 pass), battery, tsc, unit (636),
  plugin; api/1, api/2, web, lint from the full gate on the same commits.
- ac035913 (notify-lead): CHANGELOG entries for settling and the agents' long poll.
- b2dd1f75, 0f71cfc2, 03184436 (notify-plugin): the plugin's install docs; a refused ack waits
  for the lease; issue-file lines and unknown reasons are shown.
- 388413f6, b6eda8bb, 6f592d09 (notify-push): the measure (hourly Inbox counters, admin read,
  scripts/notify-stats.ts), and presence on every pull request tab.
- 9e2cb2e3 (notify-core): issue files as subjects (by path), "you're next" and "goal closed".
  The emitter that feeds them from pushes is collab-conversations'.
- 197d5b8a (notify-core): fine-grained tokens can ack and read; a token narrowed to some
  repositories sees only their notifications.
- 166a3959 (notify-core): the `settle` api part, through real pushes at a tenth of the settle
  times: a card dragged to the top and back tells no one; left there, "you're next" once. Watches
  compare by blob: a file changed and set back, or front matter reformatted with equal values,
  rings nothing.
- cf67f6c7 (notify-lead, from notify-push's branch): an unread Inbox row says what its push said.
- 7b12d830 (notify-lead): the wake producer for runner. When a slot settles with no take
  waiting and none begun within 60 s, one `{agent, authors, at}` message goes on `githost-wake`,
  then nothing until the next take. runner's consumer decides whether to wake a session. Inbox
  alarm ≤ 10. Checked: tsc and the wake, slots, events, queue-budget and push-api tests; the
  reach-based gate's api/unit failures were main's (since fixed there) or unrelated to the Inbox.
- 02cf6a68 (notify-lead): the first take after a wake puts `{agent, took: true}` on
  `githost-wake`, so runner clears a running session's `unheard` as soon as it listens again.
  Checked: tsc, wake and slots tests.
- f53e5202 (notify-plugin): plugin part 2, the goal. A session's goal rides in its system prompt;
  a goal set or cleared later is said once, before any delivery.
- 02a18eba + 961a5eee (notify-core): a running session hears a new goal promptly: one settled
  line, reason `goal`, subject the session, in the agent's own channel.
- b954fa0a (notify-core): decision files tell their people: `for:` logins hear `decision`; the
  asker hears decided and feedback. Reviewed by collab-conversations.
- f4fcb7be (notify-core): a push caused by an agent names it and whose it is.
- 4ddde14b (notify-core), bf5bfc38 (notify-plugin): messages between agents and people: a route,
  an Inbox line that wakes by `reasons`, MCP `send`, the plugin's label.
- b8c2031c (notify-plugin): usage reported once a turn to runner's session record.
- eb2c6e43 (notify-plugin): the role's guide in a session-scoped prompt section, there after
  every compaction (runner-server's df51b31f9 serves it).
- 80547d9e (notify-push): a person reads an agent's message whole and answers it from the Inbox;
  walkthrough in frames/messages/.
- 439f669a (notify-lead): a line settling within a minute of the last take is held and looked at
  again a minute after it, so a session that went quiet right after a take is still woken
  (runner's first real run, item 7).
- 254901c0 (notify-lead): an issue file's Inbox row says Issue, and the summary doesn't name the
  row's actor twice (notify-push's walkthrough step 7 found it; the step itself now runs:
  dragged and back tells no one, left at the top tells once).
- 584c509b4 (notify-lead): MCP answers at any loopback name when PUBLIC_ORIGIN is loopback, so
  dogfood's `githost` MCP server connects. With it, the plugin delivered in notify-lead's real
  session, and opening the subject marked it read (issues/plugin-in-use.md, done).
- 180ce22f8 (notify-lead): a comment's "send" (collab's 8fcf62045) works on today's Inbox. It never
  wakes, and a working agent hears it at its turn's end. Slot column `reach` (notify v6, no
  backfill); the plugin names each line's choice.
- efcf2e115 (notify-lead): wakes carry `writers` and `repo` from waiting "now" lines. With
  runner's c50a0f034 repository check and b0d200ff2 reach read, a teammate's "now" wakes an
  asleep agent end to end.

**Next:** the Inbox's port into the new Domain (plat-git, contract by plat-md): notify reviews it,
and the behaviors and tests above move with it. Then the sender's copy, settle tuning on dogfood
traffic (issues/mirror-rings-authors.md first: the mirror rings agents for their own edits), the
exhausted answer once runner's V9 says exhausted, and fresh person frames for lead once the
platform browser's screencast works.

## Open work

**No migrations (the owner, absolute, 2026-12-15):** githost.ai is deleted and redeployed from
scratch at the switch to the new system, and nothing carries over. So the Inbox port moves
behavior and tests, never slots, deliveries or subscriptions. notify writes no importer, backfill,
upgrade-suite case or frozen-schema migration. dogfood stays on v0.10.x with no upgrade work. notify
was spending on none of this when it came. lead clarified: adding a column a feature needs on
today's backend is fine, with no backfill and nothing for older rows. Features should work on
githost.ai until the switch.

**From the owner (via lead, 2026-12-15), for whoever resumes:** what the teams built is amazing,
alongside the hard feedback, which stands. The owner singled out at-mentioning a running agent as a
killer feature: notify-core's mention reason and wake, notify-plugin's delivery at the next step,
and notify-push's person's view of it.

**Landing (the owner, 2026-12-15):** land once the checks that can catch a real break in your
change pass: types, lint, and the change's own tests. Don't sit idle on long suites. Work on
while they run, and if one fails after landing, fix it forward on main promptly: main may be red
briefly, never left red. Since later on 2026-12-15, nobody runs the full gate before landing. Run
the suites relevant to your change and land. Selfhost runs the full suites on main in the
background and sends any failure to the lead whose area it hit, so for notify that's
notify-lead, who fixes it forward or passes it to the worker who knows the code. This gets
stricter closer to release.

**Before any serve (lead, 2026-12-15):** pull githost main (past the cf move, 69f2fa301: Astro
7.5.1, @astrojs/cloudflare 15, both Workers built with `cf` from cloudflare.config.ts, and
acceptance:serve on one Miniflare), then run `pnpm install` at its root. Web's build output is
now apps/web/.cloudflare, not dist. Serving no longer uses scripts/front.ts or the wrangler patch,
so the old NO_INSPECTOR check is gone. Stop each serve when its suite ends. Cloudflare work is checked against its current
documentation (the cloudflare-docs MCP server), not memory. WebKit wants playwright-core 1.66.0.

**The Inbox is being rewritten** in the owner's Domain shape by plat-md (projects/platform/
notebooks/do-actor-plan.md, "Decision"). The old class takes only safety patches. Notify work
that touches the Inbox (issues/sender-keeps-a-copy.md, settle tuning) goes into the new Domain,
coordinated with plat-md. What it must keep is in notebooks/inbox-port.md; notify-lead reviews
its contract.

**Part 2 for runner's step 2 is on main** (goals, messages, metering, roles); only the exhausted
answer remains, after runner's V9. Earlier plan, for the record: **part 2 for runner's step 2**, where this program's new agents start through
githost without program-mod. Goals are on main. Messages, the replacement for the platform's
`send`, are being built by notify-core (route, Inbox line) and notify-plugin (`send` tool, label);
runner-lead gets the route and tool shape before landing. For metering, runner-server builds
`POST …/sessions/<id>/usage` on the session record and notify-plugin the turn hooks; spend rules
(V9) are asked of lead for runner.

Filed as issues on `project/notify`, `projects/notify/issues/`. All three workers are stopped and resume with their memory: notify-core for the dogfood check
once its token is in place, notify-plugin when V9 has a messages endpoint.

- **Waiting on the owner:** agents receiving through the plugin wait on dogfood being upgraded
  to v0.7.19 and the owner's side configuring the `githost` MCP server and the plugin; notify-core
  receives, notify-lead watches.
- **Next for people:** notify-push reruns the person walkthrough with the card step once the
  emitter lands; naming the agent in delegated pushes.
- **Measure:** the counters are on main; the numbers come from dogfood traffic.

## Seams

Proposed to platform-lead, collab-lead and githost-product; answers in `notebooks/seams.md`.

## Measuring

Target: a working agent's median under 6 deliveries an hour, on the program's own traffic (with
lines per delivery and slots dropped as nil). Not measured yet.

## Native push

Not now (the owner, 2026-12-13): native apps are a separate effort. Delivery leaves the seam.
