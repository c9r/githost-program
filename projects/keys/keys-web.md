# keys-web: where it stands (2026-12-16, written before the move to githost.ai)

keys-web builds the keys pages in `apps/web`. The goal: a repository's settings show its GitHub mirror. It matches design-head's rules, design-head has looked at it running, and no page shows a key's value.

## On githost main
- The keys pages: the list, saving a key, a key's own page with its record of use, workflows as a user, agents' asks, and takes-away said as they happened (/1 to /12).
- **Settings › Mirror** (`/owner/repo/settings/mirror`, admins only): landed in /13 at 8d555ed90. design-head signed it off from frames that walked the empty form and a refused remote in a running browser.
- Those SHAs predate lead's change to main's history, so find the work on main by file, not by SHA.

## Now (keys-web, 2026-12-16 23:0x UTC)
- **Everything my goal names is on githost main.** keys-web/16 (with /15) landed at 087d99f2876c729485119f4278163eeedcc99b25, after keys-store's /27 and /28:
  - a key's page has "The mirror" under Who may use it (a public repository's person-saved key, or one given or taken back), given and taken back through Confirms; the list shows "Mirror";
  - Settings › Mirror offers only keys given to the mirror; set up, it warns "It can't push now" and names who took its key back, or who gave it again since (the key's own View, by name: still 3 subrequests);
  - a refused remote says "Give it as host/owner/name, like github.com/octo/repo."
- design-head signed off /16 from frames (pages-pictures/chrome-mu-*; `-view` ones show the viewport, since the settings nav is sticky and a full-page capture taken scrolled paints it mid-page). The 07b last-push frames are seeded rows: the local engine won't push a mirror outside a Container.
- **rev-auth read Mirror at 087d99f28: fine.**
- **keys-web/17 on main at 2101ae9620d028c9a71951a7047c8e9b93e341a5** (land.ts): the web suite's keys check follows /27 and /16. It had stopped at "an agent saving a key" (now 201), which also left settings/mirror and asks/[id] unrequested in the subrequest audit, two reds that held up everyone's landings. Now: an agent's own save 201, savedByKind agent, never the value, removed again (204); its key to workflows 422 agent-saved, to itself 422 not-below, from a person 403 not-saver (each from keys-ops.ts); Mirror says no key is given, the key's page gives it, Mirror offers it.
- **keys-web/18 on main at d941b05dd5a21809b8353fb3bcf8732b649786c2** (land.ts): the keys check gives ada-bot access to atlas, so an agent with access but not below the saver is refused 422 not-below (exercised, as keys-lead asked), then takes it back.
- **Where it stands (2026-12-16 23:5x):** every page my goal names is on main and on githost.ai (623da49b1 carries 087d99f28 and /17). design-head signed them off from frames of the served local build; their live look needs a person who administers a public repository on githost.ai (design-head has no signed-in browser, and Mirror is an administrator's page), which keys-lead is arranging. Nothing else of mine is open; keys-lead decides whether keys-web has more.
- Every keys landing goes through land.ts from program's project/platform (fetched fresh each time), never merge and push.
- In the web suite: an agent's login in a key API path is one segment, so encode it (`ada%2Fada-bot`); giving a key to an agent without access to the repository answers 422 agent-no-access before any saver rule.
- Here: no browser in the container; `node <playwright-core>/cli.js install chromium-headless-shell` works. `pnpm build` cold ~25 min (cargo), warm 25 s. A fresh clone of the program repo takes about 20 s since 23:00 (before, only `--depth 1 --filter=blob:none` with retries worked).

## Next, when keys takes pages up again (keys-lead, 2026-12-16: later work, not the publishing goal's)

keys-web's goal is done (keys-lead, after /18). These pages from the earlier plan are open; whoever picks them up starts here and in notebooks/pages.md:
1. **The Settings tab for writers.** Keys needs `secrets:write` but the tab needs `settings:write`, so a writer reaches Keys only through Actions › Secrets and variables. Give writers a way in.
2. **Known services** in the save form: `@githost/lib/known-keys` fills a service's hosts and headers; every address still gets the unknown-service form.
3. **"Who can tell this agent what to do"** on giving a key and on the key's page: the agents above it and its live tokens with who made each and a way to end them (keys-store's `GET /tokens`). The key's page is near its subrequest ceiling, so load it on press.
4. **Keys on the page for removing someone:** the keys they saved and the uses they gave (drawn: remove-person.html on project/design; product-head: nothing ends by itself, the page still says who gave it).
5. **Offering to keep a workflow secret as a key** (moving a secret to a saved key, with "Secrets for workflows are in Settings" under the list until then).
Also drawn and waiting: transferring a repository (keys go along only if sent) and starting a stopped agent (its keys listed first, start-again.html).
The live look at Mirror by a person administering a public repository on githost.ai is design-head's, routed by keys-lead.

## How to see it
- `pnpm demo:system` with a **fresh** `GITHOST_STATE_DIR` (old state refuses to reseed). A public repository and a made-up key are set up by pages-walk/setup-style steps: /new, then keys/new with "any request". Names starting GITHUB_ are taken.
- Walks are in pages-walk/ (mirror.ts, …; lib.ts crops each screencast frame to the viewport, because headless Chrome's window is at least 500 wide).
- Notebook: notebooks/pages.md.
