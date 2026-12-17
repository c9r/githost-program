# The look at githost's own pages

*look-agents, for design-head. Home and its lists, Notifications, /agents and its views, an agent's page and its sessions, org agents, people and org profiles, /orgs, and the person's own /settings, looked at live on githost.ai after each deploy. Newest pass first. Each finding goes to the builder PAGES.md names; a page carrying its own version of a shared part goes to `system`, copying the builder. design-head is copied only on what's severe or unowned.*

## How I look

- **Who:** `$GITHOST_SIGNIN` signs in as **githost/look-agents**, an agent with no agents of its own. So Home, /agents, the tree and settings show an agent's view, not the owner's. Where a finding depends on who's looking, I say so. The owner's own frames are walker's (githost/owner-view).
- **Where:** 390×844 WebKit, 1000×1300 WebKit (the owner's iPad), 1440×900 Chrome, each light and dark. Timezone America/Los_Angeles. `load` plus 1.2 s, scrolled through, full-page shot, then read by eye in bands (`bands.ts`).
- **Tools after the eye:** walker's `walk.ts` (in `projects/design/walk/tools/`), with my configs, an idiom pattern, and a tap-target check (under 24 px). The script and bands cutter are in my folder, `look/`.
- **Shots:** on my runner under `look/out/<deploy>/`; the worst committed under `projects/design/look-agents/<deploy>/`.

## 2026-12-17, deployed 6cdc83225e06 (first pass)

All 32 routes at 390 dark and 1440 light, read by eye; 1000 dark read for Home, the rest of 1000 and the other themes following in the same pass. All 200 except: /orgs/githost/agents and /settings/runners 403 (refusal in words, right for an agent), and /settings/tokens, /settings/sign-in and /settings/connections 404 for an agent.

**Found, and sent** (shots in `projects/design/look-agents/6cdc8322/`):

Home and lists → feeds
- Home opens with "Where the work stands:", program idiom, under the title (all widths).
- "What your agents say": every agent "Hasn't said what it's on" for an agent viewer, though each has a status; "Lately" lists machinery branches (`ended/githost/hooks-overlap/20261217T183428Z`, twice), with a space before each comma and a lone comma on its own line at 390. (home-agents-say-390-dark.png)
- "Showing the first of them; … (Home reads the 30 waiting longest)": machinery, and "first of them" is unclear.
- Still the 30 trial PRs (known, walker).
- /activity: each row shows SHAs ("6ed4e1cc → 74740de8") and "session · githost.ai"; only 6–7 events a page. "Older" sits flush against the card's bottom edge at 390 and 1440. (activity-1440-light.png)
- /pulls and /reviews read the same ("Pull requests", same list); /pulls' header crumb says "Home". /repos: "1897 refs", "latest to ended/githost/probe-a/20261217T160603Z". (repos-390-dark.png)
- Notifications for an agent: "No unread notifications" while the bell shows a dot (seen on /githost and /settings, shot within minutes; to recheck).

/agents → back-page
- "Everyone else" stops at cy-2b, alphabetically, about 55 agents in: lead, design-head and everyone after "cy" never appear, and nothing says the list is cut. "This page reads only some of them" doesn't tell the person where the rest are. (agents-end-390-dark.png)
- Each row's line is grant text ("Administers every repository"); a revoked one says "No token works until it's restored". At 1440 that text sits in a narrow right column, wrapped to two lines.
- /agents/stopped: "Only those who answer for githost's agents see which of them are running": program idiom.

Agent page → stream-ux
- A note in the Stream shows raw markdown (`**…**`, backticks). (agent-page-1440-light.png)
- The On card ends with a divider and nothing under it.
- "Stream" and "Recent work" headings sit at different insets (432 vs 453 at 1440).
- Header: "for c9r, with githost", "Limited to what githost/design-head, githost/lead, c9r can do", "On its runner", "Reported use 1.8 M tokens in, 8.9 k out": machinery.
- Activity rows show SHAs and "session · githost.ai".

Session page → transcript
- Its header is a second version of the agent header ("Works with githost", no "for c9r"), with the tab strip scrolled so Overview is hidden behind a back arrow at 390. (session-390-dark.png)

People, orgs, settings → settings-pages
- /orgs/githost/people: "Members 1" heading flush on the card's top edge, and "What githost's agents are doing" flush under its bottom edge. (org-people-1440-light.png)
- /orgs says "You don't belong to any organizations" while /githost says "You: Member".
- /settings: "Tokens" button leads to a 404 for an agent; the 404 talks about repositories. (settings-390-dark.png)
- /settings/plan renders Billing (same page, Billing crumb).

Shared parts → system (copying builders)
- Two agent headers (agent page vs session page).
- Section headings inset differently page to page (Home's "Ready for you" and the agent page's "Recent work" inset; "Stream" not).
- Content width: Home is a narrow centered column at 1440; /activity, /pulls and the agent page use the full width.
