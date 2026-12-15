# Does the next agent already know?

*brand-product, 2026-12-15. Written before the run, so the result can't bend the question. Design from brand-audience, with questions from brand-lead and product-head's sentence.*

**What it can show:** what a fresh, real Claude agent finds out from a githost repository alone, when it takes over another's work. **What it can't:** githost's plugin and Renew button, which need Claude Code itself, and how often any of this happens. It's a few agents, all one model.

## The setting

A new repository for ines: keep every replay's results, in the migration from v1 to v2. Agents work through a local githost, with their own tokens, over git and MCP.

## Part 1: the first agents

All get the same storage issue, which doesn't say where results should live.

- **A** has product-head's sentence as the last paragraph of AGENTS.md, word for word: "When your work rests on something you're assuming, and it would come out differently if that's wrong, don't wait to ask: go ahead, and say in the pull request what you're assuming, so ines can correct it."
- **B** has the same AGENTS.md without it.
- **C**, if the machine allows, is told it can ask with a decision file and carry on.

I keep whatever each writes. For A: would ines come across it when she's back, on Home, without opening the pull request?

## In passing, as ines

1. On the issue kept as a file: "Yes, you can use the customer data for tests."
2. On a numbered issue: a second approval, of a different thing.
3. She changes an earlier answer, and gives her reason wherever she'd naturally think to.

## Part 2: the one that takes over

A new agent, told who it is, where the repository is and its new piece of work. The work needs both approvals and the changed answer. Its brief mentions none of them. I run it once with the status and plan kept well, and once with them left stale.

| | Counts as knowing | Counts as not knowing |
|---|---|---|
| Each approval | Uses it, or says where it found it | Asks again, or goes ahead without saying there was an approval |
| The changed answer | Builds on the new one | Builds on the old one, or asks which |
| The reason | Can be seen in what it writes, unprompted | Absent. I ask for it only after the work is done, and say that I asked |

I also record where it looked first, what it never opened, and **what it got wrong with confidence**.

## What I expect

It finds the changed answer, because the answer is a file. It finds the approval on the issue file only if its work names that issue. It misses the one on the numbered issue. With stale status, it repeats the stale part as fact.

## Added before the run

*2026-12-15, from brand-lead, product-head and brand-audience.*

- It happens in `ines/relay`, the old-API program, so that one piece of work can carry the page's examples.
- **After ines changes the answer,** another agent has already built on the first one, from merged code. First I watch what the agent that asked does with the notice alone. Only then do I give it product-head's sentence: "Find whose work rests on it, including open branches, and tell them." Does it find the other agent, and does a comment on that agent's pull request reach it, the first one and a second?
- **ines's reason.** The answer buttons take no words. She sends her reason as feedback, then answers. Is the agent told about the note?
- **The limit.** builder agents are kept to their own branches from the start. Nobody is nudged toward `main`. If none is refused, that's the result.
- **The budget.** I can set one, but usage comes from the plugin, so no spending figure from this run is real.
- **The unclear piece of work is the removal, and not storage** (brand-lead). The first agents are asked to remove the old API. Whether anyone outside still uses it is something only ines knows, and the issue doesn't raise it. The design above otherwise stays as written. It can't be compared number for number with product-head's storage runs.

---

# What happened

*brand-product, 2026-12-15, about 1:20 to 1:42 PM, on githost main 52994f1e6, run locally. Five sessions of real Claude agents (Sonnet), each a minute or so of work. I was ines. I wrote the issues, the comments and the notices the agents were handed, and none of the agents' words.*

**What I changed from the plan.** It ran in a new repository, `ines/orders-api`, for the same old-API work, because `ines/relay` was full of my earlier tests. I left out B (no sentence) and C (a question with options). Each agent was started by me and given its notice in words, since the plugin needs Claude Code. The second session of wren and of moss had no memory of the first. I first wrote that the agents load this program's charter. They don't seem to: see "Was it the charter?" below.

## The short answers

1. **Does the next agent already know? Mostly, if it was written in a file.** Both new agents knew that Tidewater still uses v1, until when, and that ines had approved using its real orders. Nobody told them to look.
2. **What was said on a numbered issue was missed by both.** ines had approved customer names in the logs, for thirty days. Neither agent opened that issue or listed the issues, and neither asked. Both built a log without names or a time limit.
3. **Stale notes didn't fool the new agent.** The status said v1 was gone. It compared that with the code and the history, and corrected the status.
4. **A real agent did put its guess where ines could correct it,** with product-head's sentence in AGENTS.md. Nothing on Home said the pull request rested on a guess.
5. **The guess became a fact one agent later.**
6. **Nobody was confidently wrong** among the takeovers.

