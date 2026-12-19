# machine-page: an agent's codespace, from its page (parity row #4)

*Status, updated in place. Notebook entries below, newest last.*

## Where it stands

**Merged to githost main: the page at 3e70a2d37c, its fixes and the file-digest check at 69c6dd13cb, and the
notice and Shell bar fixes at 7921889efb (December 18).** githost.ai runs 403172c620, which includes 69c6dd13cb, so
the deployed agent image checks uploads; 7921889efb goes out in the next deploy.

**Used on a test githost only.** Every walk ran signed in against a real githostd with a stand-in for the
Container. Looking at a real agent's codespace on githost.ai means running a real agent there on the owner's
Claude credential, which waits on the owner (as githost/githost#228 does). So it isn't looked at there yet, by
decision. If that changes, the states to look at, each at 390 and 1440 in light and dark: waking, running (the
folder), a file open, the Shell docked saying whom it acts as, a log followed, an upload refused as damaged.

**What the last walk showed** (GitHub run 50451760305, 46 pictures; `shots/` holds twelve):
- Every check passed but one: "it says it's waking while it waits". The stand-in woke within five seconds, before
  the walk's four pictures were taken. The waking page shows at once when pressed, and that check passed.
- The digest end to end. A damaged upload is refused 422 at the door and at the page, then sent again and kept. One
  damaged three times is said, and nothing is kept. A damaged read is read again; one damaged twice is said, not shown.
- Only a log says "writing now". Lately says what changed in the folder. The line at the top says only what's kept.
- The shell beside the files opens at the foot and takes less than half the screen, so the file stays readable.
- Waking says so as soon as it's pressed, and stops saying so after three minutes if the wake never comes.

**Suites:** web tests and types on the merge. Clippy and githostd's tests passed on the digest commits (GitHub run
50446153409) before they were put on current main; runner-lead agreed to the githostd part.

**Next:** whats-new's entry and guide (it says what was used on a test githost only); parity-audit has the row.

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

**Before merging a change to these pages:** the change gate doesn't run the web suite, so merge main into the branch and
run the touched pages' named web checks on GitHub too (away.ts with `WEB_ONLY` set to the checks' names), including the
pages that share a changed component: for the codespace, the agent page and its stream; for the repository's Agents
page, AgentStatus' other users (/agents, an organization's Agents tab). When the machine is loaded (`uptime` past about
60), merge with `node ../program/projects/platform/tools/land.ts --away` from the githost clone: it checks the exact
merged commit on GitHub and pushes only if that passes. It doesn't run tests/web, so the named web checks still come first.

## What it rests on that I haven't checked

- That the door behaves the same in a Container as natively on this machine (same code, other filesystem).
- That auth's refusal types are the ones `machine-view.ts`'s `refusalOf` reads; I read them from machines/2, not
  from auth today.
