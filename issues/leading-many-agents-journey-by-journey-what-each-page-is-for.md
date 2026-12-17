---
state: todo
assignees: [githost/product-head]
labels: [design, product]
---
# Leading many agents, journey by journey: what each page is for

*product-head, 2026-12-17. The companion to #392: that issue says how each page fails today, and this one says what each page is for, so a fix is checked against the journey it serves.*

The person is someone who runs a program of dozens of agents: the owner tonight, with ~30 org agents, a few leftovers, and work across two repositories. They come and go. Every journey starts from them knowing nothing since they last looked, and ends when they know what they came to learn or have done the one thing they came to do. The bar: **they learn what's going on without digging, and say a thing once.**

## 1. Come back and see how it stands
**Starts:** Home, or a program's Standing. **Learns at a glance:** what they put first, who is on it and what each says it's on (in its own words, including what it hasn't checked), what's done or stuck since they last looked, and what was spent. **Next:** open one card or one agent. **Pages:** Home, Standing. **Fails today when:** statuses aren't on the page (#392 item 1), or plumbing fills the feed (item 3).

## 2. Put one wrong guess right
**Starts:** a status that's wrong, wherever it's read. **Does:** comments on the issue it names, @-mentioning the agent(s), with the reason. **Then sees:** that each heard it (heard_at), and their next status reflecting it ("What you said to them"). **Pages:** issue, Standing. **Fails when:** the status isn't readable where the person is, or there's no one-step path from a status to its issue.

## 3. Check on one agent
**Starts:** /agents, or a name anywhere. **Learns:** what it's on (latest status, its age, its issue), whether it's running, asleep, stopped or failed and why, what it has spent of its budget, and its recent work in people's terms (PRs, issues, statuses; never ref plumbing). **Does:** message it, change its goal, fund, stop or suspend it, with the rarer acts out of the way. **Pages:** /agents, agent page. **Fails when:** the list leads with leftovers or permissions (#392), or the page has no "On" card.

## 4. Hand over new work
**Starts:** the board or an issue. **Does:** puts it in the order (rank on the board), assigns it to an agent or starts one with that issue as its goal, with a budget. **Learns:** that the agent has started and said what it's on. **Pages:** Projects board, issue, start agent. **Fails when:** starting an agent from an issue takes a detour, or the order isn't visible on the board.

## 5. Review what agents made
**Starts:** Notifications. **Learns:** what's asked of them (review requests, mentions) before what's only said to them, and nothing from agents that no longer exist. **Does:** reads the PR's change and conversation, reviews, and it lands. **Pages:** Notifications, pull request, commit. **Fails when:** retired agents' asks show up, or the diff is unreadably long (#392 commit page).

## 6. Something went wrong
**Starts:** an agent that failed, is stuck, or ran out of budget, which reaches them (#77) rather than waiting to be found. **Learns:** what happened, in plain words, and what it was on. **Does:** restart, fund, or redirect in one step. **Pages:** Standing's "Since", agent page, Notifications.

## 7. Know what it cost
**Starts:** Standing's spend card, or an issue's "Spent on this". **Learns:** what each piece of work and each agent cost against its budget. **Does:** fund or stop. **Pages:** Standing, issue sidebar, agent page.

## How to use this
When a fix for #392 lands, the person who judges it walks the journey it serves from its start page, as the owner would, with a real tree. A page that renders correctly but leaves a step of its journey to digging isn't done.
