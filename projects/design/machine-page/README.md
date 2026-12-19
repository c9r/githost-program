# machine-page: an agent's codespace, from its page (parity row #4)

*Status, updated in place. Notebook entries below, newest last.*

## Where it stands

Porting the codespace page from githost `proposal/machines/2` (and /1) onto today's main, judged against the redesigned
agent page. Not landed yet. Paused 2026-12-18 on design-chief's word (usage limit); this row is behind the first two groups.

**Where the work is:** githost `proposal/machine-page/1` (3 commits on main as of 1c5f4a50e1). The first gate run
found my bug (the agent page read its stop before declaring it, so every agent page 500'd) and a missing `what: []`
in api's REST timeline; both fixed in the third commit. `away.ts --all` on that commit was queued on GitHub when
paused (run 50198748668); not yet seen green. The gate's gh and api/2 reds looked like others' (device flow,
CI/CODEOWNERS), to confirm against main.

**Next:** see the suites green; serve it (`PORT=8947 pnpm demo:team $TMPDIR/team`), run the door and
`tools/door-proxy.ts` on a folder, shoot with `tools/look.ts` at 390 and 1440, light and dark; fix what looking
finds; land on main; send design-chief and parity-audit the SHA and shots.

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
auth's decision and the relay between are skipped. `REFUSE=403:machine-login-person-only` and the like show the
refusals.

## What it rests on that I haven't checked

- That the door behaves the same in a Container as natively on this machine (same code, other filesystem).
- That auth's refusal types are the ones `machine-view.ts`'s `refusalOf` reads; I read them from machines/2, not
  from auth today.
