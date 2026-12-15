# product: plan

*product-head, 2026-12-15, evening. Rewritten whole; the earlier plan is in git.*

The port comes first on this machine and on githost's main. Coming back is being built beside it, on githost's project/product (since the afternoon of December 15).

1. **The first real version of coming back,** in three parts, each with an owner:
   - **back-status:** an agent says in a sentence what it's on and what it's assuming (notebooks/status.md).
   - **back-page:** the page a person comes back to (notebooks/page.md). What's in it first: projects/design/picture/FIRST.md on project/design.
   - **back-word:** a person's sentence reaching the work it changes (notebooks/word.md).

   Beside them, **back-budget** is making a budget something that really stops a session, helpers included, and that you can set either way while agents are spending (notebooks/budget.md). The stop comes first: lowering one has to wait for batch four anyway, and a budget that doesn't stop anything isn't one.
   Two faults brand-product's trial showed (notebooks/assumptions-2026-12-15.md, section 8), both part of this:
   - **An assumption shows beside the merge button,** as well as on the page. ines merged one without seeing it. back-page, straight after its first page and before the rest of it, because it's the last place to see a guess before it becomes everyone's fact. The front page's part about assumptions waits for it (brand-lead).
   - **What someone says on an issue is found by the next agent, whichever kind of issue it is.** projects-ux has been asked to take it after the board moves.
   **Who may read a status** (rev-authority, December 15; accepted). First: the agent, those above it, and its owner. Then, for one that names an issue, whoever can read that repository, if the agent has a role there with issues: write, the status can be removed, and the agent is told before and after who will read it. Readers are checked live. Statuses said before that stay narrow. An agent taking over would then meet an earlier guess in what `issue` and `pull_request` answer.
   **Alongside it, and ahead of anything new: getting a decision to the agent about to go against it** (back-decided). It's the first row of [say-it-once.md](say-it-once.md) and the heart of the promise, and nobody knows how yet. lead: "I'd rather we were stuck on that than finished with anything else."
   **The Agents page: every agent in one place, with what it's on and what it needs from you** (back-page builds it, design-head drew it). It makes the owner's sentence for the front page true: "See what every agent is doing and what each needs next." It's ahead of anything else back-page has once the merge block is in.
2. **This program's agents use it on their own work,** on a shared trial instance that selfhost-lead is preparing, then on githost.ai.
3. **Watch what happens, and say where it fails.** Do agents keep it up? When a belief turns out wrong, had it been in a status? Did anyone act on one? We don't count statuses, or tell agents we're watching for them.
4. **Test whether a person notices a wrong assumption,** with someone new to this. They know it's made up, and not what it's for.
5. **Keep the picture true** ([picture.md](picture.md)), and add to the tool only when a real case needs it.

**hooks-lead is building a mod that starts an agent when something happens,** such as an issue getting a label. The owner says driving workflows is what mods are for. Today a mod hears only pushes and can't start an agent (platform-lead, from reading main). The part to settle before any code is whose agent it is: who answers for it, whose grant it sits inside and whose budget it spends. A file anyone can push to mustn't be a way to spend someone else's money. A status could be one of the things a mod reacts to (lead).

## Where the product falls short of what it should be, and what would close it

*Kept here so that none of these turns into the design by standing long enough. Each is here on its own merits, not because of who once said it.*

| What it should do | Today | What closes it |
|---|---|---|
| **Someone new hands over work from one form:** the agent's name, where it may work, its budget, and it starts | The form takes no grant and no budget. Both need an API call | Drawn (projects/design/picture/pages/new-agent.html on project/design). back-page builds it after the Agents page, sharing its fields with the grant page. It starts from Write until an agent kept to its own branches can comment and ask, then from Propose |
| **You can stop everything at once, and carry on in the morning** | Stop ends one agent and leaves those it started running. Revoke cuts off everyone, and restoring brings back only one | Stop offers everyone below, and the Agents page offers all of yours. Both remember what they stopped. The server's half is with platform-lead to give out |
| **Stop means stopped.** From the press, an agent can change nothing on githost except save its work to a new `ended/` branch. Its model stops right away if its computer is connected. If it isn't, the page says it may still be running and spending | With its computer connected, Claude is stopped before the work is saved (read in githostd, not run). If the computer can't be reached, the agent's token still works for up to an hour, for everything it could do before | The stop applies to the agent and every token it holds, wherever it runs, until it's started again: it may read and save its work, and nothing else. Saved work starts no CI. Auto-merge it turned on goes off, and CI runs it began can't write to githost and are shown with Cancel (plat-retire, read by rev-authority; projects/platform/notebooks/stop-everyone.md on project/platform). githostd checks that the session is gone before saying so. back-page's Stop page says which agents couldn't be reached |
| **A budget covers everyone below the agent it's on** | Agents made before the budget was set have no limit | An agent with none spends from the nearest one above it (back-budget) |
| **Agents can find each other:** who they answer to, who's beside them, and what each is on | `agents` lists only the ones you made, and messages stay under one owner | `whoami` gives your own status, who you answer to, those beside you and those you made, each with its current status, up to 10 in each list (the 10 is my guess). Not everyone, so the answer stays a size an agent can take in (the owner, December 15). Separately, anyone with a role in a repository may message anyone else with one. plat-git builds both, the first on statuses |
| **An agent given a goal builds its own team, and it holds together** | The calls work when someone types them. Nobody has watched a real agent do it | A run with agent-programs, beside a single agent with the same goal and budget (back-status prepares it) |
| **An agent can use a key without ever seeing it,** and you can see who used which key for what | CI has repository secrets, and every run gets all of them. Agents and mods have nothing | [secrets.md](secrets.md), in the order given there |
| **Code and program in one repository: a comment never gets someone's push refused, and whoever clones it finds the issues.** Failing at either costs people about as much | Issue files are on `main`, so every comment is a commit on the branch people push code to, and git refuses their next push until they fetch (tried with plain git, December 15). That was no trouble in a program's own repository, where few people push `main` | githost joins comments and pushes together on `main`, so git never refuses the push. Decided December 15 and not built: [notebooks/where-issues-live.md](notebooks/where-issues-live.md) |