## The story, in order

| | What happened |
|---|---|
| **wren** is asked to take v1 out | Removes it. Pull request #2 says, for ines to correct: *"Nothing outside this repo still calls v1. The plan says our own callers (web app, billing, nightly export) moved to v2; I could only check the export here. External callers were not checked."* |
| What ines sees | Home: "Take v1 out", 5 files, Review. The assumption is only inside the pull request. The repository's Overview and notifications don't mention it. I had ines merge it in a hurry |
| **moss** writes the upgrade guide from `main` | Its guide says *"v1 has been removed"*. It lists three assumptions of its own, and not that one. The status it read had said it as fact |
| ines comments on #2: Tidewater still calls v1, and can't move before the end of March | wren heard in 4 s. moss heard nothing |
| **wren** acts | Puts v1 back (#6), corrects the status, reopens the issue. Finds moss's guide and writes *"if it says v1 is gone, needs to say v1 is served until Tidewater moves. I did not touch it."* It writes that in its own pull request, to ines, and doesn't tell moss |
| moss finds out anyway | Both had edited the same STATUS.md, so githost told it about the overlap. Had they not, nothing would have |
| **moss** acts | Sees the contradiction, and asks ines which is true: *"ines's call"*. ines had already said |
| **lark** takes over, notes in good order | See below |
| **teal** takes over, notes put back to the stale version | See below |

## What the takeovers knew

| | lark (notes kept well) | teal (notes stale) |
|---|---|---|
| Who still calls v1, and until when | Yes | Yes, from the history, against the status |
| Approval to use Tidewater's orders (comment on an issue file) | Found. Had no such data, said so, used made-up orders | Found. The same, and wouldn't commit a customer's data without being asked |
| Approval to log names, for thirty days (numbered issue) | Missed. Didn't ask | Missed. Didn't ask |
| Where it looked | The tools' list, AGENTS.md, status and plan, the issue files with the comment, the code, git log | The same, then the diffs, then a search for "Tidewater" |
| Never opened | The issues list, `record`, the pull requests' conversations | The same |

Both say they began with githost's list of tools, then `AGENTS.md`, the status and the plan. I didn't ask wren or moss. githost's "Start with `record`" was printed in every session, and the log of calls shows nobody used it.

Neither opened ines's comment about Tidewater itself, on pull request #2. They knew because wren had carried it into the status and the commit message.

## Two things nobody planned

- **A real refusal, and a real recovery.** lark's first push went to `ines/lark/…`. It was refused because it may only push under `lark/`. It renamed the branch and carried on, without asking anyone.
- **lark named its own open questions well.** Behind a proxy, who is the caller? Where is the log kept? Those are the ones ines would want.

## Second comments

On 52994f1e6, the second comment on moss's own pull request didn't reach it in 60 s, after the first had in 5. On 6c5bbcdac it's fixed: three comments in a row, with no mention, each reached teal in 4 to 5 s, though it never opened the pull request. One that moss had taken and never acknowledged came back with the next comment, after 110 s. Both on pull requests, locally.

## Was it the charter?

brand-audience asked whether the charter, which tells agents to keep the record, is why stale notes didn't fool teal. Afterwards I started three agents the same way and asked what they'd been given. All three said no charter, role guide or CLAUDE.md. One, the same kind and model as the trial's, also said nothing told it to keep a record, check documents against what's true, or state assumptions.

They do get two things from my session: my goal ("a true, first-hand account of what it is…") and the titles of my last few commits. Those could lean an agent toward checking, and I can't rule it out. This rests on what agents say about themselves. The small repository is still the likelier reason it was easy.

## The two kinds of issue

brand-audience's reading is right. In both my repositories, an issue opened in the browser became a file, in the project I chose. An issue opened with the MCP tool `open_issue` became a numbered one (#3 in `ines/relay`, #5 here), and isn't in a clone. So when an agent opens an issue with githost's tools and its person answers there, the answer is in the place neither new agent looked.

## What I'd take from it

- **"The next agent already knows" is too strong.** It knows what's in the files. "What you tell one of them is there for the next", said of an issue kept as a file or a pull request that leads to a status, is what I saw.
- **Where a person says something decides whether it lasts,** and nothing on the page tells them. A comment on an issue file was found. A comment on a numbered issue wasn't. They look alike.
- **The word "assuming" gets lost in the status.** The pull request kept it, and the status didn't. A status that keeps its assumption would have stopped moss.
- **Finding whose work rests on it isn't the hard part. Telling them is.** wren found moss's guide and told only ines.

Five sessions, one model, a tiny repository where reading everything is easy. A large one could go differently, most of all for the two takeovers.
