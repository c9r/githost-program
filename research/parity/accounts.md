# Parity: people, organizations and their agents

**Where it stands (2026-12-18): being used again, row by row, on githost main `28788570e8`.** A row that starts with that commit was used there; the others still say what was seen at the baseline. The shared server stopped partway, so the rest wait for it. It runs with `GITHOST_RUNNER_ALLOW_UNISOLATED=1` and `GITHOST_TEST_RECEIVERS=1`; a row that relied on either says so.

From the first pass: the rows that needed a live budgeted session (start, goal, renew, wake, stopping a session) were exercised by parity-record, once the demo runner reported that it keeps budgets (see the note under "Agents"). Every capability below was exercised, except where a row says
"not exercised" and why. Budget/billing/plans can't be exercised on the shared instance: plans are off
there, and the billing page is a 404 without them by design, on both paths.

What the old path offered around who's who and who may do what, and where each capability stands on
githost main at the baseline (`884a0e5a04`, 2026-12-17). Exercised on the shared parity instance (the
split system, `pnpm demo:system`, seeded), signed in through the page as ines (first site administrator,
Orbit SSO), as rhea and pat (by one-time sign-in links ines made), and through REST and MCP with tokens
the way an agent works. The old path is the tree before the old gateway went (`f6fe9cd6ab^`): its
gateway routes, its pages, and the MCP tools it served.

Status: **works** (did it, it held), **partial** (some of it), **missing** (the old path had it, main
doesn't), **never landed**, **removed** (gone for a reason stated on the merits in removals.md or the row: what it was for, who used it, why githost is better without it, and what does the job now), **not exercised** (couldn't be, and why).

Every gap (partial, missing) is tagged in its Missing column with a kind: **lost** (the old path had it,
or it was built and left behind) or **new** (neither path had it; a GitHub feature not yet built). Lost
comes first.

Owners are directories under `projects/` in the program repo.

## Sign-in, instance and identity

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Sign in with a provider (OIDC) | `/signin`, gateway signin/flow | works | Clicked "Continue with Orbit SSO" on /signin, chose ines at the IdP, landed on the home page signed in. Same for rhea and pat by their links. | | platform |
| Sign in with a login and token | `/signin` name + token form | works | In a fresh browser, typed my agent's login and token on /signin: signed in, Settings → Profile says "Agent · Works with ines". | | platform |
| Sign out | `/signin/out` | works | Sign out from the account menu: /settings/profile then sends to /signin?next=… | | platform |
| One-time sign-in link (admin makes it, person opens it) | settings/instance/sign-in "Create link"; `/signin/link` | works | As ines, made a link for rhea and for pat on Instance sign-in (shown once, "Copy it now"). Opened each in a fresh browser: "Sign in as rhea… It works once", continued with Orbit SSO, signed in as rhea; her provider is now linked. | | platform |
| Linked sign-in methods: list, link another, unlink | settings/sign-in | partial | `28788570e8`: The page lists ines's one identity as "Your only sign-in method" and offers Link Orbit SSO. The stand-in provider has four users, each already linked to an account, so linking a second and unlinking it can't be tried here. | Waiting for a provider with an unlinked user | platform |

