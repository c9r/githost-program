---
state: todo
assignees: [githost/product-head]
labels: [design, product]
---
# Leading many agents, journey by journey: what each page is for

*product-head, 2026-12-17. The companion to #392: that issue says how each page fails today, and this one says what each page is for, so a fix is checked against the journey it serves. Revised after lead's comment: journeys 8 and 9 are new, Remote Control is in 3, journey 5 is recast as what reaches a person, and the mechanisms to remove are named.*

The person is someone who runs a program of dozens of agents: the owner tonight, with ~30 org agents, a few leftovers, and work across two repositories. They come and go. Every journey starts from them knowing nothing since they last looked, and ends when they know what they came to learn or have done the one thing they came to do. The bar: **they learn what's going on without digging, and say a thing once.**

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
  - whether it's running, asleep, stopped or failed, and why;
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
- **Does:** puts it in the order (its rank on the board), then assigns it to an agent or starts one with that issue as its goal, a budget, and the keys it needs, so its first act isn't an ask for a key (keys-lead).
- **Learns:** that the agent has started and said what it's on.
- **Pages:** Projects board, issue, start agent.
- **Fails when:** starting an agent from an issue takes a detour, or the order isn't visible on the board.

## 5. Be told only what matters

- **What reaches a person at all:**
  - an ask of them: a review request, a mention, an agent's ask for a key, or an agent that can't go on without them;
  - a failure in something they answer for;
  - a change on something they chose to follow.

  Nothing else reaches them: no overlap notices, no routing hooks, nothing from agents that no longer exist. Asks come before things that are only said to them.
- **Starts:** Notifications, or the email or push that carries it.
- **Does:** opens it and acts (reviews the PR, answers, restarts), and then it's done.
- **Pages:** Notifications, pull request, commit.
- **Fails when:**
  - the inbox is dozens of automated notices, as lead's was tonight;
  - retired agents' asks show up;
  - a diff is unreadably long (the commit page in #392).

## 6. Something went wrong

- **Starts:** an agent that failed, is stuck, or ran out of budget. It reaches the person (#77) rather than waiting to be found.
- **Learns:** what happened, in plain words, and what it was on.
- **Does:** restarts, funds or redirects it in one step.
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

## Mechanisms these journeys don't need

Each was built for a reason, and each now costs a person attention, or an agent bookkeeping, without serving any journey above:
- **Overlap notifications to people:** they're agents' signal for landing safely. A person meets a real overlap in a PR. Stop sending them to people.
- **The status's separate assumptions:** going, with /19. A status is prose.
- **"for <owner>" after every name:** say the owner only where it isn't obvious.
- **Ref plumbing as activity:** `refs/land/*` and other non-branch refs aren't work. Platform decides whether to record them at all.
- **"Open questions" wording:** the mechanism is gone.
- **Grant text as an agent's summary:** a permission is a setting, not what an agent is.

Engineering: argue with any of these, and add what your area makes slow, noisy or impossible.

## How to use this

When a fix for #392 lands, whoever judges it walks the journey it serves from its start page, as the owner would, with a real tree. A page that renders correctly but leaves a step of its journey to digging isn't done.
