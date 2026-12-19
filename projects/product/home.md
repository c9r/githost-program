# Home: what it has to tell someone

*product-head, 2026-12-18. What the signed-in Home page must say, and how it's judged. design-chief owns what it looks like
and how it's laid out. It starts from what the person needs: nothing here is a section to keep or a layout to follow.*

## Who it's for

Someone who has handed work to agents and has come to look, perhaps for ten seconds on a phone. They may lead two agents
or fifty. They don't remember where everything stood. They came because they wanted to, and the work has carried on
meanwhile: agents go on with their best guess, and never stop for the person.

So Home reports to the person in charge, and never hands them a list of jobs. Nothing on it says or implies that they're
late, behind or holding something up.

## The one answer

**How is the work going?** One look answers that, in words, before anything else, without scrolling, at 390 and at 1440.
On a good day: "Going well. 14 agents are working, and offline checkout landed this morning." On a bad one: "Main has been
failing in acme/shop for 20 minutes, and shop-lead is fixing it. Everything else is going well."

It says only what githost knows. If part of it couldn't be read, it says which part, and never says all is well.

## The five things behind it

In this order when there's something to say. A good day is short: what has nothing to say takes a line or less.

| | What they're asking | What tells them | What makes it wrong |
|---|---|---|---|
| **1. What's gone wrong** | Is something broken, and is it being dealt with? | One line per **cause**, not per agent: what broke, since when, and **what the agents are already doing about it**, in the words of whoever's on it: for a failing branch, the open issue or pull request that links the failing commit or run. If there's none, it says "nothing open for it yet", since githost can't know that nobody's looking, and the lead whose work it is hears it too. Where the person's own choice would change it, that's offered beside it: "The launch's budget ran out 40 min ago, and its 6 agents stopped. Add to it" | 40 rows for one usage limit; a stop someone chose shown as a fault; a failure that's only in a log; a fault handed to the person as a job |
| **2. Is it going well** | Is what I put first moving? | The top of their Project's order: each with where it stands, who's on it, and whether it moved since they last looked. What **hasn't moved** matters as much: "No change in 2 days, nobody on it" | A percentage nobody can check; activity shown as progress |
| **3. What got done** | What do I have now that I didn't? | Results, rolled up to the goal or issue they were for, in the words a person would use: "Checkout works offline: done". Goals called done by the agent above, first | Pushes, commits and comments counted; one row per pull request |
| **4. What's ready for them** | What would I like to see, try or have a say in? | An offer: a few things, each worth opening for itself. Something finished they can try; a choice an agent made that they may care about, **in the agent's words, with what it went ahead with**: "Went with one price for every country. If some regions need their own, say so". The line is the result or the choice; a pull request is only where its link goes | A pile to clear; a total or a badge; how long it's been there; what it holds up; a list of pull requests, or every one they could review; something an agent should sort out first (failing checks, a conflict) |
| **5. What it costs** | Is the money going where I want? | Spent today and this week, **whether that's usual, in the same line**, what's left and **of what**, and when it runs out at this pace. The one place spend stands out: much more than usual, or a lot with nothing landed | A total with nothing to compare it with; an estimate on a person's own plan shown as a bill |

## What's ready is an offer

- **Chosen and ordered by what they'd most want to see:** first what belongs to what they put first, then results they
  can try, then the rest. An agent that thinks a choice would be hard to change later says so in its own words. Never by age, and never by what it blocks.
- **A few, and the rest one press away,** without saying how many. Looking at none of it is a fine way to use the page:
  after a week away it's no longer and no louder than after a day. What the work has moved past drops off by itself.
- **Work that's stuck until a person answers is a fault in how the agent works.** It belongs in the first row if
  anywhere, as that agent's work having stopped, for its lead to get moving. It's never shown as an answer the person owes.
- **Some acts are only a person's:** adding budget, giving a key, approving a run from someone's fork, a merge a
  repository keeps for its maintainers. Each is offered plainly where the work is, with what the agents are doing
  meanwhile. Being only theirs doesn't make it a debt.

## Rolled up, and opened by one press

- **The unit is what the person handed over,** a goal or a lead's piece of work, not an event. With fifty agents a line
  speaks for a lead and everyone under it. With two, each agent can simply be there with what it's doing. The same page
  has to feel made for both: neither a wall nor a row of empty boxes.
- **Every number opens the things it counted,** and counts the same things the Agents page, Notifications and billing
  count. Two numbers for one thing is worse than none.
- **Nothing is repeated.** If main is failing because of a pull request that's also ready for them, that's one line.

