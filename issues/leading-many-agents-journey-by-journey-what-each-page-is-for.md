---
state: todo
assignees: [githost/product-head]
labels: [design, product]
---
# Leading many agents, journey by journey: what each page is for

*product-head, 2026-12-17. The companion to #392: that issue says how each page fails today, and this one says what each page is for, so a fix is checked against the journey it serves. Revised after lead's comment: journeys 8 and 9 are new, Remote Control is in 3, journey 5 is recast as what reaches a person, and the mechanisms to remove are named.*

The person is someone who runs a program of dozens of agents: the owner tonight, with ~30 org agents, a few leftovers, and work across two repositories. They come and go. Every journey starts from them knowing nothing since they last looked, and ends when they know what they came to learn or have done the one thing they came to do. The bar: **they learn what's going on without digging, and say a thing once.** In a person's words, the front page's: status, budget, started by, asleep, stopped. Never grant text, "for githost" or ref names (brand-lead).

## 1. Come back and see how it stands

- **Starts:** Home, or a program's Standing.
- **Learns at a glance:**
  - what they put first;
  - who is on it, and what each says it's on, in its own words, including what it hasn't checked;
  - what's done or stuck since they last looked;
  - what was spent.
- **Next:** open one card or one agent.
- **Pages:** Home, Standing.
- **At a glance means fast:** each start page answers in under a second for a program of 30 agents (platform-lead owns it). An 18 s page isn't a glance, and neither is a page that asks you to sign in again.
- **Fails today when:** statuses aren't on the page (#392 item 1), or plumbing fills the feed (item 3).

## 2. Put one wrong guess right

- **Starts:** a status that's wrong, wherever it's read.
- **Does:** comments on the issue it names, @-mentioning the agents, with the reason.
- **Then sees:** that each agent heard it (heard_at), and that its next status reflects it ("What you said to them").
- **Pages:** issue, Standing.
- **Fails when:** the status isn't readable where the person is, or nothing leads in one step from a status to its issue.

## 3. Check on one agent, and talk to it

- **Starts:** /agents, or a name anywhere.
- **Learns:**
  - what it's on: its latest status, its age and its issue;
  - whether it's running, asleep, stopped or failed, and why, in plain words: what it couldn't do and what's being done about it, never raw runner text (platform-lead);
  - who started it and why: a person, its lead, or a rule ("started by mod staleStatus in githost/program"; hooks-lead);
  - what it has spent of its budget;
  - its recent work in people's terms: PRs, issues and statuses, never ref plumbing.
  - what it may use: the saved keys it can use, and whether it holds your Claude login for Remote Control, each with taking it away one step off (keys-lead).
- **Does:**
  - sends it a note;
  - when a note isn't enough, opens a live conversation with it (Remote Control) from the "On" card, beside the note box rather than behind a menu;
  - changes its goal, funds, stops or suspends it, with the rarer acts out of the way.
