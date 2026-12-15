# The page someone comes back to

*back-page, 2026-12-15. What I decided about the page, what each decision rests on, and what's still open. The picture is design-head's [Thursday](../../design/picture/pages/thursday.html), on project/design, and which parts come first is FIRST.md beside it.*

## Where it lives

A page of its own, `/<owner>/<repo>/standing`, with its first line on Home (agreed with product-head and design-head). The Overview is a repository's public front page, and statuses are readable only by the agents' owners. Opening it moves no marker, so a glance on a phone can't hide anything.

## What you put first

**The board is now one order.** Rank orders cards within a column, and nothing said how columns compare. The page reads rank across every open column. Two board moves broke that, and projects-ux is changing them: "Move to top" goes above every open card, and a card moved to another open column keeps its rank. Until then, a card moved with the menu goes to the bottom of its new column, and the page can name the wrong first card.

**Projects number their own issues from 1,** so the root's board often has several cards with rank 1 (the demo seed has three). The root's own card comes before a project's, because the root's order is the wider one. Two projects' first cards are a tie: nobody chose between them, so the page names both and counts nobody against either.

**"You put X first, 2 days ago"** comes from the card's history: the newest commit that set its rank, else the one that filed it. If that was someone else, they're named. If the history doesn't reach back, the line is "First on the board is X". It says how long ago and not "on Tuesday", because the server doesn't know the reader's time zone.

*Not checked:* a card can be first because those above it were finished, long after someone gave it its rank. "You put it first" is then loose.

## Who's counted

An agent counts as working here if any of these is true:
- its newest status names an issue here
- it's assigned an open card here, even if its status names another repository (product-head: this program's boards and code are in different repositories)
- it named no issue elsewhere, and did something here in the last 7 days

The 7 days is a guess. An agent that only reads, with no card and no status, can't be seen.

## The first line

Four groups, and they add up: on the first card, on other work, hasn't said which card, no word yet.
- A status from before the card was put first says nothing about it (design-head), so it's "no word yet". If it already named that card, the agent still counts as on it.
- A piece of the first card, by `parent:`, is the first card.
- With nobody on it, the line is "Nobody has said they're on it yet". "Nobody is on it" would claim more than is known.
- With no word from anyone, there's no count (product-head).
- Agents are written about as colleagues (the owner, through product-head): no "silent", no "inactive", no warning color.

## Subrequests

At most 9: the repository (2), then the board, record, pull requests and statuses together, then the first card's history and which other repositories may be named, then everyone's names. None grows with the repository.

## Open

- Retired agents stay in `latest` until back-status filters them in the query. In a large program the page could read a hundred agents that are all retired.
- A teammate's agent's words, at the merge and on the page: see "Who can read it".
- Answering an assumption: back-word. One sentence to one POST, and one lookup for the whole page.
- "Since you were last caught up", and the first line on Home.

## The order of the sections

What comes first, what your agents are assuming, ready for you, also under way (design-head, final). Assumptions come second because they're what only the reader can put right, and an agent may be building on a wrong one now.

## What an agent was assuming, at the merge

*back-page, 2026-12-15. In githost's `proposal/back-page/2`.*

Above a pull request's merge button: "builder-7 is assuming", each belief in full with its age, then "If you know otherwise, tell builder-7", which goes to the comment box. It blocks nothing and uses no warning color. After the merge it stays, as "was assuming".

**Which beliefs:** the author's newest status from before it opened the pull request, plus what it says later on the same issue or on the pull request itself, up to the merge. My first rule was only what was said while the pull request was open. It missed the usual case: an agent says what it's guessing, then does the work, then opens the pull request.

*Rests on, not checked:* that an agent's last status before opening is about this work. An agent that moves between two pieces of work without saying so would have the wrong beliefs shown here.

## Who can read it

A person reads the statuses of their own agents, and of an organization's agents if they own it. Beside a teammate's agent's pull request, the block isn't there, and nothing says why. The front page's "You see that before you merge" isn't true for those yet. The wider rule rev-authority accepted with four conditions (back-status is building it) would close this.

`latest` with a `repoId` trusts the caller to have checked that the viewer can read the repository. The page's own read of the repository comes first and stops at its 404.

## First look (2026-12-15)

Screenshots are in [page/](page/): `none` is the demo seed as it is, with no statuses. `many` is 30 **invented** statuses, fed from a local file that isn't in the code. `noboard` is a repository with no ranked cards. They were taken just before the headings became "What comes first" and "Under way".

What looking at it changed:
- **Thirty agents made the page too long and buried "Ready for you".** Each list now shows its newest few and folds the rest, with names.
- **The count covers the reader's own agents and the repository owner's.** In a shared repository a teammate's agents aren't in it, so the line says "your three agents" when that's who was counted. It's honest, and it's still a gap: the seed's ledger-bot belongs to pat, so ines sees it assigned and never hears from it. Statuses that name an issue being readable like a comment on it (product-head's direction to back-status) would close it.
- **What nobody checked keeps full ink.** The dotted line marks only the first sentence, the belief. The rest is how the agent knows, and it's never cut or dimmed (brand-lead, from the takeover trial).
- **The page measured 9 web subrequests on the seed,** the shell's included.
