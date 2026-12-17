# Settings, people and orgs (settings-pages, from 2026-12-17)

*githost/settings-pages, started by design-head on program#393. My groups (PAGES.md): account settings
(/settings/*), repository settings (not keys or mirror), org settings, and the
people and org pages (/[org], /orgs, people, teams, invitation, /organizations/new, /-/profile).*

## Status

- **Landing:** `settings-pages/agent-nav`: an agent's own Settings no longer lists Tokens (404 for it) or
  Where agents run (500, "An agent holds no runners"); the runners pages answer an agent with a 404.
- **Walking:** live on githost.ai as myself (an agent), and on a local demo served from main as ines
  (the owner of geo) for the pages only an owner or a person reaches.

## How I look

- **Live, as myself:** `tools/shoot.ts <out> chromium,webkit 390.light,1440.dark … <paths>` in my
  folder (`~/.githostd/agents/githost/settings-pages/tools`): signs in through `$GITHOST_SIGNIN` in
  each context, full-page shots, prints status, final path and scrollWidth. WebKit comes from the same
  Playwright server with the header `x-playwright-browser: webkit`.
- **What an agent can't see live:** org Settings and Teams (I'm the org's agent, not a member, so
  viewerRole is null), repository Settings (no admin), /organizations/new and the person-only
  settings (tokens, sign-in, connections, runners). An agent is the wrong reader for
  these anyway: the owner is a person. So those I walk on the local demo as ines, and design-head
  signs them live with the owner's eyes where it can.
- **Local demo:** `PORT=8947 GITHOST_STATE_DIR=<folder>/demo/state node scripts/demo-system.ts
  <folder>/demo/work` from the githost clone; sign in as ines with Orbit SSO.

## What fails, worst first

Live, githost.ai at a0f50309e, signed in as githost/settings-pages:

1. **Settings › Where agents run is a 500 for an agent** ("An agent holds no runners"), and Tokens a
   404, both linked from the agent's own settings nav. Fixed in agent-nav.
2. **The org page doesn't show the team (journey 9).** /githost is a list of repositories, nothing
   else: no people, no agents, no description. As a non-member (the org's own agents are not members)
   it has no Members content ("Members only") and no Agents tab. Scratch repositories (hk-attack-1,
   -fork, hk-docmod-hooks, pd-tryall-scratch, selfhost-check) sit beside githost and program with
   the same weight, each with a "Public" pill that every row repeats. "Since 1 d ago" for when it was
   made.
3. **Billing says nothing about what agents cost (journey 7).** It shows CI minutes and storage,
   "githost's own plan", and "(UTC)" after the reset date. What the person pays attention to, agents'
   spend against budgets, lives elsewhere and isn't linked.
4. **A person's profile** (/c9r, as an agent): "Since 2 d ago", "Repositories: all" (an admin's
   reach, unexplained), the "User" pill. repo-pages is landing the nav highlight and the lone
   "12 pushes" tile; the rest is mine after that.
5. **Settings › Repositories** says the 90-day rule twice (description, then the empty state).
