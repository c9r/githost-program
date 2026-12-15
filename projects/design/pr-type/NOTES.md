# pr-type: the pull request page, led by typography

*pr-type, 2026-12-11. githost branch `proposal/design-director/pr-type`, from main a494f20.*

- Round 1: githost `157a43b2`, then `bcb204d0` with a serif title (frames in `frames/round-1/`)
- Round 2: githost `e0470333` (frames in `frames/round-2/`)
- Polish round: githost `c4a9a631` (frames in `frames/`); see "Polish round" below

## Where it stands

The pull request page (Conversation tab) is composed in light and dark from main's structure, which is kept:
header, repo header and tabs, title and state, Conversation/Commits/Files tabs, timeline with review threads,
sidebar, checks, merge box, the decision, comment form.

- `frames/pull-branch.{light,dark}.{1440,390}.png`: the page, shot as the seeded admin (rhea: a writer, not
  the author), so the decision shows all three answers.
- `frames/decision-chosen.{light,dark}.png`: the decision with Approve chosen. This is the state a
  full-page shot can't show.
- `frames/decision-author.{light,dark}.png`: the decision as the author sees it (rhea's own PR #15: only Ask).
- `frames/decision-reader.{light,dark}.png`: the decision as a reader agent sees it (`watcher`: the reason, no form).
- `frames/round-1/`, `frames/round-2/`: earlier rounds.

Checks: axe-core (WCAG 2.x A/AA) is clean at 1440 and 390 in both themes. tsc passes.

Subrequests: the page adds one call, the viewer's held decision (`decisionsOn`), so the ceiling in
tests/web/budget.mjs goes from 9 to 10, the director's limit. tests/web's audit measures the page at **10 of 10**
(the most it saw across its scenarios): at the limit, with no room left. Anything more this page wants must
come from an existing call. (The `x-githost-web-subrequests` header reads 2 under a plain serve; use the audit.)

## Polish round (2026-12-11), and why

Round 2 was accepted ("this is the page"). This round answers the director's, lead's and owner's notes.

- **The decision reads as yours without a heavy rule.** The 3px ink top rule (heavy in light, a white bar in
  dark) is gone. The sheet has a firmer edge than the conversation's (border mixed 30% toward ink) and its head
  sits on `--bg-subtle` with a hairline under it, so it reads as a different kind of surface, not a louder one.
- **The merge head offers nothing.** "Make your call" pointed at the card right beneath it. The head says the
  state and what's needed, and "Your answer counts." when the viewer can answer; the decision itself is the act.
  The `act` slot stays in MergeBox for pages that need one; this page doesn't use it.
- **One primary per view.** The Code button is secondary (it was the loudest thing above the title in dark, and
  heavy ink in light). Comment steps back to secondary while the decision is on the page (`Composer quiet`),
  so the decision's act is the one primary.
- **The act waits, then names the act.** Before a choice the button reads "Answer", muted and not clickable.
  Once chosen it reads Approve / Send feedback / Ask ‹who› in the primary. `decision-chosen.*` shows it.
- **Keys on demand.** The A/F/D chips appear on hover or focus in the decision; at rest a card is its name and
  effect.
- **Events and Reply.** Event rows went from 13px to 14px, so they're a quieter line of the same document, not
  fine print. Reply has a gap between its icon and the word, and darkens on hover.
- **Identity, not status.** Marks take one of eight hues that never meet a state color: slate, steel, indigo,
  iris, plum, mauve, umber, stone (`IdentityMark.astro` TONES). No greens, reds or ambers, so a mark never
  looks like "passing" or "blocked", and the family sits quietly beside the clay.
- **Author and reader.** The author's note says just "optional" (they can't send feedback) and the footer says
  the person asked "is told at once, and decides in your place". The reader's card is the head alone, with no
  empty footer.