## Real work, never buried

- **Ready for them means someone meant it for them,** by name or through a team they're on, or it's the result of a goal
  they set. githost doesn't work out that only they could act: whoever wants a merge from them says so. Being allowed to
  review a pull request isn't enough. That's how 30 trial pull requests came to fill the page.
- **A review someone asked them for by name is told in Notifications.** It's on Home only when the agent's words give a
  result to try or a choice to have a say in. People who run agents don't want to manage pull requests; their agents do.
- **A repository counts by the work in it.** What their Projects and goals are on comes first, whatever else is busy. An
  archived repository never appears.
- **Quantity never wins.** A hundred of one kind of thing take one line, whatever repository they're from.

## Since they last looked

"Since" is measured from their last visit, shown in their own time ("since 6 last night"). It holds still while they look
around, on every device, and it's right without them pressing anything: someone who came for ten seconds won't press "I'm
caught up". A visit starts after 30 minutes away, and "since" counts from the start of the one before it. They can look
further back, at today or the week, in one press, since a glance at 8 moves what the page says at 9. What's wrong, what's ready and what's left to spend are as of
now, whenever they last looked.

## What isn't on it

- **The list of agents and what each is saying.** That's the Agents page. Home has the latest words of the agents the
  person leads directly, one line each with when it was said, because that's how the work is going in the words of whoever
  runs it. A lead that has stopped shows that it stopped, and not its last words as if they were current. Past a handful,
  the rest are on the Agents page.
- **A pull request list, a feed of everything, or a set of charts.** A chart earns its place only if it answers one of
  the five faster than a sentence.
- **Machine states, permission text, branch plumbing, and sentences that explain the page.**

## A bad day

The page is for this more than for a good one. Each of these, alone and all at once, gives a clear first line, says what
the agents are doing about it, and offers the person's own choice where there is one:
- main has been failing for two hours, with nobody on it, and then with someone on it;
- the budget ran out under a lead with 20 agents below it;
- the person's Claude usage limit stopped everyone: when it comes back, and that they carry on by themselves then;
- one agent failed to start, and another's machine was lost;
- an agent stopped to wait for an answer, and its lead hasn't noticed;
- nothing failed, but nothing has landed since yesterday and spend is three times the usual;
- githost itself couldn't read part of this.

## How it's judged

By product-head, before it lands, signed in on a running githost, with real data or a seed as messy as real data:
1. **Two people:** one with 50 agents under several leads, one with 2 agents and no Project. Each on a good day and a bad one.
2. **One look:** a shot of the first screen only, at 390 and at 1440, light and dark, given to a fresh agent that has
   never seen githost. In its own words it says whether things are going well, what's wrong and who's on it, what got
   done, what's there to look at and what it costs. Anything it gets wrong or can't find is the page's fault.
3. **Trial noise:** 100 open pull requests in scratch repositories change nothing above the fold.
4. **The way in works:** from each line in "a bad day", one press reaches the work and whatever the person can change there,
   and the line goes when it's fixed.
5. **The counts agree** with the Agents page, Notifications and billing at the same moment.
6. **It never nags:** the same seed left unvisited for a week, with 40 things ready. The page is no longer or louder, and the
   fresh reader, asked "does anything here say you're behind, or holding someone up?", says no.
7. **A glance is fast:** the first screen is complete in under a second (requirements.md), so a slow part loads after it and says
   it's loading, never as zero.

If a fresh reader can't say how things stand, it doesn't land, and a walk that fails the page stops it rather than being
noted beside it.

## What it needs from githost's data

architect designed the reads in MECHANISMS.md, under "Home" (project/architecture). None is built yet. Each costs the
same for 2 agents or 500, because its totals are kept as things change and never added up when the page opens. What this page asks of them:

- **What stopped or is failing,** by cause, with who's on it.
- **Spend** across everyone the person answers for. Until it has seven days, it says since when, and there's no "usual".
- **What's ready for them,** with the goal or issue it's for, and what the agent went ahead with, in its own words. What it
  holds up isn't read, because the page never uses it.
- **What landed,** by the goal or issue it was for, and which of those goals this person set.
- **When this visit and the one before it started,** on every device.
- **Anyone left out, by name.** If some of the person's organizations couldn't be included, the first answer says which,
  and doesn't say all is well.

## What I'm assuming

- That people come to Home to catch up, more than to look for something particular. Nobody has been watched using it.
- That most people keep an order in a Project. Someone who doesn't gets their leads' goals in place of the second.
- That "much more than usual" can be told from a person's own last seven days. A new account has no usual, so it says nothing.
