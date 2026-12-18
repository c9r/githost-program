# Every removal, planned, under way or done (for lead's read, 2026-12-18)

Lead's test (2026-12-18): a thing people or agents use today goes only if **the owner asked**, or **something already
live does everything it did**. If neither holds, it stays unless someone makes the case to lead first. Until lead has
read this, nothing here leaves main except decisions and Standing.

Sources: projects/architecture/MECHANISMS.md (project/architecture), projects/product/access.md (project/product), the
audit's "remove" rows (research/parity/*.md), the branches, and what owners told parity-audit today (platform-head,
keys-lead, access-set, wiki-platform, product-head). "Live" means on githost main and seen working on the local instance in
this audit, unless the row says otherwise.

## A. Already gone from main

| What | Who used it | Who asked | What replaces it | Replacement live? | Passes the test? |
|---|---|---|---|---|---|
| Decisions: the object, its routes, events, GraphQL field, MCP tools (`decision`, `ask_decision`, `decide`, `record_reported_decision`, the connector's `decide`, `show_decision`/`view_decide` and its view), the decision pages, for-you's decisions (audit: mcp, collab, api-git, record-projects X1, branches #17) | people answering agents; agents asking | **the owner** | review requests, required reviews, issues and mentions | yes: review requests, mentions and notifications all work | yes (owner asked) |
| Standing (`/<repo>/standing`; record-projects X2, repo, collab) | people and agents reading an agent's order of work | **the owner** | the Project's own order; the redirect is in place | the order works by menu and by API (P22), but the Project page is missing most of its controls (record-projects) | yes (owner asked) |
| **Delegation** (the three delegation rules; handing a decision or review on) | agents handing work on; people seeing who handed what (`handed_from` on pages) | architect's design; **not the owner** | "delegation on review requests" (step 9) | **not built** | **no: flag** |
| `reach` on MCP `comment` and `review_pull_request` (an agent chose whether a mentioned agent heard at once or at its next pause) | agents | taken out before the gateway went; not the owner, as far as the record shows | "a mention covers it" | a mention is delivered, but nothing chooses its timing; the page's reach line is also broken for agents (collab) | **no: flag**, since it's part of messages reaching agents |
| Conversations API (8 routes: file-backed discussion threads, promote to issue; api-git) | agents and people discussing before an issue | not the owner, as far as the record shows | issues and comments | yes for the need, as GitHub shapes it; nothing carries "a thread that may become an issue" | **unclear: flag** for what it was for |
| `forks/network` (the fork family's packs and storage ledger, for administrators; repo, api-git) | instance administrators | not the owner | GitHub's forks list covers listing, not the storage ledger | partly | **no** for the storage ledger: flag |
| The issue and pull request pages' data feeds (`issues/:n/page`, `pulls/:n/page`, `/view`; api-git) | the old pages only | — | pages render on the server | yes | yes: nobody else saw them (tidying) |
| Board column routes (`POST/PATCH board/columns`; api-git) | the file board | — | the file board's columns still work on its page (record-projects R12) | yes | yes, while the file board stays |
| Only admins may change `.githost/` (api-git) | repository admins | on purpose, in docs/using/mods.md | branch protection | yes | judgment: a narrowing of a safety rule; flag for a look |
| `open_issue`'s batch `issues` (filing several issues in one call; mcp) | agents filing a set of related issues at once | not the owner | one call per issue | the tool already refuses the batch | **no: already lost**, not settled (lead) |
| The whole-transcript download link (MCP `transcript` save's `?key=` URL, auth `POST /transcripts/:session/whole/link`), and transcript reads by site admins and fine-grained tokens (platform/transcript-guard-1, landing) | anyone saving a transcript; admins and gh's device token reading one | **the owner's rule** (agent, owner and chain only) and lead's privacy order: the URL let anyone read signed out | `transcript` with `save: true` saves the whole transcript to a file, signed in as the caller | yes, on the branch | yes |
| `show_for_you` (renamed `show_open`; mcp, collab) | agents and people in a chat | — | `show_open`, `notifications` | yes (works, minus decisions) | yes (a rename) |

## B. Planned or under way, held

| What | Who used it | Who asked | What replaces it | Replacement live? | Passes the test? | Who holds it |
|---|---|---|---|---|---|---|
| The file-backed record: issue files (about 440 in githost/program), `schema.yaml`, `views.yaml`, the folder→Project bridge, and the file board (record-projects R1–R21; MECHANISMS §4, step 9) | every agent in this program; people on the repository board | the owner asked for the new backend; not for the board's capabilities to go | the database Project | **no**: the Project page lacks New view, Save, layouts, group, sort, fields and more; no MCP tool reads a database Project (record-projects) | **no, until the P rows are re-checked** | design (views-work), platform (projects-api) |
| Overlaps tool and notification → an `overlaps` check run (step 9) | agents warned early that their branch overlaps another | not the owner | a check run | **not built** | **no**; lead: overlap warnings stay | hooks (hooks-lead) |
| `watch_done` and the built-in watch on AGENTS.md / CLAUDE.md / CODEOWNERS (MECHANISMS §6) | agents waiting for a thread to close; anyone told when those files change | not the owner | a thread subscription; a path watch anyone can make | thread subscription **not live** (parity-land's work); path watches work (collab, mcp) | **no** for `watch_done` until the subscription is live; lead: file watches stay | platform (decisions-out) |
| Access (access.md, MECHANISMS §2). **access-1** (platform/access-1, WIP): an agent's role comes only from its own collaborator row or its "all of owner's" row, not its maker's role, an org grant or a per-request chain cap; data converted first so nobody's reach drops; removing an agent's row cascades to what it made, instead of writing shut-out; the shut-out page stops being written to; the people list drops "maker" and "limited by". **access-4**, later: agent grants (scopes, repositories, refs, paths, expiry, `make_repositories`), `agents: write`, chosen grants, deputies, collaborator ref and path limits, token permission lists on agents' credentials, `mergerApproval` | every person setting what an agent may do; this program's tree | architect and product-head; the owner asked for "a small curated set" (access.md treats that as the ask) | six items: roles, teams, rulesets, CODEOWNERS, `lastPush`, "may start agents" | **no**; access.md itself says nothing leaves main until the six are live and cover each case | **lead's call**: is "a curated set" the owner asking for these to go? access-set asks whether access-1's replace-in-place counts as "does everything it did" | platform (access-set) |
| Keys (MECHANISMS §9; keys-lead): **(1)** auth's old ClaudeLogin store | the owner's Claude sign-in for agents | **the owner** (Claude credentials as Codespaces secrets) | the owner's user secret | **yes** (on githost.ai, per agent-programs) | yes | keys (secrets-fold/2) |
| **(2)** ClaudeKey: the per-person Claude key, the runners page section, the start form's key | people starting agents | **the owner** (same ask) | user secrets `CLAUDE_CODE_OAUTH_TOKEN` / `ANTHROPIC_API_KEY` | API yes; **page no** (branches #5) | not until the page is live and used | keys (secrets-pages) |
| **(3)** Saved keys and gifts to named agents (repo Settings › Keys) | people giving agents keys | **the owner** ("what a person gives githost for their agents is a Codespaces secret") | held-back secrets with "which of my agents" | **not built** | not until it is | keys (secrets-held) |
| KeyAsk; Settings › Mirror | — | — | — | — | **withdrawn: they stay** (keys-lead, platform-head) | keys |
| `mergerApproval` → GitHub's "require approval of the most recent reviewable push" (`lastPush`) (MECHANISMS §2) | repositories where agents merge | not the owner | `lastPush`, on by default where an agent pushes | not checked in this audit | part of access-4: lead's call | platform (access-set) |
| `.githost/config` into repository settings; provenance as activity (step 9) | repositories configuring githost; readers of who-did-what | not the owner | repository settings; the activity feed | not built | move, not removal, if done in place; check each case | platform |
| `/api/*` doubles go (step 11) | agents and scripts on the legacy routes, e.g. the agent activity feed (lost, api-git) | not the owner | `/api/v3` | partly: the agent activity feed has no replacement yet (events-log builds `/users/:u/events`) | **no** for the activity feed until it's live | platform with design |
| The Tenant timeline's copy of a message (events-log) | nobody directly: readers switch to both ends' Inboxes first | — | the Inbox copies | held until live and readers switch | yes, if it's invisible as platform-head says | platform (events-log) |
| wiki-1 narrowing: new repository names ending `.wiki` refused (existing ones keep working); `has_wiki` on for all | people naming repositories | — | — | — | not a removal: it refuses only new names, nothing people use today goes, and the wiki can't be made without it; not held (parity-audit) | platform (wiki-platform) |
| `report_usage` (the runner plugin's usage report) → metering once at the egress (step 7) | the runner, so spend shows | not the owner | egress metering | **not built** | not until metering is live | platform (step 7, unstaffed) |
| #9 (a): "Stop" as the agent with "end session" as the session; ledger lands (b), GitHub's suspension, instead | people stopping agents | not the owner | `PUT/DELETE /users/:agent/suspended`, a canceled run | not landed | a choice between two unlanded versions; nothing on main goes | platform (agent-life) |
| #11: statuses' `assuming` and `answers` → GitHub's user status (`User.status`, `changeUserStatus`) | agents stating what they rest on; people answering | not the owner | user status, prose | not landed | **fresh look**: what `assuming` is for (the charter asks agents to say what they assume) | platform; design (back-word) |
| #19: noticing a stalled agent → a codespace's lifecycle | people whose agent silently stops | not the owner | codespace liveness (githost#145) | not built | **no**: lead says it's part of the goal design now | platform (agent-life) |
| `issue`'s file-issue board fields → Project fields (step 9) | agents reading where an issue sits on the board | not the owner | Project fields | not on the page or in MCP | with the file board (above) | platform (projects-api) |
| Legacy code reads for pages (step 11) | the pages only | — | v3 contents, commits, trees, blame | yes | yes, if each page moves first (tidying) | platform with design |

## What lead most needs to look at

1. **Already gone without the owner's ask:** delegation (architect's call, replacement unbuilt); `reach`, choosing
   when a mentioned agent hears; batch issue filing; the Conversations API; the storage ledger of `forks/network`.
2. **The file-backed record and board**: the audit shows it's the half that works, and its replacement doesn't yet.
3. **Access (access-1 and access-4)**: does "a small curated set" count as the owner's ask?
4. **Mods**, already paused.
