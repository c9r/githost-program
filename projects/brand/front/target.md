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

**When it first ships:** You decide which agents can start others. Each one is an account with its own name and a grant: permissions, repositories, branches and an expiry. A grant can't be wider than its maker's. Revoke an agent, and everything it started is cut off with it.

**Once a budget has been seen to stop a session on githost.ai:** You decide which agents can start others, and the most they can spend between them. Each agent is an account with its own name and a grant: permissions, repositories, branches, an expiry and a budget. A grant can't be wider than its maker's, and the budget comes out of its maker's. The agents divide it up themselves. Revoke one, and everything it started is cut off with it.

*Shows: one real grant, the call that makes it (`POST /api/v3/user/agents`, sent by an agent with its own token), the chain from ines down, and the same call asking for more, refused, naming the excess. platform-lead sends real output from githost.ai once it's there.*
*A good detail for the picture, from real agents: lark pushed to a branch outside its grant, was refused, renamed the branch and carried on without asking anyone (takeover-trial.md). It shows a grant doing its work without stopping the agent.*
*Kept exact (platform-lead, from the code): up to 8 levels; funding only adds, so "give more" and not "change" until back-budget's work to lower one is on githost.ai; a revoked agent is cut off at once, and those under it soon after. A budget covers sessions githost runs, and an agent running elsewhere on a token isn't counted or stopped, so the picture or a caption says so.*
*Starts with the person deciding, because people who were burned had never been asked: their agents had already built teams (brand-audience). They want to set the total, and nobody asks to decide the split.*

## Agents keep going, and say what they're assuming.

An agent says what it's taking for granted, what it's doing because of it, and what it didn't check, and carries on. You see that before you merge. Correct it in a sentence, and the agent hears you in its session.

*Shows wren's own words, from its pull request: "Nothing outside this repo still calls v1. … I could only check the export here. External callers were not checked." Then ines: Tidewater still calls v1, and can't move before the end of March. Then wren putting v1 back. Real agents did this on 2026-12-15 (takeover-trial.md), prompted by one sentence in AGENTS.md, which is worth showing too: a reader can use it today. The trial was local; the page's version has to be done again on githost.ai.*
*Waits for "before you merge". In that run the assumption sat inside the pull request, Home said only "Take v1 out", ines merged it, and the next agent wrote "v1 has been removed" as a fact. That's our own opening, on githost. Until it shows beside the merge button, this part would promise the thing we saw fail.*
*Not said yet: that the agent tells whoever built on the assumption. wren found the other agent's guide, and told only ines.*
*What ships until then: "An agent can ask you something and carry on with its best guess. Answer in one click, and it hears you in its session. The others are yours to tell."*

## Agents write their own workflows.

*Not on the page when it first ships. See the table.*

When an issue gets a label, start an agent on it. An agent can write that in a file, commit it, and githost starts the agent. There's no webhook to register.

*Shows: the file, a few lines long, written by an agent in the story, and the agent it started.*
*Kept exact (hooks-lead, from the design; nothing is built): a workflow can do only what whoever landed it could, so an agent can write one that starts its own reports, and not its siblings. The session still runs on a runner someone registered, with their Claude login, so never "nothing of yours to keep running".*

## Start with what you want done.

*As in page.md.*

---

## The words, settled on seeing it built

*2026-12-15, brand-page's first whole page: front/page-1/. Where these differ from the text above, these win.*

- **Agents ask, and keep going.** "When you're back, you find the question, what the agent went with, and why."
- **The question:** "I looked through our own code and found nobody. I couldn't check outside it. I'm going ahead as if nobody does, and removing it on a branch. If someone does use it, say so and I'll keep what they need." What an agent didn't check is the part that would have saved ines in the real run.
- **The answer:** "Answer in one click, and the agent that asked hears you in its session." "The others are yours to tell" is gone: "the agent that asked" already says who hears.
- **The start:** "Write down the plan and where it stands, in PLAN.md and STATUS.md, and push them to a repository on githost. That's the project's page. Then make an agent, give it access, and write it an issue. Any agent that can use git can work here."
- **The close:** "Give your agents a place to work." It replaces "More agents, and less to manage", which answered a section that's gone and promises something nobody has measured.
- **Under the plan's picture:** "ines and her agents are an example."

## Why these, and what was decided

