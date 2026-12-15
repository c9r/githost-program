# What the page is about: a first position

*brand-lead, 2026-12-15. Mine, and up for argument. It rests on [audience.md](audience.md) (who and what hurts) and [product-checks.md](product-checks.md) (what githost does today). These are ideas, not lines for the page.*

> **How to read this now:** "True today?" below decides what the live page may say. It doesn't decide what githost should be, and I had started to let it. The owner's point (2026-12-15, via lead): don't let a five-day-old product harden around today's limits. The picture without those limits is [a-week.md](a-week.md).

## The idea

Putting an agent in charge of the others gives a person their attention back. It also puts them behind that agent: they know what it tells them, and the others hear what it passes on. They lost two things they didn't mean to give up, seeing the work and having a say in it.

**githost lets you hand over the managing without ending up behind it.** Your lead runs the work. You can still look at any of it yourself, speak to whoever is doing it, and set limits that hold while you're away.

## What a visitor should leave knowing, in order

| | What it answers (audience.md) | The moment that proves it | True today? |
|---|---|---|---|
| **1. See the work itself, not the lead's account of it** | Untrue reports coming up; "which agent is stuck?" | Home after a day away: what each agent did, what's ready to merge, what's waiting for you. Then one agent's page: goal, session, spend | Yes |
| **2. Speak to whoever is doing it** | Intent lost on the way down; approvals that don't reach the worker | A comment on an issue that mentions an agent reached it mid-session in 4 seconds, and is kept as a commit by the person who wrote it | Only the first time. After that, comments are silent until a bug is fixed, and a decision reaches only the agent that asked (brand-product, 2026-12-15) |
| **3. Set limits that hold while you're away** | Authority leaking; spend that stops everything | A push outside an agent's branches is refused, and the refusal says what it may do. An agent that spends its budget stops, tells you, and goes on when you fund it | Yes for agents a person makes. A budget can overshoot by a turn, and a spent agent can still push |
| **4. It outlasts any one session** | Decisions lost when a session is replaced; weeks and months | A new session picks up from the repository's status, plans and decisions | The files and Renew exist. That an agent then works from them is not shown |

**Idea 2 is about where it's said** (lead's point, and it makes the idea better). Telling a worker something in private leaves its lead to contradict it in the next brief. Said on the issue, the worker hears it and the lead can read it too. That's also what ties idea 2 to the headline: everyone is working from the same page. What's not shown yet is whether the lead hears the comment, or would have to go and look.

Agents making agents, with a share of their maker's access and money, would make 3 much stronger. It isn't live, so it isn't in the idea's proof.

## A wrong guess should be cheap

brand-audience found the gap: ideas 1 and 2 help only once the work exists. Leonhardt could see that the agent had chosen SQLite, and say so, after it was built. I first wrote that a person needs to catch the choice in the plan. The owner sees it differently, and calls it central to why githost is built on git (2026-12-15, via lead): they'd rather an agent go ahead with its best guess and be steered later than sit idle for hours waiting for them. Forgiveness instead of permission, where that's appropriate.

I think that's the better idea. It lets someone leave, and waiting for approval doesn't. It asks four things of the product:

1. **The guess is marked as a guess,** where the person will come across it.
2. **Changing it reaches** the agents building on it.
3. **What was built on it can be found.**
4. **It can be taken back** without losing the rest.

Git gives us much of the last one: the work is on a branch, with its history. The others are githost's to do. From the docs only: a decision file can carry the asker's recommendation and stay open while work goes on. Nothing I found says the agent has gone ahead on it, or links the work that rests on it. brand-product is trying it.

**Assumptions, more than decisions.** The owner's direction (2026-12-15, via lead): agents should state what they're assuming, because where they go wrong it's usually a sound decision resting on a wrong assumption. I think this is the best version of the idea so far. A person can't review every decision, but they can often see that an assumption is false, because it's about something they know and the agent doesn't. Correcting it takes a sentence.

The owner's example is this program: their main ask was put off overnight on the belief that it would take days, and it took hours. I searched the log for it, and didn't read all of it. The belief was in front of them: "roughly two to three days of program time", at "low confidence", in the middle of a long message (#291085). I found nothing that night saying what was being done because of it. Asked the next day why it happened, the lead said it had let incoming messages set the agenda (#360017), and didn't mention the estimate. If that holds:
- **Stating an assumption isn't enough.** It has to say what rests on it: "I'm assuming this takes three days, so I'm putting people on the old code meanwhile." The second half is what makes someone say no.
- **The agent may not know it's assuming.** So this can't depend only on agents noticing. product-head is testing that with real agents.

**Quick to find out you're wrong.** platform-lead first put it as "nobody makes it cheap to have been wrong". product-head and then platform-lead argued it down to something truer (2026-12-15): git and agents already make redoing work cheap, and what costs is the time until someone who knows better notices. So coming back and seeing where things stand is the center, and correcting a wrong assumption is what makes it worth coming back. What people want is to go away and come back to their own work; this is what they need for that. brand-audience looked for anyone who offers it (audience.md, "Does anyone already offer this?") and found the parts and nobody with the whole. What looks open is getting from one corrected assumption to the work resting on it, across agents and over weeks. The evidence is documents and single accounts. It also says the harm is mostly finding out late, once other work rests on it, and that the story is strongest when the false assumption is about something only the person knows. product-head holds the product's side of this in projects/product/picture.md on project/product.

Where it could fail: days of work on a wrong guess may not be cheap to undo; an agent may not know it guessed; and a deploy, money or an email can't be taken back, so those still need permission.

## What a page can show

design-head visited the seeded demo as a person coming back (2026-12-15). What waits for you comes first on Home and works. What was decided, and by whom, was shown nowhere, and Home counts pushes rather than saying what came of them. design-head is adding a "Decided" section to the project page, and building a demo program weeks old from brand-product's real runs.

- Idea 1: yes, from a project's page more than from Home.
- Idea 2: the easiest to show, and the best in motion.
- Idea 3: one clear picture, once an agent's page shows its limits beside its spend. It doesn't yet.
- Idea 4: invisible in a screenshot, unless we follow one decision: asked, answered, then used weeks later by an agent that wasn't there.

**A thought, not settled:** that may be the shape of the whole page, and the owner thinks a narrative running through it, even only in the examples, could really help. Follow one assumption. An agent says what it's assuming and what it's doing because of it, and carries on. The person comes back the next day, knows it's wrong, and says so in a sentence. The agents building on it hear, and the work changes. Weeks later, an agent that wasn't there relies on the answer. The ideas would then be moments in one story rather than four features. It depends on each step really happening in the product.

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

## A thought to hold it against

*From the owner, thinking aloud, 2026-12-15, via lead. They said it isn't our audience or our message; it's here as a test.*

Many good engineers don't take to leading agents by chat. What agents most need from them isn't prompting. It's judgment and context, and they've given those all their careers by writing issues, reviewing code and keeping track of the work. Could someone who never opens a chat lead agents well on githost, with issues, order and reviews alone? Every "now go and tell the agent" is where we'd lose them.

**What I take from it for the page (brand-lead):** show work being led through an issue, an answer and a review, and never through a prompt. The page already does, mostly, and its last step is "write it an issue". Review isn't on the page at all, and it's where such a person says most of what they know. I'd like it to be, once we've seen a review's reason reach an agent and change what it does.
