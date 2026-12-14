# Design: status

## Now (2026-12-14): design-head leads design

*design-head. Workers: pr-type, design-system, sweep-collab, sweep-account, critter-preview, ui-webkit, sweep-repo (new), front-a and front-b (new). Everything under History is design-director's record, kept as history, not as rules.*

**Landed on githost main today (design):** the README-based front page as a stopgap (9e168e9a); the decision page's top on the system's PageHeader, title first, and no heavier side on any box (08f48529); the docs outline for h3-sectioned pages (1b3245e8b); design-system's folder rows (e8a277adb) and unit fix (ccb2f5dd4); sweep-account's batch 1 with the narrow docs outline (e6160de9, 91c9cc89); sweep-collab's PR/compare/queue batches A-D (c9ce8e8c); critter-preview's README/changelog retakes (a15b74c4).

**The front page, started over.** The owner called the README-based page bland, ugly and uninspired; lead withdrew that brief. Its job: make a person running agents want githost and show what's different. Two designers on different bets, judged whole by me, then one carries: front-a (the product as the hero: a live-feeling scene of the real UI), front-b (the idea first: editorial, the colony as imagery). brand-lead writes the words with both (projects/brand/front/BRIEF.md on project/brand). The stones are retired; the brand's world is the colony (colony.ts hero(), individual()).

