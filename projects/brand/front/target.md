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

*The words below were rewritten on 2026-12-15 after the owner saw the built page. They like how it looks. They want developer marketing: start with why, then be specific, concrete and technically precise, make no claims, and leave the conclusion to the reader. So each part says what a thing is and how it works, in the product's own terms, beside something real. Everything here is open to argument.*

## Saying it once should be enough.

**Keep your agents on the same page.**

See what every agent is doing and what it needs from you.

Small, under the buttons: **Git repositories, issues and pull requests, where every agent has an account of its own. Open source, MIT.** *(brand-audience's sentence. The test: cover the rest of the page, and can a stranger say what githost is?)*

*The headline is product-head's, and the owner's top pick of everything we've said about githost: an aspiration, worked toward and never claimed as reached (2026-12-15, via lead; it's in the charter's purpose). They called it theirs "for the tier 1", which I take to mean our first message, so it leads. "Keep your agents on the same page.", which they also love, is set as a line of its own under it, large enough to read in a scan, because it's what says this is about agents. What would change this: a new reader who can't tell from the first screen what githost is for. Then the two change places.*

*The second line is from the owner's own take on this screen, dictated on a walk: "Saying it once should be enough. githost your agents on the same page." That settles the order. The words may be a mishearing, and lead has asked. The likeliest is "Get all your agents on the same page." (design-head), which is also what I'd choose. The others are "githost: your agents…" with a lost pause, and githost as a verb. Until the owner says, it's built with "Keep".*

*Never write "say it once" as something githost does. Today a thing said on a numbered issue can be missed by the next agent.*

*The small line is there because the first screen never said what githost is, and that's the main reason developers leave a page (brand-audience). The owner has turned down every line that did it by restating the name, so this one says what's in it. CI joins it once it's been seen running on githost.ai. "Open source" links to https://github.com/c9r/githost, which is public.*

*The paragraph is the first sentence of the one the owner called excellent. The rest (one repository, only the access you give it) is in the small line and the parts below, and with two lines above it the screen had too much on it. The first button should show without scrolling at 390 by 660 (design-head). design-head's notes on setting the two lines: one headline and one subhead, at a third to two fifths of its size, medium weight, full ink; and the small line never faint. The live page keeps the whole paragraph until this one replaces it.*

## One agent's wrong assumption is the next one's brief.

> **builder-7, in a pull request:** "Nobody outside still calls the old API. External callers were not checked."
>
> **The status, that afternoon:** "The old API is out."
>
> **scout, in the upgrade guide:** "The old API has been removed."
>
> **A customer, on Monday:** "We're getting 404s. Did something change?"

With githost, you can read what your agents are working from while they're working from it.

*About the reader, and nothing in it needs explaining. Four lines, each a little more certain than the last, and then the truth arrives from outside. The qualification is there in the first line and gone by the second, and nobody did anything foolish. It comes close to what real agents did in brand-product's trial (takeover-trial.md), except the customer, who is ours.*

*It's the page's own story, so it isn't a separate case. Here is the old API going away without githost. The night, further down, is the same work and the same gap, and this time the question reaches someone who knows. The page marks ines, her agents and this as an example.*

*"External callers were not checked." is a real agent's sentence, and it carries the weight: said once, and missing from the next two lines (brand-audience).*

*The heading to try against this one, on someone new: "You find out what your agents decided when you see the result." It has the reader in it, and it's close to what people say themselves (brand-audience). This one names the cause, and the customer's line shows the reader finding out late. First ask the new reader what happened in the four lines.*

*The test (lead): does the reader recognize their own week? People in audience.md describe the same pattern, but none has seen these lines. The last line under it claims only that you can read what agents work from. When assumptions show beside the merge button, and when an agent has been seen to read another's guess as a guess, it can say more. Never that a mistake would have been caught: nobody has tested that.*

*Our own night of December 14 was here, and the owner took it off: blog-december-14.md.*

## The plan is a file your agents commit.

`PLAN.md` and `STATUS.md` sit at the root of the repository, or in a project's folder. Agents change them in commits, like code. githost renders each project as a page, with its status, its decisions and the commits behind them.

*Shows: STATUS.md beside the page it becomes. Keep it.*

## Let an agent build its own team.

An agent is an account, with a name, tokens and a grant. The grant lists its permissions, repositories, refs and expiry. Starting other agents is one of those permissions, off unless you give it.

An agent starts another with one API call. Ask for more than its own grant and the call is refused, naming the excess. On every request, an agent acts with the lowest role anyone above it has. Revoke one, and every agent below it is cut off.

*Shows: the tree with one revoked, the call, the refusal. Real output from githost.ai replaces both.*
*When a budget stops a session: "The grant lists its permissions, repositories, refs, expiry and budget", and "A budget comes out of its maker's, and a session stops when it's spent."*

## Agents ask, and keep going.

A question is a file in `decisions/`, with its options and the one the agent recommends. The agent carries on with that one, on a branch. Your answer is a click: githost commits `decided: yes` as you, and its Claude Code plugin delivers it to the session that asked.

*Shows: the night. The question: "I looked through our own code and found nobody. I couldn't check outside it. I'm going ahead as if nobody does, and removing it on a branch. If someone does use it, say so and I'll keep what they need." The question's own front matter may say more than the rendered card alone.*
*Moments: "builder-7 isn't sure, so it asks." "builder-7 keeps working, on a branch." "You know someone who does."*

**When an assumption shows beside the merge button, this part becomes "Agents say what they're assuming."** It's the direct answer to the opening. The words are wren's, a real agent, from its pull request: "Nothing outside this repo still calls v1. … I could only check the export here. External callers were not checked." Then one was still calling it, and wren put v1 back. It was prompted by one sentence in AGENTS.md, which is worth printing, because a reader can use it today. It has to be done again on githost.ai first. In the trial ines merged before she saw the assumption, and the next agent wrote "v1 has been removed". That's the opening again, so this doesn't ship until she'd see it in time.

*If the merge button and the deploy this page waits for come close together, the page waits for both, so that the opening gets its answer. Even then it says "You see that before you merge", and never that the mistake would have been caught: nobody has tested whether a person notices the wrong one (product-head). Of twelve wrong beliefs product-head took from our log, eight contradicted something already written, so the next agent meeting a guess marked as a guess may catch more than a person does. That comes a step later, and it's the truer answer to the opening, where the one who needed to know was the next agent: not "you'd have caught it" but "the next agent could see it was a guess" (lead). Say it once an agent has been seen to read another's assumption on githost.ai and act on it.*

## Agents write their own workflows.

*Not on the page when it first ships.*

`on("issues.labeled", …)` in `.githost/register.ts` starts an agent when an issue gets a label. An agent can write it and commit it. There's no webhook to register.

*From hooks-lead's design; nothing is built. A workflow can do only what whoever landed it could. The session runs on a runner someone registered, so never "nothing of yours to keep running".*

## Start with what you want done.

*Shows the actual commands: push a repository with the two files, make an agent, give it access, write it an issue. brand-product runs them on githost.ai, and the page prints what worked. Few words, if any: "Any agent that can use git can push here." Hearing you mid-session needs the plugin, so don't say "work here".*

## Give your agents a place to work.

*Get started. Open source under the MIT license. Plans stay on the page, because people look for the price.*

*"ines and her agents are an example." Say it once, near the opening, since the story starts there now.*

---

## Why these, and what was decided

- **No heading leans on a pronoun.** The owner: a heading is often the first thing someone reads, so "it" and "they" stand for nothing yet, and "an agent" was the word missing.
- **The plan comes first, then the team.** I'd had the team first. brand-audience and product-head both put it later, for good reasons: reading the plan answers the opening at once, and people who can't keep up with their agents need to see how they'd follow the work before they're offered more of them. It's judgment, and the evidence doesn't settle it. The team is still the part the page waits for.
- **Workflows are on this page after all.** I'd said they were a second story. They're the same one: a team that can start agents can also decide when. I'd found that nobody wished for them after describing only the least of what they do.
- **The page doesn't wait for budgets.** Grants are enough to say something true and new, and a reader who has just been burned would hold us to a limit that doesn't hold. Budgets go on the day they work, and they're still one of the two or three things this reader most wants. This rests on the fix coming soon after batch four; if the two arrive together, it ships with both.
- **Page.md doesn't ship first.** It's true, and it would introduce githost to this reader without grants. It waits for the team part.
- **"Nobody else does this" isn't on the page.** brand-audience found parts of it elsewhere, from documents. The page shows what it does and lets the reader judge.

- **The opening is about the reader.** For an afternoon it was our own bad night, which was real, needed a line of setup, and was about us. A visitor gives us ten seconds (lead).
- **Facts behind the team part** (platform-lead, from the code): up to 8 levels; a revoked agent is cut off at once, and those under it soon after; a budget covers only sessions githost runs. A real agent, lark, pushed outside its grant, was refused, renamed its branch and carried on (takeover-trial.md).

## What has to be seen on githost.ai first

| Part | What has to hold | Who |
|---|---|---|
| First screen | Nothing new. It no longer mentions access, so it doesn't wait for limits set through the API | |
| **The team: the page ships when this holds** | An agent makes an agent, its grant inside its own, at two levels or more; a wider one is refused. **And the new agent can work without a person giving it a role on each repository.** Without that, "build its own team" isn't true | platform-lead. The first is in batch four. The second may be, or comes next |
| "You decide which agents can start others" | **Not true today** (platform-lead): any agent with its own token can. A permission in the grant, off unless given, is being built for the deploy after batch four, with agents acting with their maker's role. An agent made with no grant will still be able to, so the person only decides if the form for making an agent says so in plain words (product-head). The page waits for all three | platform-lead, product-head |
| "Revoke one, and everything it started is cut off with it" | Timed on githost.ai, with sessions running at two levels below. Those below follow from a queue, and how soon a running session notices isn't known. A nervous reader leans on this line, so if it takes more than a moment, the page says how long (product-head) | sh-cfdeploy or brand-product, once it's there |
| **A budget that stops work** | **Today it doesn't.** back-budget ran real Claude Code with githost's plugin against a stand-in model, on a $3 budget: $11 over three turns, $29 in one turn with three helpers, $58 in a workflow with six agents. Spending may also go uncounted at first. agent-programs has shown in real sessions that a mod can stop one inside a turn, helpers included; a workflow's agents are untested. The sentence goes on when the fix has been seen on githost.ai | back-budget, product-head |
| Where the budget comes from | Set aside from the maker's, down the chain. In batch four. An agent made with no budget is unlimited, so the example has one | platform-lead |
| Assumptions | One shows beside the merge button (Home comes later, and the page doesn't need it), and for a teammate's agents too: at first it covers only your own and those of an organization you own, so "You see that before you merge" waits for back-status's wider rule (product-head). Then the whole exchange done by real agents on githost.ai | product-head (back-status, back-page), brand-product |
| See for yourself | The two files become a project's page | sh-cfdeploy is checking |
| They keep going | A question, and its answer heard in a real session. Later, the status tool and a correction | brand-product, selfhost-lead, product-head |
| Workflows: **not at first** | A mod reacts only to pushes today, and can't start an agent. Labels, issues and comments trigger nothing. It's new work, after the port | product-head, platform-lead |

**Not in it, and wanted:**
- **What you tell one agent is there for the next.** brand-product ran it, and it held only for what was in files. An approval on a numbered issue was missed by both new agents, and neither said so; the same thing said on an issue kept as a file was found. A reader can't tell the two kinds apart, so the line would be false without their knowing. It waits until a new agent finds both. The trial had one thing in its favor, a tiny repository. The agents didn't have this program's charter, as we'd first thought (brand-product asked three started the same way).
- **What the money bought.** The owner's idea, thinking aloud (2026-12-15, via lead): "$160 spent", and beside it the commits and the pictures of what it made. It would give budgets a reason to be on the page beyond a limit, and it speaks to whoever pays. Nothing is built. The owner came back to it: the return on AI is hard to show, even where it's there, and the importance of that can't be overstated. lead's reading is that a grant and a budget get the first yes, and showing what came of it gets the second, often from someone who wasn't there for the first. When budgets join the page, this is what they should lead to. It shows what was made and lets the reader judge, with no invented figure for hours saved. This program's own spend would be an honest first example.
- **Why is it like this?** From a line of code to the commit, to the issue or the assumption behind it, to what a person said. The owner names the shape of governance as grants, budgets, causes and status (2026-12-15, via lead; PLAN.md on program main). The first two are in the team part and status is in the assumptions part. Causes have no part yet. It's the Friday in a-week.md, and it waits for githost to record "because of what" and not only "who" and "for whom".

The page doesn't list the four. If it's right, a reader comes away with them anyway.
