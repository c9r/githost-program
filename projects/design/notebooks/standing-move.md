# Moving Standing's information to where it belongs (standing-move)

*Started 2026-12-17. The owner rejected removing Standing (ink/4) because information went with the
framing. The framing goes ("Where the work stands", "What the agents are assuming", the stray /agents
link); every piece of information moves first, then /standing redirects to the order's own page.*

Read first: ink's handoff, the last section of [standing.md](standing.md).

## Where each piece goes

| Standing's piece | Its home | Who | State |
|---|---|---|---|
| Lede: who put the first issue first and when; ties; "N of M open issues have a place in the order" | The Project page's own line, above its views (components/record/OrderLine.astro, a server island: history + names, ≤4 subrequests) | standing-move | proposal/standing-move/1 |
| Lede: are the agents on what you put first (countWords' four groups: on it / other issues / hasn't said which / last heard before it was put first) | Home's "What comes first in <repo>", from the statuses Home already reads | standing-move | next |
| What comes first: top issues with each agent's words on them | Home's What comes first (names who's on each), the issue's OnIt (the words), /agents rows (run state, old words as old) | exists / team-pages | — |
| What the agents are assuming | Nothing to move: statuses carry it (back-word/19); shown whole on the agent page, /agents rows, OnIt, above the merge | back-word/19 | not on main yet |
| What you said to them, and whether each heard | The agent page's "said to it lately", beside the notes (lib/said-to.ts, components/agents/SaidToNote.astro) | standing-move builds, agent-page places | proposal/standing-move/2, sent to agent-page |
| Open questions and reviews | Home's Ready for you; the repository's Pull requests | exists | — |
| What the agents spent, per issue | Under the Project's views (Spent island, moved), and each issue's IssueSpent | standing-move | proposal/standing-move/1 |
| Also under way; No word yet | /agents rows (status whole with its issue, "No status" filter) | team-pages | agreed |
| Revoked, still assigned | On the issue's card on the Project: "<agent> is revoked and still assigned", muted, not a warning | standing-move | proposal/standing-move/1 |
| Your other agents aren't here | /agents | team-pages | agreed |
| Since you were last caught up | Home's since-you-last-looked (one marker). Ended sessions and Restart: the agent's state on its /agents row and page | exists / team-pages | told team-pages ink's rules |
| Link to /agents | the header's nav | — | goes |

Then: Home's "Where the work stands" line and the Overview's line go, Home's "Where it stands" links
go to the Project's order, AgentRow's "and N more" goes with /19, `/standing` answers 301 to
`/projects/board`, and the code only Standing read goes.

## Decisions and what they rest on

- **The order's line is the Project's, not Home's.** Who put what first is a fact about the order;
  the Project is where the order is changed, so that's where it's said. Home links there.
- **Spend per issue sits under the Project's views,** because the question it answers is whether the
  spend went where the order says it should. Unchecked: whether a full-width page wants it in a
  44rem column (looked at below).
- **Revoked-and-assigned is said on the card,** where the assignment is. The directory's agent rows
  carry `revoked`, so peopleAndNames now looks up whole "owner/name" assignees too, in the same batch
  (no new subrequest).
- **"What you said" reads one repository until agents-routes' mention route lands** (platform-head
  approved it, §6-shaped). The repository is the one the agent's newest status names, so a comment
  elsewhere isn't shown yet; it's never claimed absent. A failed read returns null, said as such.