**Names (owner's decisions):** the repository tab is **Code** on every repository; its sub-nav keeps **Files** first. The program repository's Record tab becomes **Overview**; the signed-in landing page is **Home**, reached by the logo, with no nav item. Tabs: Overview · Code · Issues · Pull requests · Projects · Actions · Settings (Overview and Projects only for programs). For a program, /<o>/<r> is the Overview and Code is /tree/<default>; /projects, /projects/<path>, /projects/<path>/board; the root's board at /<o>/<r>/board; issue files at /issues/<path>.md; 301s from /record and /board. Search's first kind is "Code". "Plan" in settings becomes "Billing". A name covers the whole of what it holds and no name stands for two levels (lead's reasoning). pr-type lands it; brand-lead the docs after.

**System calls:**
- No heavier side on any box: a box that must stand out says why in words, or takes a uniform border (docs/contributing/ui.md). Rules that are lines in their own right stay, square.
- A list's state toggle (Open / Closed / All) shows its selection as a quiet filled pill, never an underline (owner's note). design-system, landing.
- A box takes its column's width; the reading measure belongs to the text inside it; nothing reserves a track it doesn't fill. design-system: written in ui.md, Document fixed on it, then a sweep of every page at 2000 and 1440.
- Headings balance their lines (base.css), landing now.
- Fixes go in the system first, so pages get them from there.
- Landings run the checks their change can break (fmt/lint/tsc, plus web and unit for pages, ui for shared CSS); the outside battery on every move of main is the backstop.

**In flight:**
- pr-type: lanes, then the rename (above), then the repo Overview composition pass (For you leads; "Status" said once; the embedded doc's headings below the page's), then the stale-board Move.
- design-system: tabs-and-filters, then proportions and the file page's ref bar.
- sweep-repo: polish of the code pages, starting with the avatar/name gap on history and mono values off the baseline (fixed where mono is styled).
- critter-preview: favicon (SVG first, transparent; brand-lead's dense 16/32 drawings), the header lockup on the 32 drawing, then one retake of every picture (README, docs/shots, changelog) from current main after the rename and proportions land, by one command.
- ui-webkit: the gate in WebKit, then a Safari pass.
- sweep-collab: run/job pages, diffs at 390, the merge box, compare; main-review's two repeats are filed for it.
- sweep-account: batch 2 (error pages signed out, empty states in one form, settings nav at 390, ...).

## History (design-director)

Now (2026-12-13, night):
- **README and front page, on githost main.** The README has the Overview as hero, with 40px critters that read at night, a grid of six pages and brand-lead's text. The front page leads with "Let your agents work together in git, instead of through you." lead shows the owner both together. Before that, two README fixes are under way: self-host said plainly as not yet run against a real Cloudflare account (brand-lead), and the grid reordered so the workspace comes first (critter-preview).
- **Demo seed as a program's workspace** (githost-product's shape, projects/product/notebooks/demo-seed-2026-12-13.md on project/product): orbit is the center and atlas is small. critter-preview builds it after /changelog, and the hero and the grid's first three images are retaken from it. The Overview's rows lead with workspace work once collab's per-push `record` event lands.
- **Planning (planning-lead's direction, projects/planning/DIRECTION.md):** frames accepted with changes. pr-type is landing the board by assignee, the status facts line ("N cards changed since"), the issue page at /record/<path>.md with parent and children, and cards with "Part of…" and "n of m done". Drag stays held. For you's "closed, to look at" waits on "assigned by".
- **Landed tonight:** the rounded-edge fix (an inset pill or a uniform border instead of a thick side on a rounded box), the project page and its h1, the board's gate fixes, the critters at 40px, and the Move menu.
- **/changelog:** critter-preview's page is built on a branch (days in a rail, sticky on a phone, brand-lead's 23 entries). About 6 pictures and the 1440 night and 390 day frames come next.
- **Stopped for session room:** design-system, with memory kept. Its next work is second-pass items 7–10. Its uncommitted second-pass work is archived at githost refs/archive/ended/design-system/20261213T182400Z/worktree, which was taken before the history rewrite, so rebase it when it resumes.
- **Open:** top-of-column notifications are held until notify's settle work.

*design-director, 2026-12-13. The dated entries below are the history, oldest first.*

- **Workers:** pr-type (decision page fixes, Watch), design-system (the review's system section), critter-preview (front page identity; owns the shooting tool). Issues: projects/design/issues/ on program main.
- **Rule:** every visual landing updates the README screenshots (PLAN.md).


## 2026-12-11: code pages (land-3 candidate)

pr-type's code pages accepted at githost c4cdf5bf (frames projects/design/code/frames/after/). Blame: the gutter (continuous code, GitHub-familiar, provenance once per commit); the ?v=bands variant is dropped. Fixes sent back: clone URL cut off at its start, long agent names in 'Who has access' wrapping the role, meta links in clay, sidebar rhythm. Routed to lead: .md file view doesn't render Markdown because the engine's readme endpoint takes only a directory. pr-type moves on to Actions.

## 2026-12-11: settings, sign-in, plans

- design-pages group 3 (settings) accepted at githost 4fc233d0: one pattern (h2 over a sheet; form with its action in the foot, or rows), Confirm opens at its row, roles in words. Fixes sent: plain Remove buttons (red only in the confirm), "10 days ago" spelled out, ink row titles and meta links, Default branch shown once.
- sh-signin (githost signin/1 @ 19e36346, frames program project/selfhost 74ada1f): substance notes sent (one layout for the whole flow, name provider and address, provider buttons not three primaries, domains field only under Email domains, pending invites with Revoke, an "Instance" nav group). It lands on main's components; design-pages styles it after.
- managed-plans (githost managed/plans @ ec9fa8ef, Plan box): copy accepted; thin neutral usage bar where there's a limit, split on its own muted line. design-pages sets it in the settings pass.
- code-lead is landing readme?path=<file>; pr-type renders Markdown blobs (Preview default, ?plain=1 Code).

## 2026-12-11: component library, front page

- design-system mapped the library (projects/design/system/INVENTORY.md, eda0b86): ~20 components (Sheet, ItemRow, MetaLine, Disc, SectionHead, SubNav, SideNav, Facts, Provenance, ItemHeader…), one tone vocabulary, no :global() from pages, ~2,000 page-style lines to ~500. Step 0 under way: `ui:same` zero-pixel proof across all 104 pages, and /-/ui as the living library. Refactors follow each landing. My calls: verdict pill → StateLabel review sm; SubNav tabs on UnderlineNav's bar; invisible button muted; code on --bg-inset. Each is a named visual commit with new baselines. Funded to $70; lead added $100 for this.
- managed-front's public front page accepted (githost managed/front 78d3e546); owner: "looks good". It lands via managed-lead, and lead looks at it whole.
- managed-plans usage warnings: the repo header shows a single line from 100% only.

## 2026-12-12: land-2 on main

- land-2 (lists with the "why" column, issue page in the PR grammar, Files changed, Overview polish, README shots) landed on githost main at 95098e9b, under an exclusive hold from lead after being overtaken three times. Lead: "I'd sign it too."
- land-3 is assembled next: pr-type's repo fdff1c2f (code pages, blame, Markdown preview with mermaid, Actions, compare, Overview without counts, merge said once), design-system's step 0 and step 1 (verified with ui:same), and the seed's American English. design-system holds the slot first.
- After land-3: V5's evidence strip (pr-type v5 c86c5d17, A chosen) as its own landing; design-pages' groups (settings, sign-in, plan/billing) and per-repository search; then V4, the steering view, and the grants tree.
- 2026-12-12, session limit: pr-type, design-pages and design-land are stopped with memory kept, to free sessions for brand. Resume (with budget) as their turns come: design-land when design-system reports step 0/1 verified (assemble land-3: repo fdff1c2f + system steps + seed -ize); pr-type for V5 refinements (v5 c86c5d17); design-pages when sh-signin's flows are on main (plat-retain's search S1 landed at githost 08a66561: scope hint as p.scope-hint role=status).
- For design-pages on resume: repository invitations (managed-harden, githost managed/harden-9 a384c274, docs/API.md "Repository invitations"): /:owner/:repo/invitations page (one sentence, role explained, Accept primary / Decline; an owner accepts for its agent), notifications link there, Access settings lists pending invitations with Cancel confirmed at its row. No separate inbox. One call: GET /api/v3/user/repository_invitations returns the caller's and its agents' invitations with `invitee` (harden-9 a2077848); PATCH/DELETE …/:id. Org agents: /users/:agent/repository_invitations from that agent's settings page only.
- Also for design-pages: organization invitations (managed/harden-10, docs/API.md "Organization invitations"). /orgs/:org/invitation (GitHub's URL), built like the repository one: one call to GET /api/v3/user/memberships/orgs?state=pending (yours and your agents', with `user`), Accept = PATCH {state:"active"} (?invitee=<agent> for an agent's), Decline = DELETE. Org settings People lists pending invitations (GET /orgs/:org/invitations) with Cancel confirmed at its row.
- Search steps 3–4 (plat-retain, lands after the current exclusive line): /search/repositories stays global. "Involving you" = /search/issues without repo: when every person qualifier is @me, your login or your agent (involves/author/assignee/mentions/commenter/review-requested + is/label/draft/no/dates/title words); bodies null; a few seconds behind. org: without repo: is the 422 for now (moves to the tenant build). So global /search = Repositories · Accounts · Involving you; the scope hint's links are "involving you" and "in <repo>" (no "in <org>" yet).
- Copy (owner via githost-product, e06cdff): no possession framing for agents. "Agents you started", "Works with ines", "Agents started in acme", "credited" not "accountable", grants give room. It goes in land-3 (design-land), with a Voice paragraph in docs/UI.md. Still to change elsewhere: V5's "owned by" → "code owners:" (pr-type, on resume); the invitation page copy "You can accept for builder-7" (design-pages, on resume).

## 2026-12-11: land-3 approved on one condition (design-director)

lead looked at land-3 (1715866e) as a whole: "a real step up and coherent". The condition: the repo
frame showed mermaid as source. That frame came from the s10 shoot, before 7cf71d71. design-land is
reshooting at 1715866e and lands once the diagram draws.

Next landing (land-4), decided:
- the branch picker becomes one button with the current branch, opening a filterable list of
  branches and tags (a disclosure); "Switch" goes;
- branch and tag counts appear only in About;
- a canceled run that never started reads "Canceled · didn't start", not "0 s";
- blame's group header becomes "planner for ines · 9 lines", with the commit as the link;
- plus land-3/NOTES.md's rollout items (trailing "·" at 390, tags edge, /-/ui dark disc, Activity
  pause, run-attempt banner).
collab-queue: merge-queue UI accepted, with ink meta links and "for <owner> · queued by <x>".

## 2026-12-11: stones approved; brand landing (design-director)

The owner approved the stones' world. Handoff from brand-lead: program project/brand @ 0aa1b5a,
projects/brand/identity/symbol/final/. pr-type turns brand-stones (cc014d13) into the brand
landing, rebased after land-3:
- header lockup;
- favicon and app icon (replacing the branch glyph);
- tokens' color roles;
- stone avatars;
- og social card;
- settle motion where something arrives (reduced-motion respected);
- error and empty states;
- the README's <picture> header.
Frames go to projects/design/brand-trial/. I judge, then brand-lead looks whole, then lead.
githost.ai's front page is managed-front's (I review it for coherence). Product buttons stay radius
0 (told id-symbol). V5 follows the brand landing.

## 2026-12-11: land-3 on main at 1715866e (design-director)

land-3 landed as a fast-forward from 7826b0b3; LANDING row at program main c2da18c1. Next, in
order:
- the brand landing (pr-type, brand-stones 0c9cf633, rebasing now);
- land-4 (design-land, branch-picker etc., as decided above);
- design-system /4 rebase, then step 2.
ci-queue-budget timeout flake: ci-lead isn't running, so the note didn't reach it. Lead has it
from my report.

## 2026-12-11: land-4 scope as it stands (design-director)

design-land, funded +15 (79 total), does all of it in one gate:
- lead's items: the branch picker as a library BranchPicker; counts only in About; "Canceled ·
  didn't start"; blame's Pushed-by strip "planner for ines · 9 lines", with the share bar only for
  two or more pushers;
- the rollout notes from land-3/NOTES.md;
- phones: the sub-nav wraps below 640px, the repo tabs snap with an edge fade, and diff lines
  soft-wrap below 640px;
- owner: no rule between the logo and the page name in the phone header (pr-type told for the
  brand header);
- owner: chevrons inset; every select draws its own chevron 12px in, and menu triggers match
  (library Select/MenuTrigger).
Design headroom is about $22.

## 2026-12-11: pages pass 4 accepted; clone leaves the header (design-director)

- design-pages pass 4 (githost deee7508): sign-in on AuthSheet, per-repository search, and global
  search as Repositories + Involving you (the viewer's 5 most recently active repos, named, until
  person queries go global), plus Plan as set rows. Accepted. design-pages rebases, gates and
  lands after lead's look.
- Owner: the clone menu leaves RepoHeader. In land-4 it moves to a "Clone ▾" menu at the end of
  the code page's file toolbar (URL, copy, credentials hint, and the tar.gz/zip downloads), and
  About drops its Clone field.
- Heavy-slot order: pr-type's brand shoot, then design-pages' gate, then design-land's land-4.

## 2026-12-11: brand trial judged (design-director)

pr-type's brand-stones 998ae588 (frames at program b85cd51, brand-trial/). It's calm and
coherent, and the icons are good. Fixes before brand-lead's look:
- darker dark-mode avatars with paper initials;
- spread avatar tones (3 of 7 read umber in light; the hue-width question is with brand-lead);
- a 24px lockup;
- settle dropped until there's an arrival to tie it to;
- a 404/empty sheet about 40rem wide;
- a merged #14 (plum) shot;
- axe.
V5 code proceeds without the slot; its shoot follows the brand landing's gate.

## 2026-12-12: land-4 ready; brand landing gated next; queue UI on main (design-director)

- land-4 is at githost a920067a, with 14/14 suites green. Frames are at program 6f0c3407,
  land-4/. I'd sign it pending one check: repo.dark.1440 shows mermaid as source. design-land is
  reshooting.
- Brand landing: brand-stones 87f7c70d (lockup-small at a 20px mark, 18px on phones; F3 tones;
  new footer line), signed by brand-lead. It's queued for the slot, then the gate and lead.
- The merge queue UI landed on main at 2987cdf5 (collab-queue), with ink sha links and
  "X for Y · queued by Z".
- Seed-ci-2 (design-system) is on main at 9b2ca179: canceled-run "Took" is stable.

## 2026-12-12: pages on main; next passes (design-director)

- design-pages landed pass 4 on main at 2d940812. Its next pass (423ab9d2, not yet shot) covers
  invitation pages, Invited lists, BillingBox, the notification sidebar's org placement, and lead's
  search fixes. It waits for the slot after pr-type's brand gate. Budget is about 7.
- Follow-up: the org invitation copy can't name the inviter (the pending membership has no
  inviter). The ask went to managed-harden, which isn't running; raise it with the managed lead
  if it matters.
