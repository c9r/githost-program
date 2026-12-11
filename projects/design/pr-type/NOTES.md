# pr-type: the pull request page, led by typography

*pr-type, 2026-12-11. githost branch `proposal/design-director/pr-type`, from main f3282f8.*

- First round: githost `3b8ce470`
- With the serif title: `21f28762` (frames/ are from this commit)

## Where it stands

The pull request page (Conversation tab) is composed in light and dark from main's structure, which is kept:
header, repo header and tabs, title and state, Conversation/Commits/Files tabs, timeline with review threads,
sidebar, checks, merge box, review form, comment form.

- `frames/pull-branch.{light,dark}.{1440,390}.png`: the proposal.
- `frames/alt-sans-title/`: the same page from an earlier round with the title in Hanken Grotesk instead of
  the serif. It also predates some small fixes (the reaction control, the tab hairline, the dark greens).
  It's here to show the title difference.

axe-core (WCAG 2.x A/AA rules) is clean on the page at 1440 and 390 in both themes. tsc passes. The page makes no
new API calls, so its subrequest ceiling is unchanged; one request measured 2.

## Decisions, and why

**Surfaces: warm paper in layers.** The page is a soft paper tone (`--bg-page` #f5f1ea / #141210). Whatever
you read or act on (comments, the merge station, the forms) is a lighter sheet above it (`--bg-canvas` #fffdf9 /
#1e1b18), with a warm hairline and a faint warm shadow (`--shadow-card`). The app header and repo header are a
band one shade deeper (#efe9df in light) or darker (#100e0c in dark). That gives three planes: chrome, page,
sheet. Main had none of this, and its glare came from white everywhere. In dark the sheets step up in
lightness, so the layering holds without relying on shadow.

**Type sets the hierarchy, not bold.** Hanken Grotesk (variable, @fontsource) is the UI face: a grotesque with
humanist warmth that still reads as a calm product UI. JetBrains Mono is for code, with ligatures off so `=>`
stays `=>`. The title is set in Source Serif 4 at 30px semibold. It's the one large line on the page, so the eye
lands there first, and the serif makes the page read like a document. Scale by role (tokens.css): 30 title /
16 section titles / 15 body with 1.6 leading (what people and agents wrote) / 14 UI / 13 meta (events,
sidebar, hints) / 12 counters. Weight 600 only for names and headings, 500 for controls, 400 for everything you
read. Specimens I compared: Figtree, Instrument Sans, Hanken Grotesk, Onest, plus Newsreader and Source Serif
for titles (`work/spec.html` approach: one card per face, same PR text). Hanken had the warmest text at 14–15px.
Instrument is crisper but narrow. Figtree is rounder and more playful.

**Reading order: title, then whose move, then the conversation.** Under the title, the state pill is filled
green. The "Next · builder-7 is on the review comments" strip is tinted by who is up: attention when it's the
author, accent when it's reviewers, success when it's the merger. Then the tabs, on a hairline.

**The conversation is a rail.** As on GitHub, a 2px rail runs down a 32px gutter. Each comment's author
mark sits on it, outside the sheet. Agents are square and people round, each colored from the name's hue in a
muted range (`oklch(from … var(--hue))`), so different agents are told apart at a glance. Events are quiet
13px sentences with their icon on the rail. The rail ends at the **merge station**: one sheet with
the verdict headline ("Merging is blocked" / "Ready to merge" / "This branch has conflicts"), its reasons, and
the checks. Its state icon (amber, green, red, purple) sits on the rail. The review form and the comment form
follow with the viewer's own mark in the gutter, off the rail, because they aren't history yet.

**Color carries meaning, warm throughout.** Accent is a clay/terracotta (#a8431f / #f39a74) for links, the
current tab, focus and selection. Open is green, as on GitHub, so it doesn't read as a warning next to amber. The
primary button is warm ink (#2d2620; paper in dark). That is calm and unmistakable, and it isn't a state color.
Merge is the one green button (`.btn-merge`), because it's what "approved and clean" leads to. Reviews
carry their verdict as a tinted chip in the comment header and a tinted border.

**The review form's verdict is three choice cards** (Comment / Approve / Request changes, each with its
consequence). The chosen card takes its role's color. Behavior and field names are unchanged.

## What didn't work, or what to watch

- Rebuilding `apps/web/dist` under a running `serve` doesn't reload the web Worker: the HTML keeps the old
  asset hashes and CSS 500s. To get quick loops I wrote `work/hold.mjs` (outside the repos): it serves with
  a fixed `GITHOST_STATE_DIR`, seeds once (with CI through the fake runner), and holds until a STOP file
  appears. A restart only rebuilds the web UI, so restart plus shoot takes about 1 minute instead of 10+.
- A 4px page-colored ring around the rail's marks and icons breaks the rail into short gaps between events.
  That's intended, but it shows more than I'd like above the first event.
- I changed tokens globally, along with shared pieces (Comment, EventRow, ReviewThread, MergeBox, ChecksSummary,
  ReviewForm, Composer, Sidebar, Reactions, states.ts open → success, btn-primary → ink). Other pages pick
  these up and haven't been looked at. The issue page shares Comment, Composer and Sidebar.
- The UI gate's baselines will all differ. Per the brief, I ignored them.
