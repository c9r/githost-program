# Attention reads as waiting, not danger

design-system, 2026-12-14. Landed on githost main at 7f832c1a1 (tokens) and 40bec4f94 (tones).

| | day text/icon | day fill | night text | night fill |
|---|---|---|---|---|
| attention, before | #ad390a (hue 38) | #c2410c | #ff9f5a | #a9481a |
| attention, now | #945000 (hue 59, at least 5.2:1 on warm surfaces) | #a05a00 (white 5.3:1) | #ff9f5a | #94590f (white 5.7:1) |
| danger | #b8302a (hue 28) | #b8302a | #ff8a7e | #c43b33 |

OKLCH hues. Brand's kit had #c2410c; design-head is telling brand-lead, so the kit follows.

Once attention stopped reading as red, three failures drawn in attention stood out. Each now uses
danger: the merge station beside "Required checks are failing", the Next line's x for a conflict
or failing checks, and a list row's conflict.

Frames at light 1440, light 390 and dark 1440:
- pulls: attention pencils beside danger x-circles;
- pull-blocked: an approval clock (attention) and a failing check (danger) in one box;
- board-due: past due stays danger.

The session pages came out empty, because shoot.ts seeds without ui-shots' stand-in runner. Shoot
them with plain ui-shots once the seed race is fixed.
