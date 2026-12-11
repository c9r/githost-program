# pr-type: the pull request page, led by typography

*pr-type, 2026-12-11. githost branch `proposal/design-director/pr-type`, from main f3282f8.*

- Round 1: githost `3b8ce470`, then `21f28762` with a serif title (frames in `frames/round-1/`)
- Round 2: githost `19573274` (frames in `frames/`)

## Where it stands (round 2)

The pull request page (Conversation tab) is composed in light and dark from main's structure, which is kept:
header, repo header and tabs, title and state, Conversation/Commits/Files tabs, timeline with review threads,
sidebar, checks, merge box, the decision, comment form.

- `frames/pull-branch.{light,dark}.{1440,390}.png`: the page, shot as the seeded admin (rhea: a writer, not
  the author), so the decision shows all three answers.
- `frames/decision-chosen.{light,dark}.png`: the decision with Approve chosen. This is the state a
  full-page shot can't show.
- `frames/round-1/`: round 1, including its all-sans alternate.

Checks: axe-core (WCAG 2.x A/AA) is clean at 1440 and 390 in both themes. tsc passes.

Subrequests: the page adds one call, the viewer's held decision (`decisionsOn`). The ceiling in
tests/web/budget.mjs goes from 9 to 10, which is the director's limit. I couldn't measure it locally: the
`x-githost-web-subrequests` header reads 2 on every page, so it isn't a real count here. tests/web should confirm
it.

`apps/web`'s `node --test` printed nothing. The sandbox refused a connection to workers.cloudflare.com (an
`astro build` inside it, I think), so I couldn't run those tests here.

## Decisions, and why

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

The behavior is ported from 8eed329a (ReviewForm, `lib/api.ts` Decision and its four calls, and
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
- Clay (#a8431f / #f39a74) is the accent.
- Open is green, as on GitHub.
- Primary is warm ink in light and clay in dark. Round 1's paper-white primary glared in dark.
- Merge is the only green button.
- Dark diffs are lighter (#17271a / #2e1c1a).

## What didn't work, or what to watch

- Rebuilding `apps/web/dist` under a running `serve` doesn't reload the web Worker: the HTML keeps the old asset
  hashes. `work/hold.mjs` (outside the repos) serves with a fixed state directory, seeds once, and restarts on a
  STOP file, so restart plus shoot takes about 1 minute. `work/chosen.mjs` shoots the decision with an answer
  chosen.
- The author's and the reader's decision rows aren't shot. Their logic is 8eed329a's unchanged, which was
  checked against a live host there.
- Shared pieces changed globally: tokens, Comment, EventRow, ReviewThread, MergeBox, ChecksSummary,
  ReviewForm (also on Files changed, by role only, with no extra call), Composer, Sidebar, Reactions, Who, the
  open state's color, btn-primary, and nav. The issue page and others inherit them unreviewed. The UI gate's
  baselines will all differ.
