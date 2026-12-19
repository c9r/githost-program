# Moving Standing's information to where it belongs (standing-move)

*Started 2026-12-17. The owner rejected removing Standing (ink/4) because information went with the
framing. The framing goes ("Where the work stands", "What the agents are assuming", the stray /agents
link); every piece of information moves first, then /standing redirects to the order's own page.*

Read first: ink's handoff, the last section of [standing.md](standing.md).

## Where each piece goes

| Standing's piece | Its home | Who | State |
|---|---|---|---|
| Lede: who put the first issue first and when; ties; "N of M open issues have a place in the order" | The Project page's own line, above its views (components/record/OrderLine.astro, a server island: history + names, ≤4 subrequests) | standing-move | on main, 28c3ad26bf |
| Lede: are the agents on what you put first (countWords' four groups: on it / other issues / hasn't said which / last heard before it was put first) | Home's "What comes first": "Also here, on other issues: builder-7 and …", by name, from the statuses Home already reads. The four-group count isn't repeated: who's on each top issue is already named per row | standing-move | on main, 28c3ad26bf |
| What comes first: top issues with each agent's words on them | Home's What comes first (names who's on each), the issue's OnIt (the words), /agents rows (run state, old words as old) | exists / team-pages | — |
| What the agents are assuming | Nothing to move: statuses carry it (back-word/19); shown whole on the agent page, /agents rows, OnIt, above the merge | back-word/19 | not on main yet |
| What you said to them, and whether each heard | The agent page's "said to it lately", beside the notes (lib/said-to.ts, components/agents/SaidToNote.astro) | standing-move builds, agent-page places | proposal/standing-move/2, sent to agent-page |
| Open questions and reviews | Home's Ready for you; the repository's Pull requests | exists | — |
| What the agents spent, per issue | Under the Project's views (Spent island, moved), and each issue's IssueSpent | standing-move | on main, 28c3ad26bf |
| Also under way; No word yet | /agents rows (status whole with its issue, "No status" filter) | team-pages | agreed |
| Revoked, still assigned | On the issue's card on the Project: "<agent> is revoked and still assigned", muted, not a warning | standing-move | on main, 28c3ad26bf |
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

## Landing 1 (28c3ad26bf on githost main)

OrderLine on the Project page, Spent under its views, revoked assignees on cards, Home's order links
to the Project and names agents on other issues, Home's "Where the work stands" line gone. Shots in
[../standing-move/land-1](../standing-move/land-1) (the seed's geo/orbit, signed in as ines; the seed
has no spend and no revoked agent still assigned, so those two pieces aren't in the shots).

Seen: the order line sits tight under the project picker at 1440; it reads as the picker's subject,
which is right ("Every project": who put what first). No spend in the seed, so the Spent island
renders nothing.

Notes for whoever runs the demo locally: `ASTRO_TELEMETRY_DISABLED=1` or the web build fails in the
sandbox (astro writes ~/Library/Preferences/astro). apps/web's gaps.test.ts parity record fails on
main independently of this.

## Left

1. agent-page places SaidToNote (proposal/standing-move/2); agents-routes' mention route replaces
   readSaidTo's body.
2. team-pages' /agents carries Also under way, No word yet, your other agents.
3. The last landing is ready on githost proposal/standing-move/3 (rebased on main after landing 1),
   held until 1 and 2 are on main. It also shows Spent on the Project page when there's no folder
   board, so a repository with only numbered issues still shows what was spent there (the web test
   "what the agents spent" reads it there now). Was: /standing 301 to /projects/board, the Overview's line goes, caught-up.ts
   goes, and the code only Standing read goes (tests/web/run.ts's Standing walks with it).

## Landing 3: Standing goes (8ea82b159b, test fix bff085f06e, githost main)

The other pieces landed first:
- agent-page's "what you said to it" (74b6de4a16);
- team-pages' /agents (a0dd6ac8f4).

What the landing does:
- `/<o>/<r>/standing` answers 301 to `/projects/board`.
- The Overview's line goes, and so does the agent row's link to Standing.
- The code only Standing read goes: SinceCaughtUp and the per-repository caught-up mark (Home keeps the one marker), Asked (SaidToNote replaces it), AssumingOf, readStanding, agentsNow, and the lede's word builders.
- Spent shows on the Project page even with no folder board, so a repository with only numbered issues still shows its spend.

Web checks run on the landing, all passing:
- the order line, with the redirect;
- spend on the Project;
- the /agents part of the old Standing check, which now waits for the pull request to be read.

Unchecked: back-word/19 hasn't landed. Its conflicts with this landing are deletions in lib/standing/*.

Looked at whole on the shared team instance (githost main 58b07a0e9b, signed in as mara), at 390 and
1440, light and dark: [../standing-move/land-3](../standing-move/land-3).
- `/harbor/host/standing` lands on the Project's order.
- /agents carries what Standing said about agents: each status whole with its issue, "No status yet",
  Ready for you, stopped/spent/unheard.
- An agent's page says whether it heard each note. This seed has no comment from mara that mentions
  an agent, so the comments line isn't in these shots. The web test and agent-page cover it.

Done: none of Standing's information was deleted; each piece lives where the table above says.
