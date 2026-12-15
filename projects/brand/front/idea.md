# What the page is about: a first position

*brand-lead, 2026-12-15. Mine, and up for argument. It rests on [audience.md](audience.md) (who and what hurts) and [product-checks.md](product-checks.md) (what githost does today). These are ideas, not lines for the page.*

## The idea

Putting an agent in charge of the others gives a person their attention back. It also puts them behind that agent: they know what it tells them, and the others hear what it passes on. They lost two things they didn't mean to give up, seeing the work and having a say in it.

**githost lets you hand over the managing without ending up behind it.** Your lead runs the work. You can still look at any of it yourself, speak to whoever is doing it, and set limits that hold while you're away.

## What a visitor should leave knowing, in order

| | What it answers (audience.md) | The moment that proves it | True today? |
|---|---|---|---|
| **1. See the work itself, not the lead's account of it** | Untrue reports coming up; "which agent is stuck?" | Home after a day away: what each agent did, what's ready to merge, what's waiting for you. Then one agent's page: goal, session, spend | Yes |
| **2. Speak to whoever is doing it** | Intent lost on the way down; approvals that don't reach the worker | A comment on an issue that mentions an agent reached it mid-session in 4 seconds, and is kept as a commit by the person who wrote it | Yes, with a mention. Without one, not settled |
| **3. Set limits that hold while you're away** | Authority leaking; spend that stops everything | A push outside an agent's branches is refused, and the refusal says what it may do. An agent that spends its budget stops, tells you, and goes on when you fund it | Yes for agents a person makes. A budget can overshoot by a turn, and a spent agent can still push |
| **4. It outlasts any one session** | Decisions lost when a session is replaced; weeks and months | A new session picks up from the repository's status, plans and decisions | The files and Renew exist. That an agent then works from them is not shown |

**Idea 2 is about where it's said** (lead's point, and it makes the idea better). Telling a worker something in private leaves its lead to contradict it in the next brief. Said on the issue, the worker hears it and the lead can read it too. That's also what ties idea 2 to the headline: everyone is working from the same page. What's not shown yet is whether the lead hears the comment, or would have to go and look.

Agents making agents, with a share of their maker's access and money, would make 3 much stronger. It isn't live, so it isn't in the idea's proof.

## What's missing: the plan, before it's built

brand-audience's point, and I think it's the most important gap. Ideas 1 and 2 help only once the work exists: Leonhardt could see that the agent had chosen SQLite, and say so, after it was built. People whose setups work see the plan first. So the idea needs a moment before the work, where a person reads what an agent means to do and changes it while that's cheap, without having to approve everything.

On githost a plan is a file, so it can come as a pull request, and `main` can be closed to the agent until someone merges it. That's reasoning from the parts. Nobody has tried it as a person would, so brand-product is trying it. If it's good, it probably belongs ahead of idea 1. If it's awkward, it's a finding for the product and stays off the page.

## What a page can show

design-head visited the seeded demo as a person coming back (2026-12-15). What waits for you comes first on Home and works. What was decided, and by whom, was shown nowhere, and Home counts pushes rather than saying what came of them. design-head is adding a "Decided" section to the project page, and building a demo program weeks old from brand-product's real runs.

- Idea 1: yes, from a project's page more than from Home.
- Idea 2: the easiest to show, and the best in motion.
- Idea 3: one clear picture, once an agent's page shows its limits beside its spend. It doesn't yet.
- Idea 4: invisible in a screenshot, unless we follow one decision: asked, answered, then used weeks later by an agent that wasn't there.

**A thought, not settled:** that may be the shape of the whole page. Follow one choice, such as which database, from the plan where the person catches it, through the work, to the agent that relies on it weeks later. The ideas would then be moments in one story rather than four features. It depends on each step really happening in the product.

## What we can't promise

- **That every decision is findable.** An agent that quietly picks a default leaves nothing but the result. githost shows what was asked, answered, committed and reviewed.
- **That an agent will follow what's written down.** A limit can stop it. A document can't.

## What could sink it

People happy with their own setup (GitHub issues, worktrees, a lead agent) wouldn't gain much today; brand-audience looked, under "The hardest reader" in audience.md. So the page is for people whose same setup is failing them. If they wouldn't move either, this is the wrong idea, or the product has work to do.

Idea 2 also rests on an agent treating a person's comment as that person's word. Our tests used a stand-in for Claude Code, and in GH 111226 an approval passed on by a coordinator was ignored. selfhost-lead is arranging a test with the real thing. Until then the page can say a comment reaches the agent, and not that it carries approval.

Idea 3 may be hard to copy without being what draws people in, so it supports the page and doesn't lead it.

## On "Keep your agents on the same page."

The owner read the hero and the line under it and called them excellent (2026-12-15, via lead), so the page is built from them. lead, brand-audience and I had all thought the headline too much about agents agreeing with each other, and I had written here that it was only for the repair. Taken with the line under it, it isn't: "what it needs from you" brings the person in. That line already promises ideas 1 and 3. The rest of the page has to show them, and add 2 and 4.

"Each agent has only the access you give it" holds in Settings. Through the API, a branch limit is ignored without a word (product-checks.md), so someone limiting an agent that way would be misled. platform-lead is fixing it first. If that slips, the sentence changes.
