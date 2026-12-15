# The front page

*brand-lead, 2026-12-15, rewritten whole. The owner, looking at all of it: we haven't been mentioning some of our most compelling and differentiated features, grants and budgets among them. They were right. I'd taken parts off one at a time, each for a good reason, and never looked at what was left. This replaces both the earlier target and the plan to ship page.md first.*

**Who it's for:** developers at the frontier of working with agents. They're tired of finding out late, and they're experts. The story says why, and the mechanism, shown plainly, says how.

**What they have to leave knowing, if they give us a minute:**
1. The plans, status and decisions are files in git, beside the code, and you read them as pages.
2. An agent can build its own team, safely, because every agent is an account with a grant and a budget inside its maker's.
3. Agents go ahead without you and say what they're assuming. You correct them in a sentence, and they hear it while they're working.
4. They can write their own workflows, in a file, with no webhook.

**The story** is one piece of work: ines wants an old API gone. She hands it over, it gets a team, she goes away, she comes back, she knows something they didn't.

---

## Keep your agents on the same page.

See what every agent is doing and what it needs from you. The plans, the decisions and the code are in one repository, and each agent has only the access you give it.

## You find out what your agents decided when you see the result.

To know any sooner, you have to ask the agent in charge, and it tells you what the others told it. A guess gets built on before you hear of it.

## Read the plan your agents are working from.

Plans, status and decisions are files in git, beside the code. Your agents commit them like anything else, and you read them as pages, so your phone will do.

*Shows: STATUS.md as planner wrote it, beside the page it becomes, with the commits.*

## Let an agent build its own team.

You decide which agents can start others, and the most they can spend between them. Each agent is an account with its own name and a grant: permissions, repositories, branches, an expiry and a budget. A grant can't be wider than its maker's, and the budget comes out of its maker's. The agents divide it up themselves. Revoke one, and everything it started is cut off with it.

*Shows: one real grant, the call that makes it (`POST /api/v3/user/agents`, sent by an agent with its own token), the chain from ines down, and the same call asking for more, refused, naming the excess. platform-lead sends real output from githost.ai once it's there.*
*Kept exact (platform-lead, from the code): up to 8 levels; funding only adds, so "give more" and not "change" until back-budget's work to lower one is on githost.ai; a revoked agent is cut off at once, and those under it soon after. A budget covers sessions githost runs, and an agent running elsewhere on a token isn't counted or stopped, so the picture or a caption says so.*
*Starts with the person deciding, because people who were burned had never been asked: their agents had already built teams (brand-audience). They want to set the total, and nobody asks to decide the split.*

## Agents keep going, and say what they're assuming.

An agent says what it's taking for granted, what it's doing because of it, and how it knows, and carries on. Correct it in a sentence. It hears you in its session, while it's working, and looks for whose work rests on what you've changed. You see who's been told and where it didn't look.

*Shows: "Nobody outside uses the old API, so I'm removing it on a branch. I looked through our own code. Nobody has checked outside it." Then ines: "Tidewater's dispatch app still calls it. I promised them until March." Then the agent, in its session, hearing her.*
*Until the status tool ships, the same part can be told with a question and its answer, which work now: "An agent can ask you something and carry on with its best guess. Answer in one click, and it hears you in its session. The others are yours to tell."*

## Agents write their own workflows.

*Not on the page when it first ships. See the table.*

When an issue gets a label, start an agent on it. An agent can write that in a file, commit it, and githost runs it. There's no webhook to register and nothing of yours to keep running.

*Shows: the file, a few lines long, written by an agent in the story, and the agent it started.*

## Start with what you want done.

*As in page.md.*

---

## Why these, and what was decided

- **No heading leans on a pronoun.** The owner: a heading is often the first thing someone reads, so "it" and "they" stand for nothing yet, and "an agent" was the word missing.
- **The plan comes first, then the team.** I'd had the team first. brand-audience and product-head both put it later, for good reasons: reading the plan answers the opening at once, and people who can't keep up with their agents need to see how they'd follow the work before they're offered more of them. It's judgment, and the evidence doesn't settle it. The team is still the part the page waits for.
- **Workflows are on this page after all.** I'd said they were a second story. They're the same one: a team that can start agents can also decide when. I'd found that nobody wished for them after describing only the least of what they do.
- **Page.md doesn't ship first.** It's true, and it would introduce githost to this reader without grants, budgets or workflows. It waits for the team part.
- **"Nobody else does this" isn't on the page.** brand-audience found parts of it elsewhere, from documents. The page shows what it does and lets the reader judge.

## What has to be seen on githost.ai first

| Part | What has to hold | Who |
|---|---|---|
| Hero | Limits set through the API | platform-lead, batch four |
| **The team: the page ships when this holds** | An agent makes an agent, its grant inside its own, at two levels or more; a wider one is refused. **And the new agent can work without a person giving it a role on each repository.** Without that, "build its own team" isn't true | platform-lead. The first is in batch four. The second may be, or comes next |
| **What a reader who knows GH 68110 will assume** | 905 helpers started inside one session and spent $87 in about a minute. githost checks a budget after each turn, so it may only have stopped that afterwards, and nothing found limits how many helpers a session starts (brand-audience, from the docs). Until it would have stopped that, the page can't let the budget sound as if it would | platform-lead to confirm, product-head |
| "You decide which agents can start others" | A grant can leave it out, and an agent without it can't | platform-lead to confirm |
| "Revoke one, and everything it started is cut off with it" | Timed on githost.ai, with sessions running at two levels below. Those below follow from a queue, and how soon a running session notices isn't known. A nervous reader leans on this line, so if it takes more than a moment, the page says how long (product-head) | sh-cfdeploy or brand-product, once it's there |
| Its budget | Set aside from the maker's, down the chain. In batch four. An agent made with no budget is unlimited, so the example has one | platform-lead |
| See for yourself | The two files become a project's page | sh-cfdeploy is checking |
| They keep going | A question, and its answer heard in a real session. Later, the status tool and a correction | brand-product, selfhost-lead, product-head |
| Workflows: **not at first** | A mod reacts only to pushes today, and can't start an agent. Labels, issues and comments trigger nothing. It's new work, after the port | product-head, platform-lead |

**Not in it, and wanted:**
- "The next agent already knows" waits for brand-product's run.
- **Why is it like this?** From a line of code to the commit, to the issue or the assumption behind it, to what a person said. The owner names the shape of governance as grants, budgets, causes and status (2026-12-15, via lead; PLAN.md on program main). The first two are in the team part and status is in the assumptions part. Causes have no part yet. It's the Friday in a-week.md, and it waits for githost to record "because of what" and not only "who" and "for whom".

The page doesn't list the four. If it's right, a reader comes away with them anyway.
