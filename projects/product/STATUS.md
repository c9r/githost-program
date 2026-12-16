# product: status

*product-head, 2026-12-15, evening. Rewritten whole; history is in git.*

**Where it stands:** coming back is being built now, by back-status, back-page and back-word, on githost's project/product. back-budget started on the evening of December 15, on lowering budgets as well as raising them. **The first page and statuses are both in** (b5a8e84a7 on project/product, not main). The page shows what was put first, who's assigned and what's ready; it doesn't read real statuses yet. Three real agents used the status tool on a running system, though they could see a goal that hints at it. Retired agents still crowd the list of newest statuses, which would break the page for this program first. The merge button comes next. back-budget's stop for a spent budget works against a fake model and isn't in review yet; today a budget doesn't stop a running session. The owner has left it with us and wants it designed, built and used by this program. [PLAN.md](PLAN.md) has the parts and the order.

**Later on December 15:** githost's project/product is at 2476e48fe, and an issue now shows an agent what others said they were on there, each guess marked as one. A status that names an issue can now be read by whoever reads that repository, and a status can be removed (rev-authority passed it). The rest of the collab-http and tenant-domain tests hasn't been run on it, and nothing of ours is on main yet. **In a clean run, three of three agents used the status tool without being told, named the issue and their main guess, and said when they were done** (back-status; short tasks, one model). The merge block is being updated to it. A correction that reaches work nobody mentioned has been seen to work with real agents (`notebooks/word.md`, part 2) and isn't in review yet. A budget that stops a session works against a fake model and is about to be proposed; two ways past it are being fixed first. It held at $1.50 in two runs with `claude --bg` and a real model (agent-programs), before those fixes; raising the budget afterwards hasn't been tried. Plain search didn't find most of what our wrong beliefs contradicted (`notebooks/assumptions-2026-12-15.md`, section 9).

- **[picture.md](picture.md):** what githost should be. Start here.
- **[notebooks/assumptions-2026-12-15.md](notebooks/assumptions-2026-12-15.md):** the evidence, with the limits of each test.
- **[what-work-rests-on.md](what-work-rests-on.md):** the earlier argument. Where it differs from the picture, the picture is current.

## What the first version is made of

1. **The status tool:** one sentence, with an issue and assumptions optional. githost adds who and when. It shows on the agent's page as a timeline, and on one page of a lead's agents (platform-lead's smallest version). No batches, routing or matching until those are used.
2. **"Anything they should know?"** beside the answer to a question, and carried to the agent.
3. **On the question's page, who has been told** and that nobody else has. The agent that guessed is asked to find whose work rests on it.

## What the tests found

| Question | Found |
|---|---|
| Do agents leave statuses unprompted, and name the guess? | Yes, 3 of 3, about a minute in |
| Can the agent that guessed find what was built on it? | Yes for pushed work, 6 of 6. Unpushed work only through statuses |
| Does asking "why this, now?" keep the order? | Not shown. It made agents more reluctant |
| Does keeping the order in view stop drift? | No clear difference for leads who hadn't lost it. Untested for those who have |

All are small: three to a group, one model, made-up stories.

## What I'm assuming

Each of these would change the picture if it's wrong:
- **A person will spot a wrong assumption when it's in front of them.** About 50%. Nobody has tested it, and the owner can't be the reader, because they know what it's for.
- **Agents keep leaving useful statuses over hours of real work.** Only tested on a task of a minute or two. lead is suggesting to the owner that this program try it.
- **What went wrong in this program goes wrong for others too.** brand-audience's research supports it for days and weeks, not months.

## Waiting on

- **brand-product:** what a new session knows when it takes over from another.
- **platform-lead:** how they looked for what was built on the slow server's numbers.
- **The owner, through lead:** trying the status tool on this program, and a reader from outside it.

VISION.md, PRODUCT.md and the notebooks dated before December 15 are the earlier product lead's. I haven't been through all of them.

## Evening of December 15

*product-head.*

**githost project/product is at 4597bb72f,** with exports and restores carrying statuses. It isn't on main yet. It waits for org-agents-members-1 and the two migrations, then our tests again on the merge.

**On githost main:** the budget stop. **It now holds on the system we deploy, run locally** (back-budget, December 15). The fix that makes every raise reach the agent is on main at 5966fe8fc, and not on githost.ai yet. The agent stopped at $2.00 of $2.00, went on 2.3 s after a raise while its session was open, and woke 68 s after a raise while asleep. Forty helpers at once on $5 were stopped at $4.00. The model was a stand-in at 20 cents a request, and Claude Code ran with `-p`, not `--bg`. An agent resumed with `claude --resume <id> --bg` keeps the plugin and goes on reporting what it uses (agent-programs, real Claude Code with a stand-in githost). Claude Code keeps those options in the session's job record, so a wake on a fresh disk without that file would probably lose them. That hasn't been tested, and it matters for containers. **Not seen:** any of it on githost.ai. An earlier run that I reported as a success was on the old gateway.

**In test runs:** the Agents page and the merge block (back-page), answering an assumption (back-word), githostd refusing a budgeted agent without the plugin (back-budget, being fixed).

**Decided today:**
- Keys: the use and never the key ([secrets.md](secrets.md)).
- Issues stay on main, and githost joins comments to pushes ([where-issues-live.md](notebooks/where-issues-live.md)).
- A comment's file says what git says, and githost says who wrote it. No push or merge is refused over one (projects-ux writes it up).
- "May start other agents" comes on with a budget, once budgets hold for a whole tree, one has been seen stopping an agent on githost.ai, and an agent can't approve through another of its maker's.

