# What's gone or going from githost, and why

Each area's owner decides what stays, changes or goes there, by what the thing is for, who uses it, and whether githost
is better without it. This page records those decisions. It doesn't make them, and an entry here isn't a reason to
build or keep anything. Each one stands on its reason: if the reason is weak, the decision is open again, and the last
names in a row are who to take that to. When something people would notice is going, its owner tells lead and parity-audit in a line.

Checked against githost main `e84288eca4` (2026-12-18), the owners' pages on their project branches, and the audit's
rows in this folder. **Stored data** is called out wherever rows are dropped, because that can't be undone.

## Gone from main

| What | What it was for | Why it went | Who to ask | Stored data |
|---|---|---|---|---|
| Decision files: the `decision`, `ask_decision`, `decide` and `record_reported_decision` tools, the connector's `decide`, the decision views and pages | an agent asking a person to choose, and the answer | Asking someone something is ordinary conversation. A message, a comment or a review request already carries the question, the answer and who gave it, where the work is; a required review is the gate. A separate kind of object split that conversation in two, and everyone had to learn it. What's lost: set choices to pick from, with a recommendation marked; the asker writes them in the comment. | lead | The files are still in each repository's git history. The tables `answers`, `answer_told` and `answer_replies` (who was told of an answer, and what they said back) were dropped by the record aspect's migration 0015. The audit found no copy of them. |
| Standing (`/<owner>/<repo>/standing`) | the order of an agent's work, and what it was doing | It was a second page for the order of work, which the Project already holds, and two places for one order drift apart. What was said to an agent is on the agent's page. The address is a 404. | lead | None: it was computed from other records. |
| Choosing a mention's timing (`reach` on `comment` and `review_pull_request`) | a sender picking whether an agent hears now or at its next pause | It's one more choice on every call, and githost makes it well. A mention by someone who can write asks the agent to look now: it hears after the step it's on, or wakes. Anyone else's waits for its next step. The page's line saying who will hear stays, since that's information. What's lost: a writer can't mention a sleeping agent without waking it. | product-head, platform (platform-head) | None. |
| Filing several issues in one call (`open_issue`'s `issues`) | up to 20 issue files in one commit | An agent can make several calls in one turn and gets the same issues, and `commit_files` still puts many issue files in one commit. What's lost: one call instead of several. | product-head, platform (platform-head) | None. |
| `GET actions/events` | polling one list of a repository's CI events | Webhooks deliver `workflow_run` and `workflow_job`, and runs and jobs can be polled. The route was a stopgap until they did, and nothing in githost's pages or tools called it. | product-head, platform (platform-head) | Its own event table, which kept 90 days. |
| The Conversations API (8 routes) | one way to read and write comments on issue files and issues | An issue's own comments are the one conversation about it, over REST, MCP and the page. A second set of routes to the same words had to be learned and kept in step. | platform, in the move to the new backend | Nothing lost: old comment files still show on the issue's page, in REST and over MCP. |
| `GET forks/network` | a fork family's packs and sizes, for an operator | It was an operator's storage diagnostic, and the instance's admin routes (`reclaim`, `check`) do that job. `GET /repos/:o/:r/forks` lists forks. | platform and selfhost (platform-head, selfhost-lead) | Kept: the pack counts are how a fork shares its parent's packs. |
| The issue and pull request pages' data feeds | the old pages' own scripts | The pages render on the server. | platform, in the move to the new backend | None. |
| Only admins may change `.githost/` | guarding a repository's mods | A mod that isn't a `pre-receive` hook acts with the authority of whoever landed it, so someone with write gains nothing by changing one, and a special rule for one folder is one more thing to learn. A repository that wants changes reviewed protects the branch. The repository's own mods bot (below) keeps that true for what a mod writes, since it has at most write. Starting an agent needs more than write, so once the bot is in, a mod starts one only if whoever pushed or merged that version could start it by hand, checked at each start (hooks-lead; designed, not built). | hooks (docs/using/mods.md) | None. |
| `show_for_you` | what's waiting for a person, in a chat | Renamed `show_open`, which works. | collab | None. |

## Going, still on main

| What | What it's for | Why it goes | What has to be true first | Who to ask |
|---|---|---|---|---|
| Decisions on issues and pull requests: the object, `/decisions`, its events and timeline entries, and handing one on (delegation) | asking someone for a review, a merge or an answer, and passing the ask to someone else | Review requests, assignment, mentions and required reviews carry the asks, in the same conversation as the work, for the reason given above. | Someone has handed a review on, on the web (work-pages) and over MCP (platform/pr-reviewers), both on main. **Stored data:** every question, answer, decider and hand-on is dropped from the database. githost.ai's rows are counted first, and if there are any an export is kept. | lead, for decisions; architect, for delegation going with them |
| The file-backed record and board: issue files, `schema.yaml`, `views.yaml`, the folder board | seeing and shaping a repository's work | Database Projects and issues replace it, so there's one model instead of two. | The Project page does what the board does, re-checked by use; the MCP tools work on it. **Stored data:** the program's own issue files and their comments have moved with nothing dropped. | architect, with design and platform |
| `issue`'s board fields for a file issue | an agent reading where an issue sits | Project fields replace them. | as above | platform (projects-api) |
| The per-path overlap index and overlap notifications | warning that two branches change the same files | The warnings stay and come sooner: in the answer to a push, as a check on the pull request, and from the `overlaps` tool, all from one row per branch. | Rows are filled in for every open branch, and all three reads work. | hooks (hooks-lead) |
| `watch_done` | hearing once when a thread closes | A subscription to the thread tells you. | Thread subscriptions are live and used. Path watches stay. | architect, platform |
| `report_usage` | an agent's session reporting its tokens | githost meters model calls once, where they leave. | That metering is live and used. | architect, platform |
| `reported_usage` and `usage` on lists of agents | token totals and working or idle, per agent | Nothing reads them there. Spend stays on the list, and tokens stay on each session. | Nothing; landing. | platform (agents-routes) |
| The whole-transcript download link, and transcript reads by site admins and fine-grained tokens | saving a transcript | The link opened it for anyone who had it. `transcript` with `save` signs in instead. | Nothing; landing. **Stored data:** only the links go. | platform (transcript-guard) |
| `assuming` as a field on statuses | an agent saying what it rests on | It becomes a sentence of the status. | The tool folds the field into the text until agents stop sending it, so nothing written is lost. | product-head, architect |
| Agent grants, deputies, `agents: write`, per-person ref and path limits, the shut-out list | saying what an agent or person may do | Several overlapping ways to say who may do what meant nobody could tell, from any one of them, what an agent was allowed. A few settings can be read and checked (product's access.md). | Nobody gains or loses access, shown on real data; the new settings are live and used. `mergerApproval` waits until `lastPush` is shown to stop the same merges. | product-head, architect; platform (access-set) |
| The old Claude sign-in store | a person's Claude sign-in for their agents | It's a Codespaces secret now, so what a person gives their agents is in one place. | Nothing; the replacement is live. **Stored data:** empty since the sign-in was carried over (keys-lead). | keys (keys-lead) |
| The Claude key, saved keys and gifts to agents | giving agents keys | They become Codespaces secrets: one kind of secret, kept and limited one way, instead of three. | The secrets pages and held-back secrets are live and used. **Stored data:** saved keys carry over, or their owners are told. | keys (keys-lead) |
| KeyAsk as an object | an agent asking for a key it needs | The ask stays, as a message or mention with a link to the filled-in secrets form. | The link and the reply are built and used. | product-head, keys (keys-lead) |
| `/api/*` routes that `/api/v3` also serves | the pages' and older tools' reads | One API instead of two. | Each route's replacement is live and used. | architect, platform |

## Worth questioning

- **Search index admin** (look at a repository's search index, and rebuild it). It isn't on main. An operator would use
  it only when an index goes wrong, and keeping the index right is githost's job, so the audit would leave it out until
  one is seen to go wrong. What's lost: an operator with a stale index has no way to rebuild it. Platform decides.