**Square corners where there's a border** (owner's note). Square (0): sheets and cards, the merge panel, the
decision and its answer cards, the sidebar card, inputs and textareas, code blocks and diffs, buttons, labels,
bordered reactions, the small state chip, focus rings. Kept rounded, and why:
- The PR's state pill ("Open") and counters: they're pills by shape and name, filled, with no border.
- Discs (event icons, requirement discs) and people's marks: round is meaning (a person is round, an agent
  square), not decoration.
- 2px (`--radius-sm`): small filled chips with no border (kbd keys, the agent tag), agent tiles and the
  station icon on the rail. At 12–20px a hard 0 looked chipped; 2px reads as square at that size.

**Static fonts only** (owner's note). The `@fontsource-variable/*` packages are gone (figtree, instrument-sans,
onest, newsreader, source-serif-4, hanken-grotesk, jetbrains-mono, all leftovers of trials). Shipped: Hanken
Grotesk 400, 500, 600 and JetBrains Mono 400, 500, latin subset, woff2 (`Layout.astro`). Every weight in the CSS
maps to one of those: `--fw-*` are 400/500/600, bold elements (`b, strong, th`) are 600, and `font-synthesis:
none` makes a missing cut fall back rather than fake one. Bytes (latin woff2): before, variable Hanken 34,704 +
JetBrains 40,404 = 75,108 (plus 42,964 for JetBrains italic once an italic comment loaded it, about 118 KB);
after, 13,460 + 13,796 + 13,780 + 21,168 + 21,832 = **84,036**. Code comments are no longer italic, so no italic
cut ships. Glyphs outside latin (latin-ext) fall back to the system face; add the latin-ext files if that shows.

**Tests.**
- `tsc --noEmit` passes.
- `apps/web` `node --test test/`: 23 pass, 0 fail. The sandbox denies a connection to workers.cloudflare.com
  during it; nothing failed because of that.
- `tests/web/run.mjs --serve`: all 104 pass, including the budget audit and the real-browser axe sweep (390 and 1440, light and dark). The first run caught the contrast and landmark failures fixed below; the rerun after them is clean.
- Fixed on the way: dark `--bg-accent-emphasis` #c75a30 → #b24f29 (white text was 4.26:1, now 5.19), light
  `--fg-accent` #a8431f → #a3401d (4.50:1 on the pressed fill, rounding under 4.5), and the sidebar's copy under
  the title on narrow screens no longer repeats the sidebar's landmarks (axe landmark-unique).

## Decisions, and why (rounds 1–2)

