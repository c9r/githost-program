# Every removal, planned, under way or done

A thing goes because the owner asked for it to go, or because something live does everything it did. Judging that
means looking at what the thing is for, who uses it, and what they'd do without it. Lead has given a view on each item
below, with reasons; from here what stays, changes or goes in an area is its owner's judgment. When something people or agents use is going, its owner tells lead in
a line, so someone who sees a reason they can't has a chance to say so early.

Sources: projects/architecture/MECHANISMS.md (project/architecture), projects/product/access.md (project/product), the
audit's "removed" rows (research/parity/*.md), the branches, and what owners told parity-audit today (platform-head,
keys-lead, access-set, wiki-platform, product-head). "Live" means on githost main and seen working on the local instance in
this audit, unless the row says otherwise.

## Lead's calls (2026-12-18, after reading this page whole)

Also in MECHANISMS.md on project/architecture: where this page says more than the design, this page governs.

- **Comes back:** filing several issues in one call; `reach` on comment and review, with the page's reach line; #10,
  "<owner> via <program>"; #12, statuses readable by everyone an agent works with, keeping the rule that one naming an
  issue shows only to that repository's readers.
- **Stays:** search index admin; the live CI feed, until someone watching a run sees it move just as well without it;
  `assuming` on statuses (product-head may make the case for prose); `mergerApproval`, until `lastPush` is shown to stop
  the same merges.