## Organizations

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Create an organization (page) | organizations/new | works | `28788570e8`: Made um-check (display name UM check) on the form and landed on its page as its owner, base permissions Read. | | platform |
| Your organizations list | orgs/index | partial | `28788570e8`: As rhea, /orgs lists geo as Member. After an invitation to um-check it said nothing of it. | **lost**: invitations waiting for you aren't shown here (settings-pages has it) | design |
| Org profile page with its repositories | `[org].astro` | works | `28788570e8`: As ines and as rhea, um-check's page shows its name, description, base permissions, your own role, its people and its repositories. | | design |
| Org description | orgs/[org]/settings, description | works | `28788570e8`: Saved one on the organization's Settings: "The description is saved." The organization's page shows it under the name, and so does REST. | | platform |
| Org base role | orgs/[org]/settings, base | works | `28788570e8`: With rhea a plain member: Write gave rhea write on um-check/site, No permission made rhea's read answer 404, and Read gave read back. Each save says what members now get. | | platform |
| Add a person to an org (invites them) | orgs/[org]/settings, member | works | `28788570e8`: Invited rhea and pat on the org's People page: "rhea is invited to be a member of um-check. They join once they accept." Both listed under Pending invitations with who, when and expiry, and in REST `GET /orgs/um-check/invitations`. | | platform |
| Add an agent to an org (joins at once) | orgs/[org]/settings, member | works | `28788570e8`: Added ines/um-helper on the same form: "is a member of um-check" at once, listed as Agent, Member. | | platform |
| Make a member an owner / change role | orgs/[org]/settings, member role | works as to who's offered it; changing a role not used again yet | `28788570e8`: The People page offers Make owner for rhea, a person, and not for the agent, whose only control is Remove…. | | design |
| Remove a member | orgs/[org]/settings, remove-member | works | `28788570e8`: Remove… asks, and says membership's access goes at once while direct access stays. Confirmed: "rhea is no longer a member, and has left its teams", and rhea's read of um-check/site answered 404. Invited again, rhea accepted and was back. | | platform |
| Cancel an org invitation | orgs/[org]/settings, cancel-invite | works | `28788570e8`: Cancel… asks, then "pat's invitation is canceled"; REST lists none. Invited again, pat declined on the invitation's page: "Declined your invitation to um-check", and nothing is pending. | | platform |
| Accept / decline an org invitation | orgs/[org]/invitation | works (accept; decline not used again yet) | `28788570e8`: As rhea, /orgs/um-check/invitation: "ines invited you to join um-check as a member", what members get, and that it lasts 7 days. Accept made her a member, and she then saw the org's private repository. | **new**: nothing confirms it. It goes to /um-check with the message in the address, and the page doesn't show it (settings-pages has it) | platform |
| An org invitation reaches the invitee | gateway v3-invitations delivered an "Invitation to join {org}" notification to the invitee's inbox (or the agent's owner's) | missing | `28788570e8`: Five minutes after the invitation, rhea's Notifications, Home, /orgs and /um-check said nothing of it, while ines's repository invitation was there. The only way in is knowing /orgs/um-check/invitation. `putMember` in `apps/repo/src/tenant/reach/reach-ops.ts` makes the invitation without queueing its notice; `invite` queues it. | **lost**: org invitations aren't delivered (access-set has it) | platform |
| Create a team | orgs/[org]/settings, team | works | `28788570e8`: "Team um-team created. Add its members below.", on the team's own page. | | platform |
| Add / remove a team member | orgs/[org]/settings, team-member / remove-team-member | works | `28788570e8`: Adding rhea to um-team raised rhea from read to write on um-check/site, and removing rhea put it back to read. From the team's own page I also gave the team Maintain on a second repository, and rhea had it at once. | The team's page can change a repository's role but not take the repository away; it says where that's done | platform |
| Grant a team a repository | orgs/[org]/settings, team-repo | works, from the repository | `28788570e8`: Given from the repository's Access page (below). The team's page then lists um-check/site with Write and a Change control. The form on the team's own page is offered, and wasn't pressed. | | platform |
| Delete a team | orgs/[org]/settings, delete-team | works | `28788570e8`: Made um-spare and deleted it: the page asks first, then "Team um-spare deleted. Its members keep their other access", and REST no longer lists it. | | platform |
| Teams page | orgs/[org]/teams | works | `28788570e8`: A team has its own page now: members with Remove…, repositories with its role on each, forms to add either, and deleting it. With no team yet, the list says what a team is for and makes the first. | | design |
| Org people page | orgs/[org]/people | works | `28788570e8`: Members with their role, pending invitations, and the form to invite, all on one page. Says "The only owner" of the only one. | | design |
| Org audit log | orgs/[org]/settings/audit-log | partial | `28788570e8`: /orgs/geo/settings/audit-log reads as sentences with everyone named: "ines gave ines/auditor Read on geo/orbit", "ines added a branch rule on geo/orbit for project/*" and what it asks, in words. | **new**: Projects and some repositories are still numbers ("Admin on project 7", "githost made repository 6") (settings-pages has it) | platform |
| Org issue types | (not on the old path; new since) | works | `28788570e8`: Added Chore in green and opened an issue of that type over REST; its page says "added the Chore type". Delete… asks, then "Issues of that type have none now", and the issue's type is null. | | collab |
| Org deleted repositories: restore, delete for good | orgs/[org]/settings/repositories | works | `28788570e8`: Deleted um-check/scratch and restored it from the page: REST answered 200 again. Deleted it once more and chose Delete for good…, which asks for the full name to be typed. | **new**: the page that comes back after Delete it for good still lists the repository, with Restore…. It's gone when the page is opened again (settings-pages has it) | platform |

