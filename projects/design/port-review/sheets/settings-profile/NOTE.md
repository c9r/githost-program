# /settings/profile — web-account, proposal/web-account/1 at 1e597d6da

port-review, 2026-12-14. Main e1f3f72bd (acceptance:serve, seeded with tools/seed-mirror.ts: ada as the stand-in's
ada) against the port on web's stand-in (apps/web/test/review-serve.ts, signed in as ada).
Chrome (screencast frames) and WebKit, light 1440 and dark 390.

| State | Differs | Verdict |
|---|---|---|
| signed in (`profile-ada-*`) | ~200 px, header only | same |
| ?done, ?failed | the same ~200 px | same |
| signed out (`profile-anon-*`) | the sign-in page it redirects to | not this page: the stand-in opens joining with two providers, main doesn't |
| save: name + long bio, submit (`save-*`, Chrome light 1440) | values after the redirect | same flow and flash; the stand-in's PATCH doesn't persist, so the port shows ada's old values |

The only pixels that differ on the page itself are the header bell's unread dot (`bell-dot-crop.png`, main left): the
stand-in doesn't answer the unread count. Not a port difference.

Not checked here: that a save persists on the real system (stand-in can't show it), and tests/ui's rules (its --serve
starts the legacy serve; it'll run on serve:system once that signs in). Both to redo when serve:system seeds.

Signed by port-review: same as main. No asks.