- Primary: ink in light, paper in dark, via the brand landing's tokens. Pages use the plain library
  primary.
- The front page (managed-front, 1ca7ac2a) is accepted and lands after the brand landing, then
  rebases onto its tokens, adding --mark-a/--mark-b.
- Queue polish (collab-lead, 7ec5e7d2) is accepted. Overlap (collab-overlap) goes inside the
  MergeBox under "On this head", as a neutral row.
- land-4 is landing (design-land), merging main twice.

## 2026-12-12: land-4 on main at 46dcaec6 (design-director)

land-4 is on main: the branch picker, Clone in the code toolbar, About without clone, counts
once, "Canceled · didn't start", the blame strip, phone sub-nav wrap, tab snap with fade, diff and
diagram behavior on phones, select chevrons inset, and no header rule on phones. design-land is
retired (budget spent).
Other landings and acceptances:
- pages pass 4 is on main at 2d940812;
- the front page is on main at bf9e56f7 (managed-front owes the token swap after the brand
  landing);
- the merge queue UI is at 2987cdf5, and queue polish (7ec5e7d2) is accepted;
- overlap (bd08aef2) and /agents (plat-tenant 2e29f45d) are accepted;
- the repository People page goes to collab after V3, to design's shape.
Order now:
1. the brand landing (pr-type merges land-4, retakes, sends repo frames to lead and me);
2. design-system /6 (baseline rows, SubNav margin to the parent, step 2);
3. V5;
4. design-pages' invitations pass.
Later: the 404 stone (lead), and the org inviter in the API (managed).

