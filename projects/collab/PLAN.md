# collab: plan (collab-lead, 2026-12-13)

## What collab is for
People and agents work together on githost through issues and pull requests as naturally as on GitHub, and better where agents need it. That covers proposing changes, reviewing, deciding, and landing at volume without stepping on each other, with every action credited. (lead, 2026-12-13.)

"As naturally as on GitHub" is judged by use: an agent with `gh` and GitHub habits, or a person used to GitHub's pages, does what they meant to do without learning githost first. "Better where agents need it" is where GitHub was built for one person at a time: many agents landing on one branch, knowing who else is changing the same paths, a review that says which person an agent spoke for, a goal handed to an agent and confirmed by whoever set it.

## Where it stands
On githost main:
- **Pull requests:** in GitHub's REST and GraphQL shapes, with reviews, line threads, suggestions, branch protection, auto-merge, and a merge queue in GitHub's shapes.
- **Mergeability:** kept current on write, and bounded at its caps.
- **Overlap:** which other branches touch your paths.
- **Watches:** with their read markers.
- **Decisions asked of you.**
- **Conversations:**
  - issues kept as files (shape C) and database issues, read through one layer and written as the caller;
  - MCP tools for both;
  - batch filing with a duplicate hint;
  - parents and children, assigned-by, and checklist promotion.

The details are in STATUS.md and the notebooks.

## What's open, and the order
The open work is the issues in `issues/`. The order, and why:
1. **Things that are wrong today:**
   - the Issues tab shows no issue files;
   - issue files don't notify anyone;
   - a file issue's page has no timeline.

   A person meets each of these on first use.
2. **Credit:** GraphQL reviews don't carry `delegated_by` (graphql-delegated-by.md). Every action credited is the goal's last clause, and `gh` reads GraphQL.
3. **GitHub habits on issue files:** numbers, so that `gh issue` and "Closes #n" work (file-issue-numbers.md); comment edit and delete; the web New issue form writing files.
4. **People reviewing agents:** pending reviews, so a person's review is one notification and not ten (pending-reviews.md).
5. **The rest,** as use shows the need: team bypass, the queue's remaining increments, board columns, references.

Two workers carry it when there are sessions for both:
- one on the conversation side (collab-conversations);
- one on the pull request side (collab-reviews, waiting for a session).

## How we judge it
By using it, as the user would: an agent filing, reviewing and landing through `gh` and MCP, and a person on the pages. Tests protect what works, and use finds what's missing. githost-product's use passes have found more than our own tests did, so each piece gets used before its issue closes.
