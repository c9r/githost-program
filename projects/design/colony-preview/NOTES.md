# Colony preview: notes

**Stopped at the owner's decision, 2026-12-12.** From the kit board (brand's D11), the owner decided the colony doesn't fit the tool and the serif wordmark doesn't work. design-director stopped the preview before any githost code was written. There are no frames and no githost branch: the branch had no commits beyond its base (proposal/design-system/8), so it wasn't pushed.

*colony-preview, 2026-12-12.*

## What was planned

The brief: port the Longroom colony kit (project/brand, `projects/brand/longroom/room/kit/`) onto the softened UI of design-system/8 as a preview. That meant six pages (front page, Record home, Overview, PR, repository list, an agent's page), day and night, at 1440 and 390, plus an Instrument Sans variant of the PR page and Record home. The decisions behind it are in the brief and in PLAN.md, "When Longroom comes in".

## What reading the kit turned up, for whoever revisits an identity port

- **The kit is cleanly portable.** `colony.ts` is pure and has no dependencies, and gives the same output on the server and in the client, so it adds no subrequests. A hero is about 28 to 31 KB gzipped, so it would only go on the front page. Repeated avatars should be served as immutable icon URLs rather than inlined.
- **Its tokens map almost one-to-one onto warmth's roles:** accent-action/accent-follow, attention, person/agent with their `-ink` variants, and ground versus creature-ground. Whatever identity comes next, cutting its tokens by those same roles keeps the port a re-tint. That is the part worth keeping.
- **Day amber is 2.1:1 on white.** Any warm-orange accent forces the action/follow split, so a future identity with a light warm accent needs it too.
- **D11's header shows the current tab's line in follow (glass) by day,** which matches the brief. The older D2 board showed it in lamp.
- **The kit's `tokens.css` themes by `prefers-color-scheme` plus `data-theme`.** githost's own theme switch would need to drive `.cl-day`/`.cl-night`, so both stills render and CSS picks one.

## Cleanup

No Rust target, test instance or shot cache was created. The working copy of the kit outside the repositories was deleted.