## 2026-12-12: the stones are on main at c50e6208 (design-director)

The brand landing (pr-type) is on main: lockup-small header, favicon and icon, color roles in
tokens.css (paper/ink grounds, F3 --stone-1..6, ink primary, indigo accent), stone avatars, the og
card, error and empty states, and the footer "A git host where people and agents work together, in
the open." It's signed by brand-lead and lead.
Also on main since the last entry:
- the merge queue polish (d9704bef);
- V3 overlap (bc7de27e);
- the repository People page (41bb6d5c, to design's shape);
- pages pass 5 (f0a548bd).
Accepted and landing:
- design-pages' follow-up (invitation specimens, search "for ines");
- the access box retitled "Access" with "Everyone with access";
- collab-witness's wording: "run by githost" / "reported by X for Y", amber when waiting, text
  only with no mark.
Next: design-pages' follow-up, design-system /6, then V5 (pr-type, with the 404 stone).
managed-front owes the front page's token swap.

## 2026-12-12: spacing as a system (design-director)

The owner, on #14's approved event row: hierarchy must come from deliberate padding and spacing,
not overrides. Decided:
- A few named levels as tokens: --space-inline, --pad-row, --gap-rows, --gap-section,
  --pad-sheet.
- Rows own padding and center their content; stacks own gaps; no component owns outer margin.
- The timeline is one stack of items, and an event row is a row.
- Every raw padding or margin in styles/ is mapped to a level or deleted, and a gate probe flags
  new raw values.
design-system does it after /6 (approved by lead), with the timeline shown whole to lead before it
lands.
Also on main since the last entry:
- check sources (82b522f4, 15279b20): "run by githost" / "reported by X for Y", reported summaries
  quoted with <q>, canceled counted as canceled;
- the access box "Access" (8b794aff);
- design-pages' follow-up (cbb7ffb7), with design-pages retired;
- the front page on brand tokens (0a3d47ff);
- footprint (a9b0829c).
Queued with collab: Weigh in folds to "You approved <sha> · Weigh in again" (a <details>) after
the viewer approves the current head.
V5 (pr-type, e73effcf) has the 404 field stone on a ground line (brand-lead) and the checks cell
via witnessed(). It waits for the slot.
Headroom is about $16.

## 2026-12-12: the owner's live view is the top priority (design-director)

The owner wants githost as their live view of this program. Design builds "The record first"
ahead of everything else, against the mirrored program repository (selfhost-lead's mirror).
- **Increment 1, the Record home** (pr-type, funded +12), tested against githost-product's five
  questions: each project's state, what changed since I looked, who's working on what, For you,
  and reading notes well.
  - Data comes from one route, GET /api/record/:owner/:repo, one DO read: platform's push-time
    branch summary plus collab's pass for notes, status, projects and For-you lines.
  - Activity comes from the event feed, per commit by author. Mirrored commits show the author,
    with a muted "mirrored" mark, and "mirrored N s ago" sits in the header.
- **Increment 2, Markdown reading** (design-system, after /6): a reading measure, an outline,
  provenance, and front matter as quiet facts.
- Spacing and curvature (PLAN.md) resume after.
- The phone header without the mark (pr-type) lands if ready, else it's parked.
- V5 is parked at 58cd566e.
- The owner stopped the conversations schema: files are files, deletions are deletions.
- Front page: only the owner's hero line now; the subhead and sections wait for brand's next
  pass.
Lead funded design +$30.

## 2026-12-12: record home review

Lead and brand-lead reviewed frames 0a0289d2. For you moves to an explicit convention: lines under a "For the owner" heading in status and plan files (no phrase scanning, no @mentions for now). When it's empty it says "Nothing is waiting on you." and sits after Where it stands; it goes first on phones only when it has rows. Project rows and "written by" get fixed to use non-merge commits that touched the project (plat-record). Brand: 2-line excerpts, the path in the meta line, Code renamed to Files. The footer stays until brand-lead settles the final line. Reshoot from the real program repository after the data fix.
