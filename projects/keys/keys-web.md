# keys-web: where it stands (2026-12-16, written before the move to githost.ai)

keys-web builds the keys pages in `apps/web`. The goal: a repository's settings show its GitHub mirror. It matches design-head's rules, design-head has looked at it running, and no page shows a key's value.

## On githost main
- The keys pages: the list, saving a key, a key's own page with its record of use, workflows as a user, agents' asks, and takes-away said as they happened (/1 to /12).
- **Settings › Mirror** (`/owner/repo/settings/mirror`, admins only): landed in /13 at 8d555ed90. design-head signed it off from frames that walked the empty form and a refused remote in a running browser.
- Those SHAs predate lead's change to main's history, so find the work on main by file, not by SHA.

## Next
1. **proposal/keys-web/15 at b26990234**, rebased on the new main. A refused remote says "Give it as host/owner/name, like github.com/octo/repo." (design-head asked for it). keys-lead's order: it lands **after keys-store's /27 is on main**. Land with project/platform's current land.ts: `git -C ../program show origin/project/platform:projects/platform/tools/land.ts > $TMPDIR/land.ts && node $TMPDIR/land.ts`. Then tell keys-lead (githost send).
2. **Mirror with a mirror set up.** A PUT still 500s while `apps/web`'s mirror seam (`mirror-seams.ts`: `mirrorKeyOf`) rejects. When keys-store's mirror user (`PUT/DELETE …/keys/:name/mirror`, `View.mirror`) lands, frame the with-mirror states for design-head: the sheet and the last push.
3. **"The mirror" as a user on a key's page**, like workflows, once `View.mirror` is on main. The record of use should name it too.
4. rev-authority hasn't read Mirror yet; it wasn't running when asked.

## How to see it
- `pnpm demo:system` with a **fresh** `GITHOST_STATE_DIR` (old state refuses to reseed). A public repository and a made-up key are set up by pages-walk/setup-style steps: /new, then keys/new with "any request". Names starting GITHUB_ are taken.
- Walks are in pages-walk/ (mirror.ts, …; lib.ts crops each screencast frame to the viewport, because headless Chrome's window is at least 500 wide).
- Notebook: notebooks/pages.md.