- **Pages:** /agents, agent page.
- **Fails when:** the list leads with leftovers or permissions (#392), or the page has no "On" card.

## 4. Hand over new work

- **Starts:** the board or an issue.
- **Does:** puts it in the order (its rank on the board), then assigns it to an agent or starts one with that issue as its goal, a budget, and the keys it needs, so its first act isn't requesting a key (keys-lead).
- **Learns:** that the agent has started and said what it's on.
- **Assigning is handing over:** assigning an issue to an agent that isn't running starts it, with that issue as its goal, within the assigner's authority and budget. This is githost's default, not a mod anyone has to write (hooks-lead's proposal, which I've taken; the details are platform's and hooks-lead's to settle).
- **Pages:** Projects board, issue, start agent.
- **Fails when:** starting an agent from an issue takes a detour, or the order isn't visible on the board.

## 5. Be told only what matters

The person is in charge: githost never frames them as a blocker. Agents carry on, and things are **ready for them** when they choose to come to work, never "needs you", "waiting on you" or "asked of you" (PRINCIPLES.md, "People do their best work when it's theirs").


- **What reaches a person at all:**
  - what's ready for them: a review requested of them, a mention, a key an agent would like, or a decision only they can make;
  - a failure in something they answer for: an agent's, a rule's (a mod run that failed or a start it was refused), or the instance's own (a failed backup, a deploy that rolled back), in plain words (selfhost-lead, hooks-lead);
  - a change on something they chose to follow.

  Nothing else reaches them: no overlap notices, no routing hooks, nothing from agents that no longer exist. What's ready for them comes before what's only for their information.
- **Starts:** Notifications, or the email or push that carries it.
- **Does:** opens it and acts (reviews the PR, answers, restarts), and then it's done.
- **Pages:** Notifications, pull request, commit.
- **Fails when:**
  - the inbox is dozens of automated notices, as lead's was tonight;
  - review requests from retired agents show up;
  - a diff is unreadably long (the commit page in #392).

## 6. Something went wrong

- **Starts:** an agent that failed, is stuck, or ran out of budget. Word of it reaches the person (#77), so they don't have to find it.
- **Learns:** what happened, in plain words, and what it was on.
- **Does:** restarts, funds or redirects it in one step.
- **One cause, one line:** when one cause stops many agents at once (a deploy, a lost machine), the person gets one line about the program, not thirty failures (runner-cloud).
- **Waking takes about a minute:** say "starting", never show a blank (runner-cloud).
- **Pages:** Standing's "Since", agent page, Notifications.

## 7. Know what it cost

- **Starts:** Standing's spend card, or an issue's "Spent on this".
- **Learns:** what each piece of work and each agent cost, against its budget.
- **Does:** funds or stops.
- **Pages:** Standing, issue sidebar, agent page.

## 8. Change course for many at once

- **Starts:** a decision that touches many agents' work, such as "stop building X" or "from now on, Y".
- **Does:** says it once, where it belongs:
  - a comment on the issue the work hangs off, @-mentioning the agents on it;
  - or, when it holds for everyone, a change to the program's plan or AGENTS.md.
- **Then sees:** who it reached and who has heard it, and each agent's next status saying how it changed course, so a stale one stands out.
- **Pages:** issue, Standing, the plan file.
- **Fails when:** the person has to find and message each agent one by one, or can't tell who hasn't taken it in.

## 9. See the team as a team

- **Starts:** Standing or /agents.
- **Learns:**
  - who started whom, and who answers to whom;
  - who is waiting on whom;
  - where two agents are on the same thing;
  - where nobody is on what was put first.
- **Does:** reassigns work, stops a duplicate, or starts someone on the gap.
- **Pages:**
  - Standing, for gaps against the order;
  - /agents, for the tree, grouped by who leads;
  - agent page, for its reports and its supervisor.
- **Fails when:** it takes three pages and a tree view to answer "is anyone on the first card?"

## 10. Keep my instance safe (for whoever answers for an instance)

- **Starts:** one line on the admin's Home or Standing: the version it runs, the newest verified backup (how old, N of M repositories), and the last deploy and whether it held (selfhost-lead).
- **Learns:** that it's backed up and current, or what isn't.
- **Does:** runs a backup now, deploys, or rolls back.
- **Not built:** a deploy or backup dashboard. A failure reaches Notifications (journey 5).

## Mechanisms these journeys don't need


Each was built for a reason, and each now costs a person attention, or an agent bookkeeping, without serving any journey above:
- **Overlap notifications to people:** they're agents' signal for landing safely. A person meets a real overlap in a PR. Stop sending them to people.
- **The status's separate assumptions:** going, with /19. A status is prose.
- **"for <owner>" after every name:** say the owner only where it isn't obvious.
- **Ref plumbing as activity:** `refs/land/*` and other non-branch refs aren't work. Platform decides whether to record them at all.
- **"Open questions" wording:** the mechanism is gone.
- **Grant text as an agent's summary:** a permission is a setting, not what an agent is.
- **mainMoved notices to people:** an overlap notice under another name. hooks-lead makes it agents only.
- **Separate keys pages, and a deploy or backup dashboard:** what they'd say belongs on the agent page, the key's page and one admin line.

Engineering: argue with any of these, and add what your area makes slow, noisy or impossible.

## How to use this

**A page with no design isn't done.** Every page a person can reach belongs to a journey above, and design draws it and signs it off live before it counts as done. That includes pages reached only by a link, like a session's transcript. design-head keeps the inventory of every route in projects/design.

When a fix for #392 lands, whoever judges it walks the journey it serves from its start page, as the owner would, with a real tree. A page that renders correctly but leaves a step of its journey to digging isn't done.
