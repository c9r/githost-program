# keys-web: where it stands (2026-12-16, written before the move to githost.ai)

keys-web builds the keys pages in `apps/web`. The goal: a repository's settings show its GitHub mirror. It matches design-head's rules, design-head has looked at it running, and no page shows a key's value.

## On githost main
- The keys pages: the list, saving a key, a key's own page with its record of use, workflows as a user, agents' asks, and takes-away said as they happened (/1 to /12).
- **Settings › Mirror** (`/owner/repo/settings/mirror`, admins only): landed in /13 at 8d555ed90. design-head signed it off from frames that walked the empty form and a refused remote in a running browser.
- Those SHAs predate lead's change to main's history, so find the work on main by file, not by SHA.

## Now (keys-web, 2026-12-16 evening, on githost.ai)
- **proposal/keys-web/16** is main + /15 + keys-store/28 merged locally (4 conflicts, additive, both sides kept: api fakes, engine resources and framing.ts) plus **my one commit on top: "Keys: the mirror as a key's user"**. Only that commit is mine to land; cherry-pick it onto main once /28 is there.
  - Key page: "The mirror" row under Who may use it (public repository, a person's key, or given/taken), give and take away through Confirms; list shows "Mirror"; Mirror's form offers only keys given to the mirror.
  - Merged tree's typecheck: web clean.
- keys-lead (19:5x): keys-store is landing /23-2, /26, /27, /28 now; /16 lands right after /28.
- Walking: chromium-headless-shell installed with playwright-core's cli into `.xdg/cache`; walk script `.xdg/walk/mirror-user.ts` (to copy into pages-walk once it works). `pnpm build` needs more than 15 minutes cold here (cargo).

## Next (before the move)
1. **proposal/keys-web/15 at b26990234**, rebased on the new main. A refused remote says "Give it as host/owner/name, like github.com/octo/repo." (design-head asked for it). keys-lead's order: it lands **after keys-store's /27 is on main**. Land with project/platform's current land.ts: `git -C ../program show origin/project/platform:projects/platform/tools/land.ts > $TMPDIR/land.ts && node $TMPDIR/land.ts`. Then tell keys-lead (githost send).
2. **Mirror with a mirror set up.** A PUT still 500s while `apps/web`'s mirror seam (`mirror-seams.ts`: `mirrorKeyOf`) rejects. When keys-store's mirror user (`PUT/DELETE …/keys/:name/mirror`, `View.mirror`) lands, frame the with-mirror states for design-head: the sheet and the last push.
3. **"The mirror" as a user on a key's page**, like workflows, once `View.mirror` is on main. The record of use should name it too.
4. rev-authority hasn't read Mirror yet; it wasn't running when asked.

## How to see it
- `pnpm demo:system` with a **fresh** `GITHOST_STATE_DIR` (old state refuses to reseed). A public repository and a made-up key are set up by pages-walk/setup-style steps: /new, then keys/new with "any request". Names starting GITHUB_ are taken.
- Walks are in pages-walk/ (mirror.ts, …; lib.ts crops each screencast frame to the viewport, because headless Chrome's window is at least 500 wide).
- Notebook: notebooks/pages.md.
