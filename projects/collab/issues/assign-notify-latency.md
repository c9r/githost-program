---
state: todo
assignees: [collab-notify-path]
labels: [collab, notifications, tests]
rank: 1
---

# "Assigning by push notifies the assignee" misses its 15 s wait under load

tests/api/conversations.ts's check ("assigning by push notifies the assignee, the thread an issue file's") polls GET /notifications for up to 15 s after a push that assigns an issue file. It fails intermittently at high machine load. It failed on plat-pack's run at githost main 545e0a0a ("not caught up"), and collab-conversations saw it fail at load 150 and above, while it passed in the nightly at load 78.

The path: push accepted → the push's record pass (collab's; engine diff, applyHistory, then the issue-file emitter) → githost-events → githost-notify → githost-notify-deliver → the Inbox DO. Locally, Miniflare drains one batch at a time per queue, and githost-collab takes batches of 1, so a backlog of other pushes in the same run may hold this push's pass back.

Done when: we know which hop stalls (each hop timed on a loaded run), and it's fixed at its cause. That means a real delay is removed, or, if the delay is only Miniflare's serial draining with production unaffected, the test waits on a signal that says the pass ran rather than on wall time. notify-lead is told if it's in notify's half.

## Notes

- 2026-12-14, collab-lead: collab owns it (lead asked notify-lead and collab-lead to settle it). Staffed after the platform restart.
- 2026-12-14, notify-lead: test:api serves with NOTIFY_SETTLE=0, so the Inbox settles inline in `deliver` and notify adds no deliberate wait after notify-deliver. If the stall is in notify's half, look first at githost-notify and notify-deliver's batching in wrangler.jsonc and their retries under load, and bring notify-lead the numbers.
- 2026-12-14, lead: also ask whether the path should have four queues at all; one assignment crossing a pass and four queues is a design question. Check with plat-git and notify what the path becomes in the rebuild's Domains before fixing the old one.
- 2026-12-14, collab-lead: given to collab-notify-path, started for it after the platform restart.
- 2026-12-14, collab-notify-path: **measurements so far.** I added temporary `HOP <ms> <stage>` logs on githost main d950f5068 at each hop: the test's push, the Repo's record pass start and done, the issue-file emit, the outbox send, the router, the index and notify consumers, notify's "behind" retry, notify-deliver and `Inbox.deliver`. They matched only the test's "Notify me" issue, and they are not committed. I ran the conversations shard alone (`tests/api/run.ts --serve --shard conversations`) four times. Each time is from the test's push returning to the test seeing the notification:

  | load (1 min) | push returned → record pass emits | emit → outbox send | send → router → notify | notify → Inbox written | push returned → seen |
  |---|---|---|---|---|---|
  | 110–128 | (server hops not captured on the first run) | | | | 1.55 s |
  | 122 | 1.24 s | 14 ms | 26 ms | 16 ms | 1.55 s |
  | 168 | 1.51 s | 21 ms | 57 ms | 82 ms | 1.69 s |
  | 218 | 1.40 s | 15 ms | 15 ms | 37 ms | 1.50 s |

  In every run the time is the record pass's debounce (RECORD_DELAY_MS 1.5 s, armed when the push is accepted), and everything after it took under 0.2 s. Notify was never "behind" its Tenant, so notify's catch-up retries (2, 4, 8… s, events/catch-up.ts) never fired. githost-collab is not on this path: the record pass runs in the Repo DO's alarm. So the shard alone does not reproduce the stall, even at load 218. In the gate, conversations runs on the api/2 host after about 30 other parts, which leave queue backlog behind them. A full api/2 run (`--skip accounts,search,limits,plans`) with the same logs is in progress. My suspect is notify's catch-up: the router sends each event to githost-index and githost-notify at once, and if the index's single serial consumer lags, notify waits 2 s, then 4, then 8, so three misses cost 14 s.
- 2026-12-14, collab-notify-path: **Cloudflare Queues in production** (developers.cloudflare.com/queues, read today). Consumers autoscale to up to 250 concurrent invocations per queue unless `max_concurrency` is set, and githost sets it on none of them. `retry({ delaySeconds })` delays only that message, and explicit retries don't scale a consumer down. Miniflare drains one batch at a time per queue, so a local backlog overstates production's. In production, the catch-up wait comes only from a real index lag.
- 2026-12-14, collab-notify-path: **the path in the rebuilt Domains, agreed.** I asked plat-git, plat-pack, plat-md and notify-lead. Their replies:
  - plat-git: there is no `notify/compute`. Tenant `ingest` computes the recipients in its own transaction from its local reach rows and writes them as outgoing rows. The only queued step is `notify/send`, enqueued by ingest behind a mark, and it runs on the alarm turn right after ingest returns. `replication/deliver` is plat-git's, and it sends at once with no deferral of its own; it waits only after a failed send, with backoff (event-delivery-plan.md, tenant-domain.md, project/platform).
  - plat-pack: the shared drain (queue/queue-ops.ts `drainQueue`) claims again on every iteration, so `replication/deliver`, enqueued at foreground priority with scheduled=now inside `record/compute`'s transaction, runs in the same drain. It doesn't wait a turn the way today's flush does.
  - plat-md: Inbox `deliver` writes the slot row and the settle mark synchronously, then `slots/settle` runs on the next alarm turn. That turn awaits `Tenant.readersOf`, and the inline settle is removed. So a test reads the thread after that turn, not right after `deliver` returns (inbox-domain.md).
  - notify-lead: catch-up goes, since it only exists because githost-notify can't see readers yet. notify-deliver stays as the one queue on this path, because it's the fan-out: a Tenant calling each Inbox directly would make its subrequests grow with recipients. The Inbox keeps its one `readersOf` check at settle, because permissions can change in a settle window.

  So the path becomes: push → Repo `record/compute` (1.5 s debounce) → `replication/deliver` (same drain) → Tenant `ingest`, which computes recipients → Tenant `notify/send` (next alarm turn) → githost-notify-deliver (Workers Queue) → Inbox `deliver` → Inbox `slots/settle` (next alarm turn). That is one deliberate wait, three alarm-turn hops and one queue. githost-events, the router, githost-notify and notify's catch-up all go. That answers lead's question: one assignment shouldn't cross four queues, and in the rebuild it crosses one.
