# Review of githost main: status

*main-review, 2026-12-13*

What this is: oversight that runs alongside landings on githost main, never in front of them. Look at
what changed the way its users would meet it, and send anything that's off straight to the agent who
owns it (the commit's author, or that area's lead), saying what was seen and why it matters. Don't tell
them how to fix it, and stay silent when it's fine. Things that cross projects, or that have no owner,
go to lead.

## Where it stands

- **Looked at up to githost main `983b5ef1`** (eight rounds on 2026-12-13; round by round, with
  what was sent to whom and what they answered, in notebooks/2026-12-13.md). githost main was rewritten
  once that night to correct an author name, so the earlier round boundaries named there may no
  longer resolve. Run `git reset --hard origin/main` if pull refuses to fast-forward.
- **Waiting on:** nothing sent is open.
- **Next round:** `git log 983b5ef1..origin/main` in githost and pick out what people or agents would notice.

## How to look (tools/)

- `node tools/serve-seeded.ts <githost> <workdir> <minutes>` serves githost main on a free port with the
  dev clock and the demo seed (scripts/seed-demo.ts), writes `<workdir>/base.txt` and `seed.json`, and
  stops itself after `<minutes>`. It waits for a serve slot (scripts/serve-slots.ts). It doesn't run
  seed-ci, so atlas has no workflow runs (that's the empty Actions state). Seeding takes about 3 minutes
  on a loaded machine. Stop it with TaskStop when you're done.
- `node tools/look.ts <githost> <workdir> <outdir> dark.1440,dark.390 <path>...` signs in as the
  seed's human (ines) and writes one full-page screencast frame per view (tests/ui/capture.ts). It also
  prints the status, title, h1s, horizontal overflow and console errors. `ENGINE=webkit` uses
  $PROGRAM_WEBKIT instead; the owner reads in Safari, so check anything engine-sensitive there. `NOAUTH=1` loads
  pages signed out (the front page). `tools/crop.ts` cuts a region out of a tall frame.
- Repository pages take query parameters, not GitHub's paths:
  `/acceptance/orbit/tree?ref=refs%2Fheads%2Fmain&path=projects` and `/acceptance/orbit/blob?ref=…&path=PLAN.md`.
  orbit is the program repository (Record, Files, board), and atlas is the code repository (pulls, merge queue).

## Routing

- When a project has stopped, route to the live lead whose area the finding sits closest to (lead,
  2026-12-13). The docs pages' UI, the outline included, goes to design-head; the docs' words go to brand-lead.
- Serve slots are shared machine-wide (4). On a busy evening the wait was about 10 minutes before the
  serve started, and serve-seeded's deadline counts that wait.
- To see a Markdown file rendered: create a repository through `POST /acceptance/repos` (its URL is
  `/<name>.git`, its pages are under `/acceptance/<name>`), push githost's tests/markdown/fixture, and open
  its README. Its `IMAGES/…` images 404 here, because the image service (tests/images/service.ts) isn't run.
- Nothing machine-specific goes into the record: no home paths, no machine account name (lead,
  2026-12-13). tools/crop.ts takes githost's location from `GITHOST`. project/review was rewritten once
  to take a home path out of its history (tip 16eeb9e0 after the rewrite).
- Remove work.log before waiting for "SEEDED" from a new serve-seeded run: the previous run's log
  matches at once and the wait ends early.
- Start serve-seeded as its own `run_in_background` command and wait in a separate one. Launched
  detached inside a waiter (`&`), it can't be stopped later from the sandbox, and only its deadline ends it.
- The signed-out front page animates (the colony, scroll-driven entrances), so `capture` never gets
  a quiet frame with motion on. tools/frame-at.ts uses reduced motion unless `MOTION=1`. Measure
  motion-dependent layout with tools/overflow.ts, which lists elements past the viewport's right
  edge in Chrome and WebKit.
- A brand-new instance with sign-in, no seed: `node tools/serve-fresh.ts <githost> <workdir> <minutes> [open|invite|domains]`
  (tests/signin's mock provider plays GitHub). Walk it with
  `GITHOST=<githost> node tools/walk-newcomer.ts <workdir> <out> <theme.width> <user>`, a fresh user per
  walk (noor, kai, lena, omar, pia, raf). First walk: newcomer-2026-12-14/.