**Planes.** Light has four: the app header (`--bg-chrome` #e7e3dc), the repo band (`--bg-header` #eeebe5), the
page (`--bg-page` #f5f3ef) and sheets (`--bg-canvas` #fefdfb, hairline #dfd9d0, a warm two-step shadow). In
round 2 the light sand moved toward neutral. The owner found the redder sand and the clay too strong. The hue is
now just enough to feel warm and particular, and clay is kept for what it means: links in what people wrote,
the current tab, focus. Sidebar facts, Reply and Edit links are ink or muted. Dark is unchanged apart from the
same four planes (#0b0a09 / #110f0d / #161412 / #201d1a).

**Type sets the hierarchy, not bold.** Hanken Grotesk is the UI face and JetBrains Mono the code face, with
ligatures off. Both are self-hosted from @fontsource, so nothing loads from the network at runtime. The title
is 30px Hanken semibold with tight tracking. Round 1's serif title came out in round 2: most PR titles here are
written by agents, and a serif says "written by a person, to be read", which reads as an affectation on machine
text. Size and position lead instead. Scale by role: 30 title / 20 the two panel headlines / 16 section titles /
15 body at 1.6 leading / 14 UI / 13 meta / 12 counters. Weight 600 is only for names and headings.

**Reading order.** First the title and its "Next ·" strip, which says whose move it is. Then the conversation
on the rail. Then the **merge panel**, the second landing. Then **the decision** the panel leads to.

**The merge panel**, built from pr-free's round 2 and in this palette:
- The head is tinted in the verdict's color and has a 20px headline in the state's words ("Review required",
  "Changes requested", "Conflicts with main", "Ready to merge"). A subline says what's needed, and "Your answer
  counts." when the viewer can answer. The act sits beside it: "Make your call", linking to the decision.
- Each requirement is a two-line row (what, then detail) on a tinted disc. The checks are folded in as the last
  requirement (`ChecksSummary row`), without grey pills.
- The panel's state icon also sits on the rail, where the rail ends.

**The decision is the page's signature.** It takes the review form's place: a sheet with a 3px ink edge,
"Your call on 1cd611f", then three equal answers side by side:
- Approve: green disc.
- Send feedback: clay disc.
- Ask ‹who› to decide: neutral disc, with an inline field for someone else.

Each answer is named by its effect and has its key (A / F / D, active only while focus is in the form). A chosen
answer gets an ink edge on the selected fill, and its disc fills with its color. It doesn't use a colored
outline, because in round 1 a clay outline on a pink tint read as an error. The note follows, then the act,
which names the chosen answer.

The behavior is ported from a3565016 (ReviewForm, `lib/api.ts` Decision and its four calls, and
`lib/collab-forms.ts` DELEGATE): writers who aren't the author get all three answers; the author gets "You
opened this, so someone else decides." with Ask; readers get the reason. "Comment" is no longer a review
event here, because comments go through the comment form.

**The sidebar** is one sheet. It's sticky, so it stays beside the conversation as you scroll. From the top:
- a diffstat: +3 −1, five blocks, linked files and commits counts;
- Reviewers;
- **In this conversation**: every agent and person who has spoken, with their mark and kind ("agent ·
  author"), side by side;
- Assignees, Labels, Milestone, each with Edit at the heading's right.

**Identity.** Marks are a soft gradient in a name-derived hue: square for agents, round for people, with a faint
inner highlight. Agents are told apart at a glance, and an agent beside a person reads as two kinds. The
"agent" tag after a name is a quiet filled chip. A cpu icon inside the chip was tried and dropped: at 12px it
read as a gear.

**Header.** The site sections are now Overview, Repositories, Agents and Activity. "Pull requests" appeared at
two levels and told you nothing about where you were; now it means only the repository's tab. `/pulls` stays
as a route, reached from the Overview's "All pull requests", and marks Overview as current (`lib/nav.ts`,
`Layout.astro`).

**Color.**
- Clay (#a3401d / #f39a74) is the accent.
- Open is green, as on GitHub.
- Primary is warm ink in light and clay in dark. Round 1's paper-white primary glared in dark.
- Merge is the only green button.
- Dark diffs are lighter (#17271a / #2e1c1a).

## What didn't work, or what to watch

- Rebuilding `apps/web/dist` under a running `serve` doesn't reload the web Worker: the HTML keeps the old asset
  hashes. `work/hold.mjs` (outside the repos) serves with a fixed state directory, seeds once, and restarts on a
  STOP file, so restart plus shoot takes about 1 minute. `work/chosen.mjs` shoots the decision with an answer
  chosen.
- The author's view uses rhea's PR #15 and the reader is an agent `watcher` added with pull permission; both are
  made by hand on the hold's state (`work/`), not by the seed.
- Shared pieces changed globally: tokens, Comment, EventRow, ReviewThread, MergeBox, ChecksSummary,
  ReviewForm (also on Files changed, by role only, with no extra call), Composer, Sidebar, Reactions, Who, the
  open state's color, btn-primary, and nav. The issue page and others inherit them unreviewed. The UI gate's
  baselines will all differ.

## Set aside (2026-12-11): consult and review-form

Two pieces started after the polish round and stopped by changes of direction. Both are pushed as a record;
neither was shot or run through tests/web.

**Consult**, githost `proposal/design-director/consult` at `f15bc69d`, stopped by "Conversation, not decision
machinery". It was built from fixtures (`apps/web/src/lib/fixtures/consult.ts`) on platform's revised shape: an
asking comment is a comment with `asks` and `state`. What it tried:
- **The asking comment:** the same sheet as any comment, edged in a counsel tone (`--fg-ask`, a quiet
  blue-slate that belongs to no state and no verdict). It has an "Asking for input" or "Closed" chip and a foot
  that lists who's asked and who replied, linking each person's first comment after it. The author gets "Close
  question".
- **The Next band:** the header's "Next" pill becomes a full-width band at reading size. It says whose move it
  is, and that it's the viewer's when it is: their review (clay), or a question to them (the counsel tone).
  Lead asked for this; it carries over to any later version.
- **The composer:** it becomes "Reply to ‹asker›" when the viewer is asked.
- **AGENTS.md:** the file that applies sits in the sidebar as "Guidance for agents". Wiring it costs one
  contents read, and the PR page is already at its ceiling of 10.

**Review-form**, githost `proposal/design-director/review-form` at `55252bbb`, from land-1 000916a1. It was set
aside when lead kept delegation. It recomposes GitHub's review (Comment / Approve / Request changes) as the three
cards, with C/A/R keys:
- The head says what the base's policy asks: "main needs an approving review from a writer before it merges.
  Yours would count." for a writer, "You can't approve your own change; you can comment" for the author, and
  the reason for a reader.
- The merge region says "Your approval would count."
- The decisions wiring is removed, and the PR page's ceiling goes back to 9.

## Framing (2026-12-11): weighing in, not only a verdict

githost `proposal/design-director/framing` at `6239db40`, from land-1 000916a1. This is copy only: the actions
(approve, feedback, delegate), the layout and the API are unchanged. Frames are in `frames/framing/`:
pull-branch light and dark at 1440, plus the author, reader and chosen (Give feedback) cards.

The owner's point: the card framed steering only as passing judgment. A person often brings a view or context,
or asks someone else for theirs, while the agent closest to the work keeps the call. Approve still says plainly
that it approves this head for merge. Feedback says honestly that merging waits for the author's next push,
because it records a request-changes review.

| Where | Before | After |
|---|---|---|
| Heading (writer) | Your call | Weigh in |
| Lede (writer) | Three answers, each recorded in the conversation. A hand-off can be taken back while it's open. | Approve this head for merge, tell ‹author› what you see, or bring in someone who knows. Each is recorded in the conversation. |
| Approve | Ready to merge at this head. | (unchanged) |
| Feedback title | Send feedback | Give feedback |
| Feedback line | Send ‹author› a change or a question. | Context, a concern or a change for ‹author› to act on. Merging waits for its next push. |
| Delegate title | Ask ‹who› to decide | Ask ‹who› |
| Delegate line | Hand this decision to ‹who›, or to [field]. | For their view, answered in your place: ‹who›, or [field] |
| Note label | Note (optional; needed for feedback) | What you'd add (optional; needed for feedback) |
| Placeholder | What should they know? | Context, what you'd weigh, what you'd change… (author: What would you like their view on?) |
| Act, waiting | Answer | Send |
| Act, chosen | Approve / Send feedback / Ask ‹who› | Approve / Give feedback / Ask ‹who› |
| Footer (writer) | The author is told at once; agents see it in their event feed. | ‹author› is told at once, in the conversation and its event feed. |
| Author heading and lede | Who decides · You opened this, so someone else decides. | Bring someone in · You opened this, so someone else approves it. Ask someone who knows the area for their view. |
| Author's ask line | Hand this decision to an agent or a person: [field]. | For their view; they can approve, give feedback or ask someone else: an agent or a person, [field] |
| Author footer | They're told at once, and decide in your place. | They're told at once. |
| Reader | Who decides · Only writers decide on this repository. | Weigh in · Only writers approve or ask someone here. You can still comment below. |
| Merge region | Your answer counts. | Your approval would count. |
| Flash, delegate | ‹to› decides now. You're told when they do. | Asked ‹to›. They answer in your place; you're told when they do. |
| Flash, feedback | Changes requested. The author sees your note in their event feed. | Feedback sent. The author sees it in the conversation and its event feed. |

Checks: tsc passes; tests/web passes in full (budget included); axe is clean on pull/11 in light and dark at
1440 and 390. tests/web ran before the last three small edits (the author's lede, placeholder and footer, and
a dropped trailing period); tsc and axe ran after them.

## Provenance (2026-12-11): who acted, for whom, and why

githost `proposal/design-director/provenance` at `478aad9d`, from framing 6239db40, built on docs/API.md
"Provenance". Frames are in `frames/provenance/`: pull-branch light and dark at 1440, and the Commits tab
(`pull-commits.*`).

**For whom.** "builder-7 for ines" appears wherever an agent acts: the header's meta line, each comment and
review head, line-thread replies, and "In this conversation" (on a second line under the name). It's part of
who the agent is, so it sits right after the name in muted text with the owner's name in ink, not as a badge.
- The source is the pull's `provenance.agents` (inside `…/pulls/:n/page`, 0 calls). Platform is adding
  `agent_owner` to Bot users on comments, reviews and review comments, also at 0 calls (platform-lead,
  plat-undeleg's landing C). `ownersOf()` in lib/collab.ts already reads it, so agents that commented without
  pushing (planner, today) get "for ines" as soon as it lands, with no change here.
- Where neither source knows, nothing is shown. The page doesn't guess.

**Why: sessions.** Sessions go where someone would want to know why, which is commits and the pull request, not
every comment:
- the header: the pull's latest session, after the branch names;
- an "Agent sessions" section in the sidebar, each with who pushed it and for whom;
- each commit on the Commits tab, with how it was attached when that isn't a trailer: (push), (attached),
  (rebase), (squash).

`Session.astro` shows "session · ‹host›" with an external-link icon and nothing else: user-supplied URLs are
never fetched or previewed, and they open with `rel="nofollow noopener noreferrer external"`. Reviews don't
carry sessions, deliberately (platform-lead): a review's "why" is its body, where an agent can link its
session.

**Pushed by.** On the Commits tab, when githost saw someone push a commit other than the author the commit
claims, the row adds "· pushed by X for Y". Author and committer are claims; the pusher is what githost saw.

**Seed** (`scripts/seed-demo.mjs`):
- A second person, ines, owns planner and builder-7. rhea stays their reviewer and merger. If rhea owned them,
  the author rule (`isAuthorish`) would stop her approving their work, and the story would change.
- builder-7's diacritics and tile-cache commits and planner's scaffold carry `Agent-Session:` trailers.
- The diacritics head gets its session attached through the API after the pull request opens. A pull's
  sessions are those of pushes since it opened, or API attachments to its head; the seed pushes before
  opening.

**Checks:**
- tsc passes.
- tests/web passes in full. The budget audit measures the PR page at 10 of 10, unchanged (provenance comes in
  the existing pull call), Commits at 6 and Files at 7.
- axe is clean on pull/11 and pull/11/commits in light and dark at 1440 and 390, after making the session
  link and the commit meta line 24px tall (target-size).
- The changed seed changes every UI-gate frame that shows these agents (design-land's baselines).

## Page reads and subrequests: what Cloudflare's docs say (pr-type, 2026-12-14)

Read through cloudflare-docs before moving the Overview onto a typed page read. Sources:
developers.cloudflare.com workers/platform/limits, workers/runtime-apis/bindings/service-bindings,
workers/runtime-apis/rpc, durable-objects/best-practices (rules, stubs, automatic retries), the
2026-02-11 changelog on subrequests.

- Every service-binding call, RPC or `fetch`, counts as a subrequest. **A request also has a hard
  cap of 32 Worker invocations, and each service-binding call counts toward it.** On Workers Paid
  the subrequest limit is 10,000 by default, so for web → gateway the cap that matters is 32, and
  it counts the whole chain: the page's own calls plus any Worker the gateway calls onward. The
  Overview makes 11 gateway calls (ceiling 12), so 12 invocations at least. That's fine, but
  budget.ts ceilings should stay well under 32, and one typed read instead of several is the
  direction.
- RPC is Cloudflare's recommended interface over HTTP for service bindings and Durable Objects
  (compatibility date 2024-04-03 or later). An RPC call's serialized payload is capped at 32 MiB.
  Return a ReadableStream for anything larger. A page read's payload is far under that.
- On a DO stub, each RPC method call is its own session and a billed request. Calls on an
  RpcTarget the method returns share that session. The runtime's automatic DO retries don't count
  toward the subrequest limit; only the first attempt does.
- `limits.subrequests` in the wrangler config sets a per-Worker cap, enforced only when deployed,
  never locally. It could be a production backstop for the owner's "small, fixed number" rule.
  budget.ts stays the local check.
- RPC cancellation: when the caller's context ends, the callee's RPC context is canceled too. A
  page read has nothing to keep past the response, so this needs no handling.

## New issue with no issues folder (pr-type, 2026-12-14)

What I found tracing it, before checking it on a real page:
- `repo.record` (RepoDetail) is the engine's `githost` flag in record_summary, and since projects
  are found by convention it's true for every repository that has a branch. It no longer means
  ".githost/ exists". New issue still gates on it, which now only skips an empty repository's read.
- The engine's summary has `issues: null` when the repository holds no project. So New issue
  offers a database issue there, and an issue file wherever there's a project. That's the
  model: an issue file lives in a project's issues/.
- Filing into a project with no issues/ folder yet works: POST …/conversations writes the file and
  the folder comes with it in the same commit. A web check proves it on the page: start a project,
  then file an issue into it. That landed with the Start a project follow-up.
- Left as is: New issue's `repo.record === true` gate is harmless now (empty repositories get a
  database issue, as before) but misnamed. It goes when web's record names are renamed after
  collab's API, and it can go with plat-web's typed page reads.

## An issue file's history (pr-type, 2026-12-14)

The issue file's page draws the gateway's file events (its last 50 commits, derived) between
its comments. One person's board moves and reorders, adjacent and within ten minutes, are one
row (`fileEntries` in apps/web/src/lib/entries.ts): "moved this from Todo to Doing, and
reordered it", "moved this 3 times, from Doing to Review". A comment between them ends a run,
so the conversation keeps its shape.

- The read gives events newest first, and commit times are whole seconds: moves made within
  one second must be reversed before the stable sort, or a run names the wrong end. The first
  frames showed "back to Doing" for a card that ended in Review.
- Where the history is cut (`events_earlier`), the page says so in a row above the oldest
  event, linking the file's history (EventNote).
- Not mine, seen in the frames: file comments render as plain text (`**bold**` shows its
  asterisks). The conversation read carries no comment HTML; the opening body is rendered from
  the file. Passed to collab-record.

Frames: frames/file-timeline/.

## The Code page's file list: each entry's last commit (pr-type, 2026-12-14)

What a reader gets from GitHub's file list, and ours lacks: for each entry, the last commit that
changed it (its headline, linked) and how long ago. It tells which parts are alive and which are
settled, and where to look for a change. Ours shows names and sizes.

It must come from one bounded engine read, never a `log?path=` per row (a folder of 40 entries
would be 40 subrequests). The engine has no such read today: `log` takes one path.

The ask (to platform-lead): an engine action `tree-commits`:
- In: `ref`, `path` (the folder, "" at the root).
- Walk first-parent history from `ref`, comparing the folder's tree in each commit with its
  parent's; each entry whose oid changed and isn't yet attributed takes that commit. Stop when
  every entry has one, or at a cap (commits walked, e.g. 2,000, or a time budget).
- Out: `{ entries: { [name]: { sha, headline, date } }, complete: boolean }`. Entries the cap
  didn't reach are absent, and the row shows nothing for them rather than guessing.
- One engine call from the page, so the Code page stays at its subrequest ceiling plus one.
  Cacheable by (folder tree oid, ref head), since the answer for a head never changes.

The row (frames/code-page/rows-mock.*, a mock): name, then the headline (muted, linked to the
commit, cut with an ellipsis), then the age at the right. At 390 the headline drops, and name
and age stay, as GitHub sets it. The size moves to the file's own page: ages say more in a list
than sizes do.

## Column heads (pr-type, 2026-12-14), projects/design/issues/projects-columns.md

Waiting on projects-ux's board to land, then built on their column component.
- Head row: color dot, name, count ("6", or "6 / 5" against a limit: attention when over, never
  danger), then one sum per number field the cards show ("Estimate 13"), none when they show none.
  Never `rank`: it's `type: number` but an order. Trailing: + and a "…" menu, on the cards' edge.
- The description is one muted, clamped line under the head.
- Menu: Set limit, Edit details (name, color, description) and Delete each write schema.yaml in
  one commit, only for those who may push to it (the Add column and Rename path).
- Hide is the view's concern, not the schema's: a URL parameter now, then a saved view's fields in
  views.yaml (views-ux). (design-head and lead, 2026-12-14.) The key: `hide=done,review` in the
  URL (state values, comma-separated), `hide: [done, review]` in views.yaml. Hiding only changes
  the URL, so the view shows its unsaved dot and the person saves it if they mean to; anyone can
  hide, not just writers (views-ux, DIRECTION.md §1).

### Column heads, built (pr-type, 2026-12-15): proposal/pr-type/column-heads on githost

On projects-ux's BoardColumns (main db8deec49). Frames: `projects/design/frames/column-heads/`.
- Schema: `x-columns` beside the state's enum, one line per column (`doing: {color: blue,
  description: …, limit: 3}`). JSON Schema ignores `x-` keywords, as `x-githost` already relies
  on. Rename carries a column's details; delete drops them. Read from the text the route rewrites,
  so the Repo DO's RPC didn't change.
- Colors are names, drawn as identities in their own OKLCH hues, never the status tokens: a red
  column isn't "danger".
- The menu is a Popover (forms belong in one, per its docs), each form a `<details name>` inside
  it, so one opens at a time with no JavaScript. Summaries there opt out of the disclosure
  chevron (components.css's list), so icons line up with Hide column's link.
- Delete: only an empty column and never the closed one. Moving its issues on delete (GitHub sends
  them to No Status) is a later step, if anyone wants it.
- Sums: cards show no number field but rank (an order), so none yet. When a card shows one, the
  head sums it, labeled.
- The name stays a bare text node in the heading: the web checks read `board-col-h"…>Todo `.
- WebKit's actionability check says `<html>` intercepts clicks on the "…" button though
  elementFromPoint is its icon; Chrome's real clicks work. Shots click by script in WebKit.

### Compare and the diff budget (pr-type, 2026-12-15): the plan

Asked by design-head (four states: placeholder, truncated lists, large diffs, too large) and
platform-lead (bounded read at the source, `Later` streaming at the body's end, fragment URLs; our
own component and script, no islands, no framework endpoints). One budget in the engine's shared
file diff, used by compare, commit and pull files:
- Inline: about 50 files, 3,000 lines or 2 MiB a response. A file past 500 changed lines or 4 MiB
  is omitted (sized from the object header, never loaded). Tree diff stops at cap+1. Per file:
  `omitted: budget | large | binary | generated` (lockfile names; .gitattributes only if one
  bounded read). One file's diff on its own: compare with `path=`.
- From plat-limits2's audit (row in their read-bounds notebook): commit stats only over what was
  diffed, flagged partial when filesTruncated; paged commit/pull files build only that page's
  patches; pull files stop at 3,000 changes with `truncated`; raw .diff/.patch sizes from headers;
  MCP compare reads through the same budget (tell plat-limits2 the field names).
- Engine 422 "Timeout:" becomes the "too large to show here" state, never an error page.
- Sizes: land-storage...hooks/pushed is 1,319 commits, 1,397 files, 15.8 MB of patch. main...
  hooks/pushed is 0 ahead, 448 behind, no files, yet 10 s in production: time gateway against
  engine, and the engine's object reads against its walk (work/cmp.sh); pack access goes to
  plat-pack through platform-lead.

## The diff budget, built (pr-type, 2026-12-15)

One `Budget` in the engine (`crates/engine/src/api.rs`, `budgeted` and `tree_changes`) serves compare,
a commit and a pull request's files. Every listed file keeps its header and counts. Patches come
inline for about the first 50 files, 3,000 changed lines or 2 MiB per response. A file past 500
changed lines, or with a side past 4 MiB (sized from the object header, never loaded), is `"large"`.
Binary files are `"binary"`, lockfiles are `"generated"`, and anything past the budget is `"budget"`.
A response reads at most 64 MiB of blobs; past that the counts are null. Only inline files are
highlighted, so highlighting spends from the same budget, and a test counts them at the cap. The
list stops at 3,000 changes (`totalFilesCapped`). Compare `path=` returns one file under
`Budget::one()`, where lockfiles come too. The raw `.diff` sizes sides from their headers and stops
listing at the file cap.

Measured locally on githost's own history, land-storage...hooks/pushed (1,319 commits, 1,397 files):
- The page went from 11.3 s to first byte and 29 MB to 0.57 s and 3 MB.
- The API with hl went from 5–10.8 s to 2.2 s cold and 0.28 s warm.
- 50 of 300 files are inline.

The web side:
- Diff says why each file is left out: "Large diff not shown · N lines changed · Load diff".
- "Load diff" is a plain link to compare's `?file=path`. Commit and PR Files link there too
  (parent...commit, base...head).
- `?commits=N` pages the commits.
- The file tree's sums say "in the 300 listed".
- Past the walk caps, the page says "This comparison is too large to show here." with
  `git diff base...head` in CloneUrl.

Frames: `frames/compare-budget/`.

Not yet:
- The `Later` placeholder and stream. With the budget the worst case is 0.6 s, so streaming is now
  for the cold engine, not the steady state.
- Load diff in place with script.
- Page 2's 250 commit rows weigh 1.8 MB: CommitTable is about 7 KB a row. Worth a look.

## Landed 2026-12-15 (pr-type)

- The diff budget and compare's states: githost main 65fe8252a (see "The diff budget, built"),
  signed by design-head with three fixes: one totals form, the file tree folded on a phone, the
  commits row on the card's edge. Main had refused one 100+ MB push since plat-d1's limit, so
  `work/cmp.sh` now pushes githost's history in first-parent steps.
- Code pages date a change by its commit: githost main 7993e13d5 (+ efcf31be7, 7e374f2f1).
  - Why the program repo read "today": rows used `pushedBy.at`, and the folder's latest was the
    newest push time among commits that all arrived in one push.
  - Now: committer date everywhere on the code pages, and the engine names `latest` in history
    order.
  - Commit page: "As the commit claims" (authored, committed when it differs) and "As the host
    recorded" (pushed by, when, verified).
  - No ref on the push line: a multi-ref push ties each commit to one of its ref-log rows, which
    can be a ref the commit isn't on. Naming it right needs the push to record the ref per commit.
- Next: the `Later` placeholder and stream for a cold engine, and Load diff in place.
