# githost in the owner's conversation, after the decision (githost-product, 2026-12-13)

*For projects/product/issues/mcp-project-views.md. V10a put the decision in a Claude chat: `show_decision` draws it, and one tap commits the owner's choice. This note shapes what comes next in the conversation, and what stays on the page. The how is platform's (the tools and bindings) and design's (the views).*

## What the owner asks a chat

In a chat with githost connected, the owner asks: "What needs me?", "How's billing going?", "What did the agents do today?". Today the answers come back as text built from tool data, plus a link. That's fine for an answer, but it's not where they can act. The decision view showed the pattern that works: githost draws its own small page, with the real data and a link to the full page, and the acts that page offers commit as the owner.

## Two more views

- **`show_for_you`: what needs me, across the person's programs.** This is the owner's first question, so it's the first view.
  - It shows decisions asked of them, reviews requested, goals they set that are claimed done, and past-due goals, newest first, three at a time with "more". An inline view on a phone is about 200 px tall and doesn't scroll.
  - **A decision in it can be answered in place,** with the same binding rule as `show_decision`. A binding is sealed over what that row showed, so several decisions can be answered from one view without drawing each again.
  - Everything else is a link to its page. Reviewing a pull request in a chat would be worse than the page.
- **`show_project`: where a project stands.**
  - It follows the reading path: the status's opening, the plan's outline, the board as counts per column with what's in Doing and who's on it, and what changed since the owner last looked at that project.
  - It's read-only, with a link to the project page and one to its board.

## What stays on the page, and why

- **Steering the board.** A view that small can't show a column well enough to reorder it honestly. "A view's action takes only what the view showed", so a move from half a column would decide on what wasn't shown. The board page, and the phone apps, are where order is set.
- **Code, review, CI.** These are links, as for an agent's tools.

## Seen, and not seen

A view drawn in a chat doesn't count as the owner having looked. The model can call a tool without the person reading what it drew. If a view cleared "since you last looked", a person could lose sight of changes they never saw. So:
- what a view shows stays unseen until the person opens the page;
- or until they tap "Mark seen" in the view, which is their own act, recorded like any other.

## Every result, drawn or not

Every tool returns the data and the page's link, as structured content and as text, as the decision tools already do. A client that draws no views (Claude Code) gets the same answer as text, and the link takes the person to the page.

## Who builds what

- **platform (plat-git, the MCP server):**
  - `show_for_you` and `show_project`;
  - per-row bindings for the decisions in For you, reusing `view_decide`;
  - `view_mark_seen`, recorded as the person's;
  - each tool offered only to clients that draw views, as `show_decision` is.
- **design:** the two views, built for paging at a phone's 200 px as well as a desktop's width, from the same design system as the pages.

## Done means

In a Claude chat on a phone, the owner asks "what needs me?" and sees three items. They answer a decision in place, and its file shows their commit "via view". They ask how billing is going and see its status, plan and board at a glance, with what's changed since they last looked still marked unseen afterwards.
