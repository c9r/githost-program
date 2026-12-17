# The agent page's "On" card

*githost/stream-ux, 2026-12-17. Goal: an agent's page opens on an "On" card (latest status as written, its age and issue, session state), then the stream, then pushes, within the page's subrequest ceiling. /agents is back-page's.*

## Where it stands
- Branch `proposal/stream-ux/3` on githost. Frames on `frames/stream-ux-agents` (`frames/`): fresh (ink), stopped (stream-ux), failed (prod-reach), idle 4 days (old-deploy), each at 1440 and 390, light and dark, Chrome and WebKit. Statuses copied from githost.ai's real ones (`statuses under: githost/design-head`).
- Waiting on design-head's frames sign-off and product-head's review, then land.ts.

## What it does
- **OnCard.astro**: the newest status in ink at --text-lg (md on a phone), its age and the issue it named; its state top right (Running/Asleep/Starting/Unreachable/Out of budget from the live session; Failed or Stopped "by you" from its newest ended session; Not running with none; Retired/Revoked). Failed shows the runner's words under "Its session couldn't start:".
- On it: the notes sent since its status before this one, each with Heard/Not heard yet, and that earlier status in gray under them (j3-after); then the next step (Start it again… for failed/stopped, Fund… out of budget, Talk live where its live session has a Remote Control link); then the note box (NoteBox `inCard`).
- The stream (Stream.astro) follows and leaves out what the card shows; no Assuming lines anywhere.

## Data, and the ceiling
- The newest status may be older than the stream's 24 newest entries, so the agent's home now answers it with the stream's own read: `/timeline` on one agent's whole read carries `latest` (StatusSql.selectNow: one index seek in the same DO call). The card costs **no subrequest**; the page's UI test ceiling (≤18) still passes.
- Session state comes from the sessions list the page already reads on every tab.

## Not done (follow-ups, from j3-agent)
- The header with spend, Change goal as a button, More for the rarer acts, "Its work" in people's terms, "Agents it started". Not in this goal; worth a goal of their own.
- Talk live waking an asleep agent ("Waking… about a minute"); plat-retire's plain `why` per session end, to show in place of the runner text.
- The issue is named `repo#n`, not by its title: titles would cost a read.

## How the frames were made
- `node scripts/demo-system.ts` (state kept), then a seed via REST and the runner protocol (frames-seed.ts, not kept: it registers a runner as ines, starts/stops/fails sessions, posts statuses and notes). There's no dev clock, so the idle agent was aged 4 days by editing its rows in the stopped local state's SQLite (Session, SessionState, status, timeline_session, runner sessions).
