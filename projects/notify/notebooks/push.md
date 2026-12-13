# Web Push: notebook

*notify-push. Newest round first.*

## Where it stands (2026-12-13)

- **githost `notify/webpush`** (gated, waiting on notify-lead's go): devices in the Inbox DO
  (aspect `push` v1: `devices`, `push_queue`), the VAPID + RFC 8291 sender, the queue per device
  and subject, the Inbox alarm's `push` pass, `/api/v3/user/push` routes, docs (`docs/api/push.md`,
  `docs/selfhost/push.md`), `scripts/vapid-keys.ts`, and the push-service stand-in
  (`tests/push/service.ts`).
- **githost `notify/web`** (stacked on it, in progress): the copy as design and brand signed it,
  brand's icons (proposal/brand-lead/pwa-icons ab794b25), the manifest (`display: standalone`, so iOS
  can push), the service worker (`apps/web/src/sw/sw.ts`, type-stripped to `/sw.js` by an Astro
  hook), `/settings/notifications` (This device island, Devices with test/edit/remove, Watching
  link), and renewing a subscription that the browser changes.
- **Next:** mutes (notify-lead, 2026-12-13: notify-push builds them; `isMuted(sql, key, repo)` for
  notify-core, plus a clear that calls their `dropSlot`), then wiring `queuePushes` into settle,
  whichever of notify-core and me lands second.

## Decisions

- **The handoff (agreed with notify-core).** Settle calls `queuePushes(sql, settled, now)` inside its
  own transaction (DO-local writes, no subrequest), then `retainBy(storage, "push", now)`. The Inbox
  alarm runs `retain("push", drainPushes)`. That gives one alarm, and the earliest due time wins.
- **Subrequests.** `BUDGET` is 16 per invocation, so pushes never go inline with settle. A drain
  turn makes at most `PUSH_PER_TURN` (8) fetches, one per push, and nothing else. When rows remain
  it asks for the alarm again at once, and each alarm is its own invocation. Past `PER_DEVICE` (3)
  subjects due for one device in a turn, that device gets one summary push instead. Devices are
  capped at 10 and queue rows at 50 per device.
- **Quiet hours hold, not drop.** A push settled in a device's quiet hours waits until they end,
  still one per subject (newer replaces older), and past 3 it becomes one summary. The Inbox has
  everything anyway. The drain checks quiet hours again at send time.
- **Read drops.** A queued row whose thread is read or done goes without sending.
- **Push services.** Only the vendors' hosts are allowed (fcm.googleapis.com,
  *.push.services.mozilla.com, *.push.apple.com, *.notify.windows.com), so a subscription can't
  point githost's fetch at an arbitrary host. `PUSH_ORIGINS` adds origins for tests and local serve.
- **Topic** = the first 32 base64url characters of SHA-256 of the slot key. The notification `tag`
  is the same value, so the tray also replaces per subject.
- **The channel seam.** `Address` is a union by kind (`webpush` today) and `CHANNELS[kind].send`
  makes one subrequest and returns `sent | gone | retry | refused`. APNs or FCM adds a kind and a
  sender. The queue, caps, quiet hours and page don't change.
- **The service worker is TypeScript.** It is a classic script (module service workers aren't in
  every browser), so it has no imports, and Node's `stripTypeScriptTypes` builds it. It narrows
  `globalThis` with a type guard rather than a cast.
- **Copy** (design-director wrote it, brand-lead reviewed it): title "atlas #12 <title>" with only
  the title cut, at 40. Body "why · what from a, b". Summary "7 updates". The `delegated` reason
  says "An agent you made" until the emitter names the agent: the delivery's actor is the
  delegator. Cases are in `apps/gateway/test/push-copy.test.ts`.

## Measured

- RFC 8291 §5's example: the encrypted body matches byte for byte. Round trips decrypt with an
  independent implementation, written from the RFC in the test.
- The stand-in checks TTL, Urgency, Topic, Content-Encoding, VAPID (`k` = the subscription's key,
  aud, exp ≤ 24 h, sub, and the ES256 signature), then decrypts.
- The cap: 10 devices × 20 subjects come to 10 summaries in turns of 8 and 2. Stand-in requests
  equal sends.

## What didn't work

- An auto-scheduled alarm raced `runDurableObjectAlarm` in the cap test (17 sends counted for one
  "turn"). That test now drives `drainPushes` directly with alarms off and the real channel wrapped
  in a counter.
- workers-types spells ECDH's `public` as `$public`. `ecdhWith()` builds the parameters without a
  literal's excess-property check rather than casting.
