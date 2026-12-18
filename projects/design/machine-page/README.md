# machine-page: an agent's codespace, from its page (parity row #4)

*Status, updated in place. Notebook entries below, newest last.*

## Where it stands

**Landed on githost main at 3e70a2d37c; not yet looked at signed in, so not done.** It's the codespace page from
`proposal/machines/2` (and /1), ported onto today's main and judged against the redesigned agent page.

**Suites:** `away.ts --all` (GitHub run 50198748668) ran on the commit before the last rebase, and wasn't all green.
Passed: engine, test:web, cargo, the API group, repo shard 1. Failed:
- web unit: the parity record's line anchors, the same 14 lines on main without this change;
- repo shard 2: an agent-listing test main has since fixed (23d2492b3e);
- test:system: the reclaim tests (kept tips), which also failed in two other runs of the same hour (50198562102,
  50198451792). Not traced to a cause, and not run on main alone.

**Two defects found by reading, fixed on githost `proposal/machine-page/3` (on design's train), not on main yet:**
- *An agent on someone's own computer.* The agent page offered its codespace, and the codespace page told the agent's
  owner it wasn't theirs to open, because the runner's queue answers 404 for a computer. The queue now answers auth
  409 `own-computer`, the page says the files are on that computer, and the button is left out where the owner's
  runner list names the runner (the list holds computers only, so a container is never in it).
- *"Tell it…" after putting a file in.* It linked to a write box the agent page no longer has, and nothing on main
  read its `?draft=`. WriteBox takes an optional `draft` (agent-page agreed), and the link is `?draft=…#write`.

**Next:** look at the page signed in, with both fixes, at 390 and 1440, light and dark; fix forward what looking
finds; land once WriteBox is on main; then send design-chief and parity-audit the SHA and shots.

- **The way in:** "Open its codespace" in AgentHeader's `acts` slot beside Change goal (agent-page agreed, and keeps
  that slot for it). Shown to a signed-in person who may steer the agent, not revoked or stopped, while it has a
  session running or asleep.
- **The page:** `/agents/<owner>/<name>/codespace`, the island `islands/Machine.tsx` (folder, Lately, files,
  Markdown, a log that follows, put in and take out) and `islands/MachineShell.tsx` (xterm.js shells, one
  WebSocket each). All of it through `/-/machine/<op>`, already on main.
- **Visits on the stream:** the timeline reads acts of chosen `what`s (`what=machine`), which machines/2 added to
  repo; profile.ts reads them folded into visits, and Stream.astro shows one quiet line per visit, with its times.

## Decisions, and why

- **Kept machines/2's page, not redrawn.** It was drawn and signed (projects/design/machines), and the agent page's
  redesign kept a slot for it. What didn't hold up, I changed:
  - The folder was `role="tree"` with no arrow-key handling, so a screen reader announced a tree that didn't
    behave as one. It's now a nested list of buttons, each folder's with `aria-expanded` (the disclosure
    pattern), with the selected file marked `aria-current`.
  - The terminal's colors read the tokens with `getPropertyValue`. Our tokens are `light-dark(…)`, which only a
    property resolves, so xterm got strings it couldn't use. Each is now read through a probe's `color`.
  - Waking showed three steps that ticked over on a timer, not on anything the machine said. It now says only
    what's true: the time so far, and that it asks again every few seconds.
  - The shell's title said "bash". The door opens the agent's login shell, which may not be bash. It says the
    agent's name.
  - `machine.css` was imported into `global.css`, so every page carried 850 lines for one page. The codespace page
    imports it itself.
- **Content-Digest stays in the island, and isn't carried by the chain.** The island sends and checks RFC 9530
  digests. Main's relay drops the header, so reads pass unchecked and writes aren't refused. Carrying it is row 2's
  work (plat-codespaces/4, platform). Nothing breaks either way.
- **The visit line gives its window** ("from 10:02 to 10:14 AM"), not only its length: a shell there acts with the
  agent's own token, so a reader needs the times to tell the visit's acts from the agent's (rev-auth, in the
  machines notes).

## How to look at it whole

No Container runs locally, so nothing reaches a door through the real chain. `tools/door-proxy.ts` serves a local
githost and answers `/-/machine/*` from a real githostd door on a real folder (githost's
`crates/githostd/examples/door.rs`). The page, the island, the files, the log and the shell are all real; only
auth's decision and the relay between are skipped. The seeded team runs on a computer ("studio"), so no agent there
has a codespace until its session's runner, in a copy of the seeded state, is an id the owner's list doesn't hold. `REFUSE=403:machine-login-person-only` and the like show the
refusals.

## What it rests on that I haven't checked

- That the door behaves the same in a Container as natively on this machine (same code, other filesystem).
- That auth's refusal types are the ones `machine-view.ts`'s `refusalOf` reads; I read them from machines/2, not
  from auth today.