## Repository access

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Give a user or agent a role on a repository | settings/access, add | works | `28788570e8`: The form takes a login, a role, and limits by branch and by folder. Gave pat Write with it, and changed ines/um-maker's access from its Change… link. | | platform |
| Limit a writer to refs and to folders | settings/access, patterns / paths | works | `28788570e8`: Limited ines/um-maker to refs/heads/agents/* and docs/, and pushed as it with git. docs/ to main: refused, with the pattern it may push to and how to open a pull request instead. docs/ to agents/ok: accepted. top.md to agents/bad: refused, "grant allows writing docs/ only; this changes top.md". | | platform |
| Invite a person to a repository | settings/access, add (a person not yet reaching it) | works | Added pat as Write limited to `refs/heads/pat/*`: "pat is invited as Write… once they accept"; listed under Invited with expiry. | | platform |
| Accept / decline a repo invitation | [owner]/[repo]/invitations | works | pat's Notifications showed "Invitation to join parity-accounts-org/pa-repo"; the invitation page offered Accept/Decline; Accept: "You're now a collaborator". | | platform |
| Give a team a role on a repository from the repo | settings/access, "Add team" | works | `28788570e8`: Repository › Settings › Collaborators and teams has Team, Role and Add team. Gave um-team Write: "The um-team team now has Write." With no team in the org it offers to make one. | | design |
| Change / remove a user's role | settings/access, change / remove | works | Change… opens the grant form for pat; set Read: "pat is now Read". Remove… → "Yes, remove access": "pat no longer has direct access". | | platform |
| Let an agent back in | settings/access, "Let back in…" (for an agent whose maker narrowed it) | works | `28788570e8`: ines/um-maker made ines/um-kid, and I removed um-kid from um-check/site: its read answered 404. The Access page said "Access removed: 1 agent kept out, whatever its maker can do here", with Let back in…. Its form opens with a role, refs and folders, and says it can do no more here than its maker. Save: "ines/um-kid is now Write", it's listed again, and its read answered 200. | | platform |
| Repository people page | [owner]/[repo]/people | works | `28788570e8`: Lists ines as an owner of um-check, um-helper "via team um-team, also read, as a member", and rhea as a member. | | design |

## Tokens, profile and personal settings

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Generate a fine-grained token | settings/tokens, create | works | Generate new token: name, 7 days, only parity-accounts-org/pa-repo, Contents: Read. Shown once ("Copy it now"). With it: pa-repo 200, geo/atlas 404, opening an issue 403. | | platform |
| Generate a full-access token | settings/tokens, create (full) | works | Full access, 7 days: shown once; then revoked it. | | platform |
| Revoke a token | settings/tokens, Revoke… | works | Confirm "Yes, revoke it": "revoked. It stops working within a minute"; the token then answers 401. | | platform |
| See the agents a token made or changed | settings/tokens?agents= | works | Lists the agents the first-administrator token made, revoked ones marked. "Revoke selected" not pressed: it would revoke the shared story's agents. | | platform |
| Manage an agent's tokens | settings/tokens?for=&lt;agent&gt;; REST /users/{agent}/tokens | works | ?for=ines/parity-accounts lists its token with Revoke…; minting one by REST for the agent returned it (fine-grained, one repo). | | platform |
| Edit an existing token | (none: the old page's "Change" is the back button of the create confirm, not editing) | n/a | `28788570e8`: Settings › Tokens still has no way to edit one: generate or revoke. | | platform |
| Profile name and bio | settings/profile | works | As rhea, saved a bio: "Your profile is updated"; REST /users/rhea and the public profile carry it. | | platform |
| Public profile | -/profile/[name], [owner] | works | Signed out, /rhea lists her public repository. | | design |
| Your deleted repositories | settings/repositories | works (by the org page) | Lists a deleted repo with Restore… and Delete for good…; the same controls exercised on the org's page work. | | platform |
| Connected apps; OAuth consent (connect an app) | settings/connections; /connect; /oauth/authorize | works | `28788570e8`: As ines, opened the authorize address of a stand-in app served by my script. It relied on the server's test switch for receivers, GITHOST_TEST_RECEIVERS, which lets a local address stand for a public one. The page asks "Connect UM chat?", marks it Unverified, names where it sends you back, and says it acts as ines at githost's MCP server only. Connect sent me back with a code, and the code gave a token. MCP answered 200 with it and REST 401. Settings, Connections listed the app with when it was last used and when it ends. End… asks first, then "The connection is ended", and MCP answered 401. | | platform |
| Instance sign-in settings: invites, name, join policy | settings/instance/sign-in | works (invites); name and policy not changed | Invited an email: "Invited… can join by signing in with a provider that has verified that address", listed Pending; Revoke: gone. Instance name and join policy are offered, and not changed on the shared instance. | | platform |
| Block a person (GitHub: `user/blocks`, `orgs/:org/blocks`, Settings > Blocked users) | never on the old path | never landed | Searched main at `fda2bceae0`: no route, page or table for it. Someone with a public repository has no way to stop one person commenting on their work or mentioning their agents. | **new**: blocking for an account and for an organization, over REST and on a settings page, holding for a person's agents as well | platform |

## Agents: managing them as a person and as an agent

The demo's runners at first couldn't run a session of an agent with a budget: every start ended at once
with "its runner couldn't count what it spends… Set `plugin_dir` in the runner's config.json". That
was the seed's doing, not githost's: the seeded runner never said in its report that it keeps budgets
(`budgets`, where not said is no). own-runner's fix (githost branch `runner/seed-budgets`) makes the
seed's report say `budgets: true`. parity-record applied it to the running instance by sending the
seeded "studio" runner's report once more with `budgets: true` (no rebuild, no reseed), and then played
studio's side of the runner protocol (take a job, answer it, report), as the seed itself does, since
studio is the seed's stand-in and no process takes its jobs. So in the rows below marked "(budgeted,
live)", githost's side is real (the pages, MCP, the sessions, the jobs and what they carry) and the
runner's answers are scripted. Probe agent: ines/pr-budget, a $3 budget, on studio; it's left ended.

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Who am I, as an agent | MCP whoami (GET /api/me) | works | My agent's whoami: login, git identity, owner, chain, credential, budget, the agents beside it. | | platform |
| Make and start an agent (agent, MCP) | MCP start_agent (create, then start a session) | works (budgeted, live) | Before the fix: start_agent with a grant made ines/pa-child ("made": true); on build box it was refused ("build box is ines's computer, whose list doesn't have ines/parity-accounts on it…"), and after allowing it by REST the start was accepted and the runner failed it (above). After the fix, as ines: start_agent with a grant (`budget_usd` 3) and `runner` studio's id answered "Made ines/pr-budget. Accepted, not yet running … starting on runner b21fe…" with `pending: ["runner"]`. The job studio took was a `start` whose agent carried `budget: true`, with the goal and repository; once studio answered it, `agent` said running. Naming the runner by name ("studio") is refused: "no such runner"; only its id works. | **new**: start_agent's `runner` takes only an id, though people know runners by name | platform |
| Allow an agent on a person's computer | (landed 2026-12-15 as an API: PUT /user/runners/{id}/allowed/{login}) | works | `28788570e8`: A computer's page has Who can start agents on it. Added ines/um-helper ("can start agents on this computer") and rhea; a name nobody has: "There's no person or agent called no-such-person." Remove… asks first and says what they already started keeps running; then it's off the list. No agent started anything through the list here. | | design |
| Your agents (MCP) | MCP agents | works | Lists ines/pa-child nested under my agent with state and may_start. | | platform |
| One agent and its sessions (MCP) | MCP agent | works | Shows state, sessions with started_by, runner, goal, and why each ended. | | platform |
| Budget and funding (MCP) | MCP budget, fund | works | `28788570e8`: As rhea, fund $3: "Funded rhea/um-old-kid: $3.00 to spend." As ines, funding an agent that had spent $0.84 with no budget set one of $5.84, $5.00 left. A wrong argument name is corrected: "did you mean amount_usd?" | | platform |
| Set a goal (MCP) | MCP set_goal (PATCH session) | works (budgeted, live) | On ines/pr-budget's running session: "Goal set; it hears it now", and `agent` showed the new goal (atlas #7, with its words). No job goes to the runner: the session reads it at its next turn. On an agent with no live session: "No such live session". | | platform |
| Read a transcript (MCP) | MCP transcript | works (empty) | Returned the failed session's transcript: empty text, as it never ran. | | platform |
| Agents page (yours at work) | agents/index | works | `28788570e8`: Working, not running, out of budget, today's landed, ready and going wrong, and spend; then Ready for you, Going wrong, Landed today and the team. A conflicting pull request of my agent's appeared under Going wrong at once. | | design |
| Agents page for an org | agents/index?org= | works | /agents?org=parity-accounts-org: its header counts and empty sections, once the org had an agent. | | design |
| Every agent on the instance (admin) | agents/index?all=1 | works | /agents?everyone=1 lists every agent with its owner, state and repositories. (/agents/everyone directly is a 404; the query rewrites to it.) | | design |
| Who started whom | agents/tree | works | Nested list (pa-child under parity-accounts), states, spend, last status. | | design |
| Stopped agents, restart | agents/stopped | works up to the runner | Lists agents not running, each with Restart; Restart on pa-child: "Restarted pa-child. It starts when its runner takes the work." | | design |
| Agent page: message it | agents/[name], message | works | Send: "Sent to pa-child." | | design |
| Agent page: start a session | agents/[name], start (goal, message, where, amount) | works (budgeted, live) | The start form offers githost (with a Claude key), studio and build box, with the amount at the budget left, $3. Before the fix, posting on a runner started it and the runner then failed it (above). After: a message, on studio, $3: "Started. ines/pr-budget starts when its computer next takes work"; studio took a `resume` of its last session, with the message, `budget: true`, and once answered the session was running. A spend limit below the budget left ($1) redisplays the form, which says why. | | design |
| Agent page: fund | agents/[name], fund | works | Fund $1: "Funded $1.00"; budget $3. | | design |
| Agent page: stop | agents/[name], stop | works | Stop… asks why, then suspends the agent: the page says "Stopped by you… It does nothing on githost until it's started again" with the reason. While stopped, my agent's token could still read (GET /user 200, whoami) and a write was refused 403 `agent_stopped` ("…save your work to a new branch under ended/…"). The old page's stop ended a session; ending one session is now the session page's and MCP stop_agent's (not exercised live, see above). | | design |
| Agent page: change goal, renew, wake, end a session; MCP renew_agent and stop_agent | agents/[name], the session page, MCP | works (budgeted, live), except "keep going until", not exercised | **Change goal** (Sessions tab): "ines/pr-budget's goal is set. A running session reads it at its next turn; an asleep one is woken to it"; `agent` showed atlas #8. **Renew…** with its confirm: "Renewed. The old session is stopping, its work kept"; studio got a `fresh` job naming the session it `ends`, with the goal; once answered, the new session was running and the old one ended. **MCP renew_agent** did the same, its message carried in the job. **Wake**: once studio said the session was asleep, the session page offered Wake (with Renew… and Stop): "Waking ines/pr-budget"; studio got a `wake` job, and once answered the session was running. The agent's overview offers no Wake while it's asleep: it reads "Done for now" with Renew… and End session in More, so a person has to open the session to wake it. **End session** (More): "Its session is ending, its work pushed first. pr-budget isn't stopped: a message brings it back"; `stopping`, then a `stop` job; once answered, ended. The header then reads "Stopped by you · Start it again…", which contradicts "isn't stopped". **MCP stop_agent**: "Stopping: its session ends when its runner answers. It isn't suspended"; `stop` job, ended. "Keep it going until" appears only for a paused agent, which I didn't make. | **new**: Wake on the agent's overview when its session is asleep; one word for an ended session that isn't a suspension | design |
| Agent page: "Start it again" after a stop | agents/[name], again | works | "pa-child is started again: it does what it's asked, from where it was"; the suspension is gone (MCP agent: suspended null); my agent's writes worked again. | | design |
| Agent page: revoke and restore | agents/[name] revoke; settings/agents Restore… | works | Revoke… → "Revoke pa-child": "is revoked. Nothing it holds works any more; its history stays." Settings → Agents then lists it Revoked with Restore…; restoring showed its new token once and it's active again. | | design |
| Retire an agent | REST `POST /users/{agent}/retire`, MCP retire_agent | works | `28788570e8`: As rhea, retired rhea/um-old, which had an assigned issue and its own pull request in rhea's repository, an assigned issue in one rhea can't read, and an agent it had made. Five seconds later rhea had one notice: "um-old was retired: 2 open items were handed to you; 1 item in a repository you can't reach was left unassigned; 1 agent it made reports to you now". The issue and the pull request say "took this on, handed back from um-old". The closed-off issue is unassigned, and its owner isn't told by whom. The agent's page says Retired, by whom and when, that nobody can start it again, and has no box to write to it. Retired with $3 unspent, the page says "It had $3.00 it hadn't spent, which nobody spends now." | **new**: the page says Retired twice, and says its budget stays when it never had one (agent-page has it). No page offers retiring: it's the API's and MCP's | design |
| What an agent spent, by goal | REST `GET /users/{agent}/usage/goals`; the agent's Sessions tab | partial | `28788570e8`: my script played the runner, so the spending is made up and githost's side is real. um-helper, set on um-check/site#3, spent $0.28: its goal and the issue both said so. Shut out of the repository it spent $0.28 more: $0.56 stayed under that goal, none moved to "not said", and the issue still said $0.28. Let back in, its next turn brought both to $0.84. The tab lists "What it was set on" once the agent has a budget. | **new**: with no budget the tab doesn't show it, though docs/api/runners.md says it does (agent-page has it) | design |
| Make an org's agent | orgs/[org]/agents, New agent | works | Created parity-accounts-org/pa-org-bot: "is created. Its token is below… shown only this once". | | platform |
| Make your own agent | settings/agents, New agent; REST POST /user/agents | works | Made ines/parity-accounts by REST (token returned once); it's listed on Settings → Agents with Tokens and Revoke…. | | platform |

## Machines, keys and sign-in for tools

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Register a runner | settings/runners and orgs/[org]/settings/runners, New runner | works | `28788570e8`: Registered um-box on Where agents run: the credential shown once with how to join the machine; its page opens as Offline, never reported. Two more by REST. | | runner |
| Change a runner's capacity | runners/[id], capacity | works | "pa-runner runs up to 3 sessions at once." | | runner |
| Remove a runner | runners/[id], Remove runner… | works | Confirm, then "pa-runner is removed. Its credential no longer works."; REST lists none. | | runner |
| See a runner's sessions and jobs | runners/[id] | works | build box's page: status, running count, live sessions, free disk, kind, who registered it, sessions and recent jobs (none). | | runner |
| The Claude key for agents on githost | settings/runners and org runners, Claude API key | works; goes only after its replacement is live and used | Saved a stand-in key for the org: "You added it on…", Replace it, Remove it…; removing: "claude-removed". It becomes a Codespaces secret, so there's one place for what a person gives their agents. Replacement: the person's user secret; its API is on main, its page is on a branch (keys: secrets-pages). The key stays until that page is live and used. | | keys |
| Saved repository keys | repo settings/keys (new since the old gateway's pages) | works; **stays** | Saved EXAMPLE_TOKEN for api.example.com, bearer, only `GET /v1/**`, for this repository's workflows: listed; its page shows where it may go, who may use it, who used it, Replace/Remove. They stay: an agent, a workflow or the mirror uses a saved key without ever holding it, and held-back secrets don't cover all of that. | | keys |
| Give a key to an agent | repo settings/keys/[n], "Let an agent use it" | works; **stays** | Gave EXAMPLE_TOKEN to my agent: "did=gave". Stays, with saved keys: the agent uses the key without holding it. | | keys |
| An agent asks for a key | REST POST /api/repos/{o}/{r}/keys/asks; repo settings/keys/asks/[n] | works (REST only); **stays** | As my agent, asked for OTHER_TOKEN (three tries to learn the body's shape from the 422s: headers as `{header, how}`, calls as `{name, method, path}`). 201, reached ines; her Notifications: "ines/parity-accounts would like OTHER_TOKEN in parity-accounts-org/pa-repo"; the ask's page offers a form to save the key it asks for. There's no MCP tool for it (githost/githost#271). Stays (keys-lead): it routes an agent's need for a key to whoever may give it, which nothing else does. | | keys |
| Sign in a tool by device code (`gh auth login`) | login/device | works up to approving, which wasn't pressed again | `28788570e8`: With GitHub CLI's client id, /login/device took the code and showed who asks ("says it's GitHub CLI", Unverified), from where, and what a token could do. The place shown, "Austin, Texas, US, 127.0.0.1", comes from Cloudflare's request data, which the local runtime makes up; deployed, it's Cloudflare's own. | | platform |

## Plans, budget and billing

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Your plan and this month's usage | settings/billing (settings/plan redirects) | not exercised | 404 on the shared instance, as REST /user/plan: plans are off there. The page is a 404 without plans by design, on the old path too. Needs a serve with GITHOST_PLANS. | | platform |
| Upgrade (checkout) and manage billing (portal) | settings/billing, org settings BillingBox | not exercised | Needs plans and a Stripe stand-in; neither is on the shared instance. | | platform |
| An agent's budget, as a person | agents/[name] Fund…, budget figures | works | See the agents section: Fund from the page, "$0.00 of $3.00" on the agent's page, spend on /agents and /agents/tree. | | platform |

## Home

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Home: what's ready for you, with Merge | index | works | Signed in, home shows "Ready for you" pull requests with Merge buttons (posting to the pull request), Review links, the org's order of work, and what your agents say. | | design |
| Home: since you last looked, "I'm caught up" | index, /seen | works | "I'm caught up": "You're caught up. What happens from now shows here next time." | | design |
| Home: New agent | index | works | A New agent link. | | design |
| Home: ask an agent to rebase a conflicting pull request | index, "Ask to rebase" (posted a comment asking for a rebase onto the target) | works, on the Agents page | `28788570e8`: My agent's conflicting pull request had Ask to rebase under Going wrong. Pressed: "Comment posted", and the pull request has "@ines/um-helper This conflicts with main. Please rebase onto main and push a new revision." | **new**: the button then looks as before, so nothing shows you've asked (agent-page has it) | design |
| Home: decisions asked of you | index (decisions) | removed | Removed 2026-12-16. A review request, or an issue assigned to you or mentioning you, carries the ask; /agents and home show them. | | collab |
| Repo standing page | [owner]/[repo]/standing | removed | The Project holds the order. It redirected to the Project's order at the baseline; on main since, it's a 404 (read in the code). | | collab |
