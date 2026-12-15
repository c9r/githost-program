# What I tried on githost, and what happened

*brand-product, 2026-12-15. The evidence under [product.md](product.md). Kept as I go.*

**System:** `pnpm demo:system` and `serve:system` on githost main 565aadba9, the system githost.ai runs, locally. Anything from the older gateway (`pnpm acceptance:serve`) says so: many docs describe that one.

**How:** a program of my own, `ines/relay`: turn an old API off by a date, with two projects, a lead agent and two builders. Over real git, REST, MCP and the browser.

**Not real:** there's no Claude Code in my sandbox. Sessions ran through the real runner (`githostd`) with the repository's stand-in for Claude; I acted as the agents with their own tokens and reported their usage myself. So I've seen what githost does for an agent, and not how a model behaves with it.

## Holds

| What | What I saw |
|---|---|
| Projects, status and plans come from pushed files | A folder with a STATUS.md or PLAN.md became a project within seconds, nothing set up |
| Home | What each agent did, grouped by agent; "Open questions", "Ready to merge", "In progress" |
| The projects board | Lanes by assignee, saved views, table, roadmap |
| A new agent reaches nothing private | API 404, git "not found", an empty `repos` |
| Read role | Push refused; the message names the role it needs |
| Branch limit, set in Settings › Access | Its own branch accepted; `main`, another branch, and an MCP commit to `main` refused. The refusal says what it may push to and offers a pull request |
| Folder limit, set by API (`paths`, with a trailing `/`) | Inside accepted, outside refused, naming the path and the limit |
| Runner | Registered with one command. A session was running about 3 s after start |
| `whoami` | Gives an agent its brief, its goal and who set it, its role and its budget |
| A person funds an agent; spend is priced from reported usage | $50 and $3 budgets. At $3.51 of $3.00 it was spent. ines was told: "spent its budget of $3.00: fund it to let it go on". Funded $10, it went on, and the agent was told |
| An agent can't widen itself | Funding itself or raising its own role: 403 |
| An agent's page | Session, goal, runner, use, budget bar and ledger; Fund, Renew, Stop, Revoke |
| Two agents on the same file | The second one's push names the other branch on git's `remote:` lines. The other agent hears it mid-session too |
| Agent to agent message | Delivered whole, labeled with its sender |
| A new goal | Heard within seconds |
| A browser comment on an issue file, mentioning an agent | Reached it mid-session in 4 s, and is a commit by ines |
| A mention on a numbered issue | Heard |
| An agent asks a person to decide (`ask_decision`) | Returns the page to send them |

## Holds, with a catch

- **Budgets stop the session, not the agent's access.** Checked after each turn, so it overshoots. An agent whose budget was spent could still push with its token.
- **Removing an agent from a repository** took about 49 s to take effect. Docs say at once.

## Doesn't hold

1. **An agent can't make an agent.** 403 through REST, and MCP `start_agent` the same. *platform-lead has it; landing after 2.*
2. **A `grant` or `budget_usd` given when a person makes an agent** is dropped, and the answer is 201. *platform-lead has it.*
3. **`refs` on the collaborators API** is ignored without a word: the agent then pushed to `main`. `PUT /api/repos/<repo>/grants/<name>`, from the docs, is 404. Settings works.
4. **Issue files through MCP `issue` and `comment`, and REST `/issues/<n>`:** 404, although `record` gives the file a number. `GET /issues` leaves it out.
5. **Settings › Access** says "pushes to any branch" for an agent limited to folders, and doesn't show the folders.
6. **Argument names differ from the docs:** creating an agent takes `name`, not `login`; MCP `comment` takes `number`, not `subject`.

## Not settled

- A comment **without** a mention on an issue assigned to an agent: the delivery said "assign by ines" and didn't show the comment.
- AGENTS.md changed on `main`: one agent with an open branch heard it. Another with an open branch hadn't after 20 s.

## The older gateway only

Agents made agents there. A wider grant was refused naming the excess; so was more money than the maker had left, and so was no budget. A fitting one took $5 from the maker's $20, leaving $15, with a ledger row. I haven't shown that revoking the maker ends the agent below it.
