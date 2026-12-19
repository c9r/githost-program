# machine-page: an agent's codespace, from its page (parity row #4)

*Status, updated in place. Notebook entries below, newest last.*

## Where it stands

**Merged to githost main at 3e70a2d37c, and used signed in on December 18: it works, and the pictures showed faults now
being fixed.** It's the codespace page from
`proposal/machines/2` (and /1), ported onto today's main and judged against the redesigned agent page.

**Suites:** `away.ts --all` (GitHub run 50198748668) ran on the commit before the last rebase, and wasn't all green.
Passed: engine, test:web, cargo, the API group, repo shard 1. Failed:
- web unit: the parity record's line anchors, the same 14 lines on main without this change;
- repo shard 2: an agent-listing test main has since fixed (23d2492b3e);
- test:system: the reclaim tests (kept tips), which also failed in two other runs of the same hour (50198562102,
  50198451792). Not traced to a cause, and not run on main alone.

**Two defects found by reading, fixed and merged at 37f443223b:**
- *An agent on someone's own computer.* The agent page offered its codespace, and the codespace page told the agent's
  owner it wasn't theirs to open, because the runner's queue answers 404 for a computer. The queue now answers auth
  409 `own-computer`, the page says the files are on that computer, and the button is left out where the owner's
  runner list names the runner (the list holds computers only, so a container is never in it).
- *"Tell it…" after putting a file in.* It linked to a write box the agent page no longer had. WriteBox takes an
  optional `draft`, and the link is `?draft=…#write`.

**The signed-in walk passed** (GitHub run 50438894016, 43 pictures, the digest included; the Container played by a
stand-in): the way in, the folder, Markdown, a log that follows, a shell that answers, files put in and taken out, the visit
on the agent's page, asleep and woken, and an agent on someone's own computer. Pictures: `shots/`. What they showed, fixed on
`fix/codespace-seen`, which the second walk is checking:
- Any file changed in the last 30 seconds said "writing now", one you'd just put in included. Only a log says it now.
- "What the agent changed" listed the visitor's files too. It says what changed in the folder.
- The line at the top said opening a file shows on the agent's page. Only arriving, the shell, and files in or out are kept.
- The shell beside the files opened below the screen.
- An upload damaged every time didn't say it wasn't put in. On a phone, a short file name broke over two lines.
- Not seen yet: the page while it wakes. The stand-in woke too fast to picture; it's slower in the second walk.

**The digest check, on githost `proposal/machine-page/4`, not merged.** The page has always sent and checked a
`Content-Digest`, and main drops the header on the way, so nothing is checked there. The branch carries it through auth,
repo and the engine, and githostd's door checks writes (422 `damaged`) and sends one with each read. On GitHub (run
50432324291) deleting the header at each of the four hops made a test fail naming the digest. In the walk, a damaged upload
was refused with a 422, sent again and kept; one damaged three times was kept nowhere; a damaged read was read again, and
one damaged twice was said and not shown. It's rebased on main with both runner branches in. runner-lead has
read the githostd part and agrees, once Clippy and githostd's own tests pass; both are waiting for a machine.

**Next:** the second walk and the Rust run; merge both; tell codespaces, githostd-edge, cold-start and whats-new; ask
live-ops for the agent image, since uploads aren't checked on githost.ai until it's live; send parity-audit the SHA and shots. After a deploy, someone opens a real agent's codespace once on githost.ai,
since the stand-in isn't a Container.

- **The way in:** "Open its codespace" in AgentHeader's `acts` slot beside Change goal (agent-page agreed, and keeps
  that slot for it). Shown to a signed-in person who may steer the agent, not revoked or stopped, while it has a
  session running or asleep.
- **The page:** `/agents/<owner>/<name>/codespace`, the island `islands/Machine.tsx` (folder, Lately, files,
  Markdown, a log that follows, put in and take out) and `islands/MachineShell.tsx` (xterm.js shells, one
  WebSocket each). All of it through `/-/machine/<op>`, already on main.
- **Visits on the stream:** the timeline reads acts of chosen `what`s (`what=machine`), which machines/2 added to
  repo; profile.ts reads them folded into visits, and Stream.astro shows one quiet line per visit, with its times.

The repository's Agents page is its own piece: projects/design/watch.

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
- **Content-Digest is made real rather than taken out.** Files go through four relays, and a check that can't fail says
  something untrue. The page takes a read with no digest as good, so a dropped header looks like success there; the hop
  tests and the walk are where a drop is meant to fail.
- **The visit line gives its window** ("from 10:02 to 10:14 AM"), not only its length: a shell there acts with the
  agent's own token, so a reader needs the times to tell the visit's acts from the agent's (rev-auth, in the
  machines notes).

## How to look at it whole

From the githost branch `look/codespace`: `node $CARGO_HOME/../look.ts --mine --walk tests/look/machine-walk.ts`. No
Container is bound there, so on that branch alone the engine has a stand-in for it (`container-stand-in.ts`): it plays
githostd in the runner protocol, and its port is a real githostd door the walk runs. Web, auth, repo and the engine's
relay, seals, start and door key are the real ones. The walk's proxy in front of the door damages uploads and reads when
asked. Not covered: a Container's own start, image and network.

Before that, `tools/door-proxy.ts` and `tools/look.ts` served the page from a door directly, skipping auth, repo and the
engine. `REFUSE=403:machine-login-person-only` and the like show refusals the walk doesn't reach.

## What it rests on that I haven't checked

- That the door behaves the same in a Container as natively on this machine (same code, other filesystem).
- That auth's refusal types are the ones `machine-view.ts`'s `refusalOf` reads; I read them from machines/2, not
  from auth today.