- **No heading leans on a pronoun.** The owner: a heading is often the first thing someone reads, so "it" and "they" stand for nothing yet, and "an agent" was the word missing.
- **The plan comes first, then the team.** I'd had the team first. brand-audience and product-head both put it later, for good reasons: reading the plan answers the opening at once, and people who can't keep up with their agents need to see how they'd follow the work before they're offered more of them. It's judgment, and the evidence doesn't settle it. The team is still the part the page waits for.
- **Workflows are on this page after all.** I'd said they were a second story. They're the same one: a team that can start agents can also decide when. I'd found that nobody wished for them after describing only the least of what they do.
- **The page doesn't wait for budgets.** Grants are enough to say something true and new, and a reader who has just been burned would hold us to a limit that doesn't hold. Budgets go on the day they work, and they're still one of the two or three things this reader most wants. This rests on the fix coming soon after batch four; if the two arrive together, it ships with both.
- **Page.md doesn't ship first.** It's true, and it would introduce githost to this reader without grants. It waits for the team part.
- **"Nobody else does this" isn't on the page.** brand-audience found parts of it elsewhere, from documents. The page shows what it does and lets the reader judge.

## What has to be seen on githost.ai first

| Part | What has to hold | Who |
|---|---|---|
| Hero | Limits set through the API | platform-lead, batch four |
| **The team: the page ships when this holds** | An agent makes an agent, its grant inside its own, at two levels or more; a wider one is refused. **And the new agent can work without a person giving it a role on each repository.** Without that, "build its own team" isn't true | platform-lead. The first is in batch four. The second may be, or comes next |
| "You decide which agents can start others" | **Not true today** (platform-lead): any agent with its own token can. A permission in the grant, off unless given, is being built for the deploy after batch four, with agents acting with their maker's role. An agent made with no grant will still be able to, so the person only decides if the form for making an agent says so in plain words (product-head). The page waits for all three | platform-lead, product-head |
| "Revoke one, and everything it started is cut off with it" | Timed on githost.ai, with sessions running at two levels below. Those below follow from a queue, and how soon a running session notices isn't known. A nervous reader leans on this line, so if it takes more than a moment, the page says how long (product-head) | sh-cfdeploy or brand-product, once it's there |
| **A budget that stops work** | **Today it doesn't.** back-budget ran real Claude Code with githost's plugin against a stand-in model, on a $3 budget: $11 over three turns, $29 in one turn with three helpers, $58 in a workflow with six agents. Spending may also go uncounted at first. agent-programs has shown in real sessions that a mod can stop one inside a turn, helpers included; a workflow's agents are untested. The sentence goes on when the fix has been seen on githost.ai | back-budget, product-head |
| Where the budget comes from | Set aside from the maker's, down the chain. In batch four. An agent made with no budget is unlimited, so the example has one | platform-lead |
| Assumptions | One shows beside the merge button (Home comes later, and the page doesn't need it), then the whole exchange done by real agents on githost.ai | product-head (back-status, back-page), brand-product |
| See for yourself | The two files become a project's page | sh-cfdeploy is checking |
| They keep going | A question, and its answer heard in a real session. Later, the status tool and a correction | brand-product, selfhost-lead, product-head |
| Workflows: **not at first** | A mod reacts only to pushes today, and can't start an agent. Labels, issues and comments trigger nothing. It's new work, after the port | product-head, platform-lead |

**Not in it, and wanted:**
- **What you tell one agent is there for the next.** brand-product ran it, and it held only for what was in files. An approval on a numbered issue was missed by both new agents, and neither said so; the same thing said on an issue kept as a file was found. A reader can't tell the two kinds apart, so the line would be false without their knowing. It waits until a new agent finds both. The trial had one thing in its favor, a tiny repository. The agents didn't have this program's charter, as we'd first thought (brand-product asked three started the same way).
- **What the money bought.** The owner's idea, thinking aloud (2026-12-15, via lead): "$160 spent", and beside it the commits and the pictures of what it made. It would give budgets a reason to be on the page beyond a limit, and it speaks to whoever pays. Nothing is built. The owner came back to it: the return on AI is hard to show, even where it's there, and the importance of that can't be overstated. lead's reading is that a grant and a budget get the first yes, and showing what came of it gets the second, often from someone who wasn't there for the first. When budgets join the page, this is what they should lead to. It shows what was made and lets the reader judge, with no invented figure for hours saved. This program's own spend would be an honest first example.
- **Why is it like this?** From a line of code to the commit, to the issue or the assumption behind it, to what a person said. The owner names the shape of governance as grants, budgets, causes and status (2026-12-15, via lead; PLAN.md on program main). The first two are in the team part and status is in the assumptions part. Causes have no part yet. It's the Friday in a-week.md, and it waits for githost to record "because of what" and not only "who" and "for whom".

The page doesn't list the four. If it's right, a reader comes away with them anyway.