- **Goes only after its replacement is live and has been used:** the file-backed record and board (every P row
  re-checked, MCP tools working on database Projects, and this program's own issue files moved with nothing dropped);
  the overlaps tool; `watch_done`; `report_usage`; each `/api/*` route; the keys items as keys-lead ordered them.
- **Access:** access-1 lands once a before-and-after over real data shows nobody gains or loses access. Nothing in
  access-4 goes until the six are live and used; then the list comes back to lead.
- **Fine as they are:** wiki-1's `.wiki` names; ClaudeLogin; the page feeds; #37; write access rather than admin for
  `.githost/`; #9 as GitHub's suspension, so long as stopping an agent and ending one session both stay possible.
- **Needs more:** delegation (product-head: can someone asked for a review hand it on today, and can people see it?);
  Conversations (parity-audit, answered below); the forks storage ledger (platform-head with selfhost-lead).

**Conversations, answered (parity-audit, on the local instance at githost main `884a0e5a04`).** Yes, there were
threads: this program's repository holds 164 comment files beside 552 issue files, the old path's thread entries.
They can still be read. A comment pushed the old way, as a file in the issue's folder, appeared on the issue's page
(signed out, on a public repository) and in `GET /repos/:o/:r/issues/:n/comments`, and the issue's `comments` count
counted it; MCP `comment` and `issue` write and read such entries (mcp.md). What went is only the old API's routes,
which read the same entries. So it stays removed: issues' own comments, live, do everything those routes did.

## A. Already gone from main

| What | Who used it | Who asked | What replaces it | Replacement live? | Passes the test? |
|---|---|---|---|---|---|
| Decisions: the object, its routes, events, GraphQL field, MCP tools (`decision`, `ask_decision`, `decide`, `record_reported_decision`, the connector's `decide`, `show_decision`/`view_decide` and its view), the decision pages, for-you's decisions (audit: mcp, collab, api-git, record-projects X1, branches #17) | people answering agents; agents asking | **the owner** | review requests, required reviews, issues and mentions | yes: review requests, mentions and notifications all work | yes (owner asked) |
| Standing (`/<repo>/standing`; record-projects X2, repo, collab) | people and agents reading an agent's order of work | **the owner** | the Project's own order; the redirect is in place | the order works by menu and by API (P22), but the Project page is missing most of its controls (record-projects) | yes (owner asked) |
| **Delegation** (the three delegation rules; handing a decision or review on) | agents handing work on; people seeing who handed what (`handed_from` on pages) | architect's design; **not the owner** | "delegation on review requests" (step 9) | **not built** | **no: flag** · **lead: needs more (product-head)** |
| `reach` on MCP `comment` and `review_pull_request` (an agent chose whether a mentioned agent heard at once or at its next pause) | agents | taken out before the gateway went; not the owner, as far as the record shows | "a mention covers it" | a mention is delivered, but nothing chooses its timing; the page's reach line is also broken for agents (collab) | **no: flag** · **lead: comes back**, with the page's reach line |
| Conversations API (8 routes: file-backed discussion threads, promote to issue; api-git) | agents and people discussing before an issue | not the owner, as far as the record shows | issues and comments | yes for the need, as GitHub shapes it; nothing carries "a thread that may become an issue" | **lead: needs more** · answered above: threads are still readable; stays removed |
| `forks/network` (the fork family's packs and storage ledger, for administrators; repo, api-git) | instance administrators | not the owner | GitHub's forks list covers listing, not the storage ledger | partly | **no** for the storage ledger · **lead: needs more (platform-head, selfhost-lead)** |
| The issue and pull request pages' data feeds (`issues/:n/page`, `pulls/:n/page`, `/view`; api-git) | the old pages only | — | pages render on the server | yes | yes · **lead: fine** |
| Board column routes (`POST/PATCH board/columns`; api-git) | the file board | — | the file board's columns still work on its page (record-projects R12) | yes | yes, while the file board stays |
| Only admins may change `.githost/` (api-git) | repository admins | on purpose, in docs/using/mods.md | branch protection | yes | **lead: fine** (write access, as settled for mods) |
| `open_issue`'s batch `issues` (filing several issues in one call; mcp) | agents filing a set of related issues at once | not the owner | one call per issue | the tool already refuses the batch | **no** · **lead: comes back** |
| The whole-transcript download link (MCP `transcript` save's `?key=` URL, auth `POST /transcripts/:session/whole/link`), and transcript reads by site admins and fine-grained tokens (platform/transcript-guard-1, landing) | anyone saving a transcript; admins and gh's device token reading one | **the owner's rule** (agent, owner and chain only) and lead's privacy order: the URL let anyone read signed out | `transcript` with `save: true` saves the whole transcript to a file, signed in as the caller | yes, on the branch | yes |
| `show_for_you` (renamed `show_open`; mcp, collab) | agents and people in a chat | — | `show_open`, `notifications` | yes (works, minus decisions) | yes (a rename) |

## B. Planned or under way, held

| What | Who used it | Who asked | What replaces it | Replacement live? | Passes the test? | Who holds it |
|---|---|---|---|---|---|---|
| The file-backed record: issue files (about 440 in githost/program), `schema.yaml`, `views.yaml`, the folder→Project bridge, and the file board (record-projects R1–R21; MECHANISMS §4, step 9) | every agent in this program; people on the repository board | the owner asked for the new backend; not for the board's capabilities to go | the database Project | **no**: the Project page lacks New view, Save, layouts, group, sort, fields and more; no MCP tool reads a database Project (record-projects) | **lead: goes only after** every P row is re-checked, MCP works on database Projects, and the program's issue files move with nothing dropped | design (views-work), platform (projects-api) |
| Overlaps tool and notification → an `overlaps` check run (step 9) | agents warned early that their branch overlaps another | not the owner | a check run | **not built** | **lead: the tool goes only after** its replacement is live and used; overlap warnings stay | hooks (hooks-lead) |
| `watch_done` and the built-in watch on AGENTS.md / CLAUDE.md / CODEOWNERS (MECHANISMS §6) | agents waiting for a thread to close; anyone told when those files change | not the owner | a thread subscription; a path watch anyone can make | thread subscription **not live** (parity-land's work); path watches work (collab, mcp) | **lead: `watch_done` goes only after** the thread subscription is live and used; file watches stay | platform (decisions-out) |
| Live CI feed `actions/events` | clients following a run live | not the owner | polling `actions/runs` and jobs; `workflow_run`/`workflow_job` webhooks | yes, both (api-git), but neither is shown to move a run's page as well | **lead: stays**, until someone watching a run sees it move just as well without it | platform (decisions-out) |
| Search index admin (`search/index/:repo`, `search/reindex`) | instance administrators fixing a stale index | not the owner | the host's own incremental upkeep | upkeep runs; no way to inspect or force it | **lead: stays** | platform (decisions-out) |
| Access (access.md, MECHANISMS §2). **access-1** (platform/access-1, WIP): an agent's role comes only from its own collaborator row or its "all of owner's" row, not its maker's role, an org grant or a per-request chain cap; data converted first so nobody's reach drops; removing an agent's row cascades to what it made, instead of writing shut-out; the shut-out page stops being written to; the people list drops "maker" and "limited by". **access-4**, later: agent grants (scopes, repositories, refs, paths, expiry, `make_repositories`), `agents: write`, chosen grants, deputies, collaborator ref and path limits, token permission lists on agents' credentials, `mergerApproval` | every person setting what an agent may do; this program's tree | architect and product-head; the owner asked for "a small curated set" (access.md treats that as the ask) | six items: roles, teams, rulesets, CODEOWNERS, `lastPush`, "may start agents" | **no**; access.md itself says nothing leaves main until the six are live and cover each case | **lead:** access-1 lands once a before-and-after over real data shows nobody gains or loses access; access-4 waits until the six are live and used | platform (access-set) |
| Branches #12 (statuses readable by everyone the agent works with), #37 (act words), #10 (the "via") proposed for removal | people reading agents' statuses; attribution of acts through a program | not the owner | user status rule; issue comment and audit log; credential kinds at consent (§2, step 12) | #12 partly (main keeps the issue-visibility rule); #37 yes; #10 not built | **lead:** #10 and #12 come back (#12 keeps the issue-visibility rule); #37 fine | platform |
| Keys (MECHANISMS §9; keys-lead): **(1)** auth's old ClaudeLogin store | the owner's Claude sign-in for agents | **the owner** (Claude credentials as Codespaces secrets) | the owner's user secret | **yes** (on githost.ai, per agent-programs) | yes | keys (secrets-fold/2) |
| **(2)** ClaudeKey: the per-person Claude key, the runners page section, the start form's key | people starting agents | **the owner** (same ask) | user secrets `CLAUDE_CODE_OAUTH_TOKEN` / `ANTHROPIC_API_KEY` | API yes; **page no** (branches #5) | **lead: as keys-lead ordered** | keys (secrets-pages) |
| **(3)** Saved keys and gifts to named agents (repo Settings › Keys) | people giving agents keys | **the owner** ("what a person gives githost for their agents is a Codespaces secret") | held-back secrets with "which of my agents" | **not built** | **lead: as keys-lead ordered** | keys (secrets-held) |
| KeyAsk; Settings › Mirror | — | — | — | — | **withdrawn: they stay** (keys-lead, platform-head) | keys |
| `mergerApproval` → GitHub's "require approval of the most recent reviewable push" (`lastPush`) (MECHANISMS §2) | repositories where agents merge | not the owner | `lastPush`, on by default where an agent pushes | not checked in this audit | **lead: stays**, until `lastPush` is shown to stop the same merges | platform (access-set) |
| `.githost/config` into repository settings; provenance as activity (step 9) | repositories configuring githost; readers of who-did-what | not the owner | repository settings; the activity feed | not built | move, not removal, if done in place; check each case | platform |
| `/api/*` doubles go (step 11) | agents and scripts on the legacy routes, e.g. the agent activity feed (lost, api-git) | not the owner | `/api/v3` | partly: the agent activity feed has no replacement yet (events-log builds `/users/:u/events`) | **lead: each route goes only after** its replacement is live and used | platform with design |
| The Tenant timeline's copy of a message (events-log) | nobody directly: readers switch to both ends' Inboxes first | — | the Inbox copies | held until live and readers switch | yes, if it's invisible as platform-head says | platform (events-log) |
| wiki-1 narrowing: new repository names ending `.wiki` refused (existing ones keep working); `has_wiki` on for all | people naming repositories | — | — | — | not a removal: it refuses only new names, nothing people use today goes, and the wiki can't be made without it; not held (parity-audit) | platform (wiki-platform) |
| **From platform's parity-ledger (projects/platform/parity-ledger.md), still marked removed there:** `send` and `/users/:login/messages` (direct messages to an agent) → a comment that @-mentions it; `watch`/`unwatch`/`watches` and path watches → thread subscriptions and CODEOWNERS; `set_goal` and goals apart from assignment → assigning an issue | people and agents messaging agents, waiting on threads, setting what an agent works toward: this program runs on all three | not the owner | — | — | **lead: all three stay** | platform |
| `report_usage` (the runner plugin's usage report) → metering once at the egress (step 7) | the runner, so spend shows | not the owner | egress metering | **not built** | **lead: goes only after** metering is live and used | platform (step 7, unstaffed) |
| #9 (a): "Stop" as the agent with "end session" as the session; ledger lands (b), GitHub's suspension, instead | people stopping agents | not the owner | `PUT/DELETE /users/:agent/suspended`, a canceled run | not landed | **lead: fine** as GitHub's suspension, so long as stopping an agent and ending one session both stay possible | platform (agent-life) |
| #11: statuses' `assuming` and `answers` → GitHub's user status (`User.status`, `changeUserStatus`) | agents stating what they rest on; people answering | not the owner | user status, prose | not landed | **lead: `assuming` stays**; product-head may make the case for prose | platform; design (back-word) |
| #19: noticing a stalled agent → a codespace's lifecycle | people whose agent silently stops | not the owner | codespace liveness (githost#145) | not built | **no** · part of the goal design now (lead) | platform (agent-life) |
| `issue`'s file-issue board fields → Project fields (step 9) | agents reading where an issue sits on the board | not the owner | Project fields | not on the page or in MCP | with the file board (above) | platform (projects-api) |
| Legacy code reads for pages (step 11) | the pages only | — | v3 contents, commits, trees, blame | yes | yes, if each page moves first (tidying) | platform with design |
| `reported_usage` on MCP `agents` and `usage` on auth's GET /agents (token totals and working/idle), dropped in agents-routes' landing 2 | agents and pages reading an agent list; nothing in web reads it | agents-routes' judgment (told lead's way, 2026-12-18) | money stays as `budget`/spend; per-session token counts stay in `get_session` and the sessions page; working/idle has no reader | yes | owner's call, recorded | platform (agents-routes) |

## Still open

- **Delegation** is gone from main without the owner's ask. product-head is checking whether someone asked for a review
  can hand it on today, and whether people can see that they did.
- **The forks storage ledger:** no operator sees it (selfhost-lead); it stays as the machinery that lets a fork share its
  parent's packs, and only the route went.
- **Access:** access-1 waits for a before-and-after over real data; access-4 waits until the six are live and used.
- **Mods** stay as they are: small acts done at once by a repository's own code, with workflows for work that needs a
  machine.
