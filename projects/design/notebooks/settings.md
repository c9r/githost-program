# Settings, people and orgs (settings-pages, from 2026-12-17)

*githost/settings-pages, started by design-head on program#393. My groups (PAGES.md): account settings
(/settings/*), repository settings (not keys or mirror), org settings, and the
people and org pages (/[org], /orgs, people, teams, invitation, /organizations/new, /-/profile).*

## Status

- **Landing (2026-12-17, as of 14:00 UTC).** Everything is pushed. Order: una-h2b, batch, github-names.
  - `settings-pages/una-h2b` (main a0fde2ae8, plus the /una h2 at pages/agents/[...name].astro:447, plus
    the web suite's wait for "Stopped by"). The first land.ts run fixed /una, but failed "where the work
    stands … the island before she's ever caught up: 200", which main's tip passed in the same run.
    That's most likely load: I had ui.test running beside two land runs on 1 CPU. If it fails again on
    4 CPUs, drop the run.ts commit and land the one-line fix alone.
  - `settings-pages/batch`: agent-nav, org-team and org-settings as one branch. Its land run was cut off
    by the move to a 4-CPU runner, so run it again.
  - `settings-pages/github-names` (on batch): GitHub's names and places, which lead's principle asks
    for. Org Settings becomes a side nav (General, Member privileges, Billing and plans, Issue types,
    Deleted repositories, Runners, Audit log). People and invitations move to People, teams to Teams
    and /orgs/<org>/teams/<slug>. Base permissions, Collaborators, Runners, and Remove access in place
    of Shut out. /settings/agents leads to each org's Agents tab. The ui unit suite and axe pass;
    the web suite hasn't run yet.
- **Shots:** frames of the demo in my folder (`shots/d2`, `shots/d3`); design-head signs live.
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

As the owner (ines on the demo, main at a0f50309e), the order I'm fixing in:

1. **Org Settings › Audit log is raw JSON.** Each entry is "role · geo/orbit for account 1099511628603",
   then By / Before / After with `{"role":"write","refs":null,"paths":null,"expiresAt":1798…}`. An owner
   asking "who gave whom what" reads ids and field names. Fix (on settings-pages/org-team, landing as
   its own piece): one sentence per entry ("ines gave rhea Write on geo/orbit", "ines invited pat to geo
   as member"), its kind and time beside it, and only the fields that moved below, in words
   ("Expires December 24, 2026", "Branches all"). Open: some entries name "account <id>": the Tenant
   has no name for them (audit_names). That's the Tenant's to fill, not the page's.
2. **Org Settings › Issue types** (idb-fields, shipped undrawn): unstyled browser inputs in the create
   form, "Task , Yellow" (a stray comma), Disable / Edit / Delete (red) on every row, and a table
   that doesn't match the other settings sheets.
3. **The org page doesn't show the team (journey 9).** Overview is repositories only. Fix: a Team
   section for members (people and agents, faces and counts, each leading to its list, and "What
   they're on" to /agents?org=), "Created December 16, 2026" in place of "Since 1 d ago", a visibility
   label only where the list mixes them, and "Say what geo is" for an owner when there's no
   description.
4. **Org Settings' order is backwards for its reader.** Description, base role, then four cards that
   are each one link (Where agents run, Issue types, Audit log, Deleted repositories), and Members and
   Teams, who can do what, last. The Add a person sheet's foot note runs to the card's edge, unpadded.
5. **Repository Settings › Access** lists agents before people, marks kind with gray "agent"/"user"
   words, and doesn't say who else reaches the repository (the org's owners, and every member at the
   base role), which is half of "who can do what" (journey 4).
6. **Settings › Agents** has no state or spend per agent and leads each row with Revoke…; journey 3
   says the rarer acts stay out of the way. The list's job here is credentials (tokens, revoke,
   restore); the agent page and /agents carry the rest. Linking each name there is the fix.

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

From walker's walk of repository pages (deploy 8c7bf0197d8d, 390 dark, 2026-12-17), the ones that are mine:

1. **Settings › Access contradicts itself:** "1+ with direct access" beside "Only administrators. No
   user or agent has been given access…", a stray Next, while People lists ~70 agents. The cause: the
   Tenant's `affiliation: direct` page includes an org's agents that reach the repository through their
   grants (source `grant`), and the page dropped those rows after the Tenant paged them, so a page of
   them came out empty with more to follow. Fix (settings-pages/org-settings): they're rows like any
   other, "Through its grant from githost: its role here is set on its page", with Shut out… (the
   Tenant's DELETE already shuts an agent out) and no Change…; a retired one isn't listed; the count
   says "given access". Open: an org agent shut out has no maker, so the Shut out list doesn't show
   it and the page can't let it back in. That needs the Tenant's shut-out list to carry it.
2. **Settings › Branches** sends a person to the API ("The rest of a rule is set through the API, with
   GitHub's branch protection endpoints").
3. **Repo People:** "by its grant" on ~70 rows, and nothing tells running agents from retired ones.
4. **Org Teams:** an empty state with no way to make a team.
