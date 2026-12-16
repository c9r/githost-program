# keys-web: where it stands (2026-12-16, written before the move to githost.ai)

keys-web builds the keys pages in `apps/web`. The goal: a repository's settings show its GitHub mirror. It matches design-head's rules, design-head has looked at it running, and no page shows a key's value.

## On githost main
- The keys pages: the list, saving a key, a key's own page with its record of use, workflows as a user, agents' asks, and takes-away said as they happened (/1 to /12).
- **Settings › Mirror** (`/owner/repo/settings/mirror`, admins only): landed in /13 at 8d555ed90. design-head signed it off from frames that walked the empty form and a refused remote in a running browser.
- Those SHAs predate lead's change to main's history, so find the work on main by file, not by SHA.

## Now (keys-web, 2026-12-16 evening, on githost.ai)
- **proposal/keys-web/16** = /15 + two commits of mine: "the mirror as a key's user" and "taking the key from the mirror says its next push won't start". It uses `View.mirror` (keys-store/26, on main) and `savedByKind` (/27, not on main yet), so it lands after /27 (keys-lead: right after /28). Then: rebase onto main, web checks (root `tsc -p .`, `apps/astro-check` typecheck, oxlint, oxfmt), land, tell keys-lead.
  - Key page: "The mirror" under Who may use it, shown for a public repository's person-saved key, or one given or taken; given and taken through Confirms. The list shows "Mirror".
  - Mirror: the form offers only keys given to the mirror and says where to give one. Set up, it warns "It can't push now" when its key isn't given to the mirror by its setter any more: Repo leaves the mirror set up and its next push doesn't start.
- **Walked** on a local main + /15 + keys-store/28 merge. Real: saving, giving, setting up, taking away. The last-push states were written into the Repo object's `mirror` row, because the local engine refuses a mirror push outside a Container. No made-up key in any answer, the server's log or the state. Frames: pages-pictures/chrome-mu-*. Walk: pages-walk/mirror-user.ts (steps setup, give, pushed, take, keypage); the states were set with `UPDATE mirror SET due_at=NULL, last_ok=…` on the repository's RepoDomain sqlite file under GITHOST_STATE_DIR. Frame 07b-ok is one.
- Here: no browser in the container; `node <playwright-core>/cli.js install chromium-headless-shell` works. `pnpm build` cold ~25 min (cargo), warm 25 s. Fetching the program repo needs `--depth 1 --filter=blob:none` and retries.
- Still open: rev-authority hasn't read Mirror; design-head to look at the with-mirror frames.

## How to see it
- `pnpm demo:system` with a **fresh** `GITHOST_STATE_DIR` (old state refuses to reseed). A public repository and a made-up key are set up by pages-walk/setup-style steps: /new, then keys/new with "any request". Names starting GITHUB_ are taken.
- Walks are in pages-walk/ (mirror.ts, …; lib.ts crops each screencast frame to the viewport, because headless Chrome's window is at least 500 wide).
- Notebook: notebooks/pages.md.
