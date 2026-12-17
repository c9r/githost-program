# Roadmap frames, round 1 (roadmap-ux, 2026-12-14)

githost `proposal/roadmap-ux/1`, on projects-ux's board branch. Seeded with
`scripts/seed-demo.ts` (orbit), whose issues now carry `start` and `due`; "today" is the seed's Dec 15.
Each file is `<engine>.<width>.<theme>.<what>.png`. Chrome frames are screencast frames (tests/ui/capture.ts).

- `*.1440.light.roadmap`: grouped by goal (the default). Reverse geocoding GA heads its group with its children's
  span and its milestone; the ruler carries the milestone ("1 late") and Today in clay. Warm the tile cache ends
  after GA's date: attention cap. Write the launch note is past due: attention cap. Rate-limit has only `due`, so
  its bar fades in. Diacritics has no dates, so it's folded into "2 not scheduled" with one more.
- `*.390.dark.roadmap`: the phone agenda: this month's work in date order, Today as a divider, GA as a milestone
  divider with 1/7 and 1 late, earlier work and the unscheduled folded.
- `*.1440.light.quarter`, `*.1440.dark.year`: the other zooms.
- `chrome.1440.light.popover`: pressing a bar opens its dates (one commit).
- `*.1440.light.keyboard`: Space lifted a bar and → moved it three days; the read-out says the new dates.
- `*.1440.light.drag`: a bar mid-drag, with its read-out.
- `chrome.1440.light.undated`: the "not scheduled" rows open, each with Schedule.
- `chrome.390.dark.sheet`: the dates as a bottom sheet on a phone.

Known in these frames, fixed since (in 109a2c9f3, not reshot): the phone's layout switch was taller than the
picker, and the phone showed the timeline's window caption and Today, which mean nothing in the agenda.
WebKit's popover, undated and sheet frames weren't taken (the script's click timed out in WebKit; next round).
