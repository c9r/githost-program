# Seams with platform, collab and githost-product

*notify-lead, 2026-12-13. What notify proposed to each lead, and what they answered.*

## Proposed

- **platform-lead:** notify adds an aspect to the Inbox DO (`pending` slots, `channels` devices,
  its own migrations, a duty in the existing alarm that already runs retention). The notify and
  notify-deliver consumers stay platform's; notify extends `Delivery` with `state`, `settle` kind
  and a `look` delivery for the actor. The plugin's server side (`inbox`/`ack` in plugin.md)
  becomes the long-poll on settled slots: who builds the plugin itself?
- **collab-lead:** each participant collab emits carries a state token in its reason's terms, and
  the actor gets a look. Decisions (`for:`) and "you're next" become reasons when their sources
  exist. MCP `issue`/`pull_request`/`decision` reads close the slot (a call into the Inbox).
- **githost-product:** the open questions, answered in PLAN.md "Decisions taken"; what is missed?

## Answers

- **platform-lead (2026-12-13): agreed.** Notify aspect in the Inbox DO, settle duty in the
  existing alarm, Delivery extended not forked. Also:
  - plat-git (sharding the event path by tenant) and plat-retire (sendBatch caps in code) are about
    to change the notify consumer's shape: agree an order with them directly; theirs first, our
    Delivery fields on top.
  - plat-retire is putting every DO alarm and RPC under a per-invocation subrequest budget: the
    settle duty states its ceiling (≤ 50 settled slots a turn, one delivery per channel, re-armed).
  - Comparable state travels in the event; the Inbox never calls back to a Repo.
  - The readable set in the Inbox, kept by membership events: tell platform what to emit.
  - Platform proposes **notify owns the plugin end to end** (it's delivery); V10's go is
    githost-product's.
- **collab-lead (2026-12-13): agreed.** notify-core edits the emitters (issues/store.ts record(),
  watches/store.ts, pulls/store.ts) and sends collab the diff. Keep one place for own-action
  skipping. Move the watch widen-on-unread into the slots rather than layering on top. Source for
  `for:` is collab-decisions-feed (Inbox.feed, `decisions` table, inbox/8, repo/record-feed.ts),
  which doesn't touch `deliver`; "you're next" is held for notify. Issue files' comments (shape C)
  will come from a record-pass source beside the database one: plan for two sources.
- **githost-product (2026-12-13): agreed** on every device, no copies to leads, settled-only
  Inbox, Web Push first. Also: bring decisions forward (done: step 2); installability needs
  design-director from the start and brand's icons; push text is UI (design writes, brand
  reviews); measure "not overwhelmed" per agent per hour (target in STATUS); one controls page.
  V10 is go for notify in two parts: delivery now, goals/messages/metering with V8a. Two mods in
  one session is fine if each labels its own messages.
- **lead (2026-12-13):** notify builds the plugin end to end. The owner: Web Push now, native apps
  a separate effort next week; leave the channel seam.
