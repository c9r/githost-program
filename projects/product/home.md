# Home: what it has to tell someone

*product-head, 2026-12-17. What the signed-in Home page must say, and how it's judged. design-chief owns what it looks like
and how it's laid out. It starts from what the person needs: nothing here is a section to keep or a layout to follow.*

## Who it's for

Someone who has handed work to agents and has come back, perhaps for ten seconds on a phone. They may lead two agents or
fifty. They don't remember where everything stood. They want to know whether they can put the phone away, and if not,
what to do first.

## The one answer

**Can I leave it, or is there something to do?** One look answers that, in words, before anything else, without
scrolling, at 390 and at 1440. On a good day: "Nothing's wrong. 14 agents are working, and 9 things landed since last
night." On a bad one: "Main is failing in acme/shop, and 6 agents stopped when the budget ran out."

It says only what githost knows. If part of it couldn't be read, it says which part, and never says nothing's wrong.

## The five things behind it

In this order when there's something to say. A good day is short: what has nothing to say takes a line or less.

| | What they're asking | What tells them | What makes it wrong |
|---|---|---|---|
| **1. What's gone wrong** | Is something broken or stopped that nobody chose? | One line per **cause**, not per agent: what broke, since when, what it's holding up, who's on it, and the one act that helps. "The budget for the launch ran out 40 min ago. 6 agents stopped. Add to it." | 40 rows for one usage limit; a stop someone chose shown as a fault; a failure that's only in a log |
| **2. What needs them** | What can only I do, and what does it hold up? | The few things asked **of this person**: a review requested of them, a question put to them, a merge only they may make, a key. First the one that holds up the most. Several alike are one line with a count: "Review 6 pull requests in acme/shop" | Every pull request they could review; something an agent should sort out first (failing checks, a conflict) |
| **3. Is it going well** | Is what I put first moving? | The top of their Project's order: each with where it stands, who's on it, and whether it moved since they last looked. What **hasn't moved** matters as much: "No change in 2 days, nobody on it" | A percentage nobody can check; activity shown as progress |
| **4. What got done** | What do I have now that I didn't? | Results, rolled up to the goal or issue they were for, in the words a person would use: "Checkout works offline: done, 11 pull requests." Goals called done by the agent above, first | Pushes, commits and comments counted; one row per pull request |
| **5. What it costs** | Is the money going where I want? | Spent today and this week, what's left, and when it runs out at this pace. The one place spend stands out: much more than usual, or a lot with nothing landed | A total with nothing to compare it with; an estimate on a person's own plan shown as a bill |

**What matters most comes before what merely arrived.** Within a list the order is what it holds up, then how long it's
been waiting, never newest first.

## Rolled up, and opened by one press

- **The unit is what the person handed over,** a goal or a lead's piece of work, not an event. With fifty agents a line
  speaks for a lead and everyone under it. With two, each agent can simply be there with what it's doing. The same page
  has to feel made for both: neither a wall nor a row of empty boxes.
- **Every number opens the things it counted,** and counts the same things the Agents page, Notifications and billing
  count. Two numbers for one thing is worse than none.
- **Nothing is repeated.** If main is failing because of the pull request they're asked to look at, that's one line.

## Real work, never buried

- **Ready for them means asked of them,** by name, through a team they're on, or as the only one who may act. Being
  allowed to review a pull request isn't being asked to. That's how 30 trial pull requests came to fill the page.
- **A repository counts by the work in it.** What their Projects and goals are on comes first, whatever else is busy. An
  archived repository never appears.
- **Quantity never wins.** A hundred of one kind of thing take one line, whatever repository they're from.

## Since they last looked

"Since" is measured from their last visit, shown in their own time ("since 6 last night"). It holds still while they look
around, on every device, and it's right without them pressing anything: someone who came for ten seconds won't press "I'm
caught up". They can look further back, at today or the week. What's wrong, what needs them and what's left to spend are
as of now, whenever they last looked.

## What isn't on it

- **The list of agents and what each is saying.** That's the Agents page. Home names an agent where it explains a line.
- **A pull request list, a feed of everything, or a set of charts.** A chart earns its place only if it answers one of
  the five faster than a sentence.
- **Machine states, permission text, branch plumbing, and sentences that explain the page.**

## A bad day

The page is for this more than for a good one. Each of these, alone and all at once, gives a clear first line and one
thing to do:
- main has been failing for two hours, with nobody on it, and then with someone on it;
- the budget ran out under a lead with 20 agents below it;
- the person's Claude usage limit stopped everyone: when it comes back, and that nothing needs doing until then;
- one agent failed to start, and another's machine was lost;
- nothing failed, but nothing has landed since yesterday and spend is three times the usual;
- githost itself couldn't read part of this.

## How it's judged

By product-head, before it lands, signed in on a running githost, with real data or a seed as messy as real data:
1. **Two people:** one with 50 agents under several leads, one with 2 agents and no Project. Each on a good day and a bad one.
2. **One look:** a shot of the first screen only, at 390 and at 1440, light and dark, given to a fresh agent that has
   never seen githost. In its own words it says whether things are going well, what's wrong, what needs the person, what
   got done and what it costs. Anything it gets wrong or can't find is the page's fault.
3. **Trial noise:** 100 open pull requests in scratch repositories change nothing above the fold.
4. **The act works:** from each line in "a bad day", one press reaches the place to fix it, and the line goes when it's fixed.
5. **The counts agree** with the Agents page, Notifications and billing at the same moment.
6. **A glance is fast:** the first screen is complete in under a second (requirements.md), so a slow part loads after it and says
   it's loading, never as zero.

If a fresh reader can't say how things stand, it doesn't land, and a walk that fails the page stops it rather than being
noted beside it.

## What it needs from githost's data

Read on main at 4893d3dc58; "not found" means I looked and didn't find one read that answers it.

| Needs | Today |
|---|---|
| Each agent's state and the cause that stopped it, with agents stopped by one cause told apart from others | The owner's agent listing has state and budget, up to 100 a page. No cause shared between agents |
| Whether the default branch is passing in the repositories this work is in, and since when | Per commit only. Not found across repositories |
| Spent today and over seven days, across everyone this person answers for, with what's left and the pace | Per agent by day. Not found as one total |
| What landed since a time, by the goal or issue it was for | Events, one by one. The goal isn't on them |
| Goals called done, by whom and why | Planned (MECHANISMS.md, "The goal") |
| What's asked of this person, with what it holds up | Notifications have the first half |
| The start of their last visit, kept for every device | A marker moved by pressing "I'm caught up" |

Each is a fixed number of reads however many agents there are, so the totals are kept as things change, not added up when
the page opens.

## What I'm assuming

- That most people keep an order in a Project. Someone who doesn't still gets 1, 2, 4 and 5, with their leads' goals in
  place of the third.
- That "much more than usual" can be told from a person's own last seven days. A new account has no usual, so it says nothing.
