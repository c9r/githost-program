# githost's UI as a component library: the inventory

*design-system, 2026-12-11. Read at githost main `94e1da76`, land-2 `7f4a5b2d`, repo `4022fd78`
(land-2 + code pages + Actions), pages `c9f65676` (land-2 + account, search, sign-in, errors,
settings). I read every `<style>` block and stylesheet on those four trees, plus the design
project's accepted frames (pages/frames/group-1..3, lists/frames, code/frames/after). Nothing in
githost changed.*

## What I found, in brief

1. **The new design already has a library in it, written out by hand on every page.** The pages
   branch adds ~1,000 lines of page CSS (page styles total 992 lines on main, 2,012 on pages),
   and most of it is the same five things declared again under a new prefix: a **sheet** (border,
   canvas, `--shadow-card`: 38 declarations across the branches), a **row** in that sheet (gutter
   · main · side grid, `--card-pad`, hairline between: 17 copies), a **meta line** (13px muted,
   24px tall, `·` separators: 12 copies), an **ink link with a hairline underline** (19 copies),
   and a **state disc** (a toned 28–44px circle: 9 copies, 6 tone vocabularies). Naming those
   five, with real variants, absorbs roughly half of all page CSS.
2. **The pages reach into components to restyle them** (`:global(...)` in pages and layouts: 23
   on main, 45 on pages). Almost every reach-in is a missing variant: SubNav as tabs in a sheet
   head (twice, identically), StateLabel without its pill (three times), Blankslate without its
   border, an Oid that's quiet, a muted invisible button.
3. **Components style themselves in scope, so the content pages slot into them can't use their
   styles**, and the pages copy them: the PR page and the issue page each re-declare Sidebar's
   `.side-sec`/`.side-h`/`.side-list`, and the conversation rail; the issue page copies
   PullHeader's whole title grid. Scoped style is right for a component's insides, wrong for
   anything a page composes with.
4. **Two of everything that does the same job:** Box (no lift) and the sheets (lift); `.disc` and
   six private discs; Blankslate and five empty states; SettingsLayout's nav and notifications'
   nav; three "see all" link styles (the lead asked for one in land-2); two file-status bars
   (8px and 9px); three code surfaces (`--bg-inset` as documented, and `--bg-subtle` in Body,
   Mermaid and the commit message).
5. **/-/ui shows the system of before milestone 1.** It's untouched on all three branches and
   has none of ListSheet/ListRow, NextBand, the conversation, set rows, the new Confirm, ErrorState
   or the activity feed, and it shows one theme at a time.
6. **Only 9 pages have pixel baselines** (ui, needs-you, pull, pull-files, code, pulls, actions,
   notifications, settings) of the 104 in `scripts/ui-pages.mjs`. A refactor of agents, repos,
   search, activity, the code pages or settings/access can't currently prove it moved nothing.
   That proof is the first thing to build (Order of work, step 0).

My recommendation: a library of about 20 named components and 4 layout primitives (below), CSS
for the shared ones in one file per component under `styles/components/`, typed Astro components
that emit the variant classes, one tone vocabulary taken from the tokens' role names, and a rule
that a page never `:global()`s into a component: if it needs to, the library is missing a
variant. Then refactor page by page behind each landing, each refactor proving zero changed
pixels on every page it touches.

## The numbers

Non-blank lines inside `<style>` blocks (pages, layouts and components), by tree:

| tree | style lines | files with `<style>` | components.css | content.css |
|---|---|---|---|---|
| main `94e1da76` | 992 | 59 | 1,079 | 400 |
| land-2 `7f4a5b2d` | 1,106 | 62 | 1,079 | 400 |
| repo `4022fd78` | 1,235 | 67 | 1,079 (+ shell.css code-nav) | 400 |
| pages `c9f65676` | 2,012 | 69 | 1,324 (+ set-*, Confirm) | 589 (+ activity feed) |

Largest page styles at each branch head: notifications 213, agents 155, repos 146,
SettingsLayout 94, activity 86, ProfileLayout 85, search 73, run 72, Overview 69, job 65,
tokens 61, PR page 60, ErrorState 58.

## Principles for the library

- **A variant, not an override.** A page that needs a component to look different asks for a
  variant by prop; the component owns every look it has. A page's `<style>` keeps only its own
  composition (its grid, what's unique to it), and each remaining line is a judgment someone made.
- **Where CSS lives.** Anything a page, an island or another component composes with is global,
  one file per component (`styles/components/sheet.css`, `row.css`, …, imported in order by
  global.css; splitting components.css also ends the merge conflicts at its tail). A component's
  insides that nothing else touches stay in its scoped `<style>` (ReviewForm's choice grid,
  Reactions' picker). React islands can only use global classes (ActivityFeed already moved its
  styles to content.css for this reason).
- **One tone vocabulary,** the tokens' roles: `neutral accent open success danger done
  attention`. Today the same idea is spelled `tone-bad/tone-wait`, `lr-open/lr-done/lr-closed`,
  `next-author/next-bad/next-reviewers/next-merger`, `.ok/.bad/.wait`,
  `checks-success/failure/in_progress`, `jc-success/danger`, `verdict-success/danger`,
  `station-icon.tone-*`. Domain words map to tones in TypeScript (`states.ts` for states; a
  `nextTone()` beside it for whose-move), never in CSS.
- **Tokens only.** Page styles today use six token names that don't exist (`--fs-md`, `--fs-lg`,
  `--fw-regular`, and fallbacks that disagree with the real values: `--space-7, 3rem` is 2.5rem,
  `--space-8, 2.5rem` is 3rem, `--control-sm, 2rem` is 1.75rem) and one raw color (the PR page's
  attention station icon, `light-dark(#b0700f, #b07a24)`, which wants a `--bg-attention-emphasis`).

## The components

Each: what it is · variants and states · pages · what it absorbs (selectors and approximate
non-blank lines at the branch heads) · decision. "New" means it exists today only as copies.

### Surfaces

**Sheet** (new; replaces Box) · the surface everything sits on: hairline, canvas, `--shadow-card`,
square. Parts: `SheetHead` (subtle band: title, quiet count, right side for actions or tabs;
`compact` when it holds tabs), `SheetBody` (`--card-pad`), `SheetRows` (a list of ItemRows),
`SheetFoot` (subtle band, actions right, an optional note left), `SheetEmpty`. Variants: `tone`
(an edge mixed ~30% toward a role: Overview's ready card, the merge station, a comment's verdict),
`danger` (the Danger zone, Confirm), `firm` (ReviewForm's ink edge), `flush` (no shadow, inside
another sheet), `quiet` (no lift: the old Box, kept only if a page is judged to need it).
- Pages: nearly all of them.
- Absorbs: `set-sheet/set-body/set-foot/set-empty/set-add` (components.css on pages, ~70 lines,
  become Sheet parts plus the settings Row), `lsheet/lsheet-head` (ListSheet), `sr-sheet/sr-head`
  (search), `nt-group/nt-group-head` (notifications), `ag-sheet` (agents), `rp-sheet` (repos),
  `ov-sheet/ov-card` (Overview), `oi-sheet` (orgs), `op-sheet` (org people), `pf-creds/pf-stats`
  frame (agent profile), `.feed/.feed-head/.feed-empty` (content.css), `ftree/ftree-head` (Files
  changed), `ct-list` (CommitTable), `ch-card` (commit), `profile-card` (ProfileLayout),
  `signin-sheet`, `nr-sheet` (new repository), `.err` (ErrorState), `station-card` (PR page),
  `.side` (Sidebar), `.comment`, `.composer`, `.merge-box`, `.review-form` frame, `.confirm`
  frame, `.job-card` and the job page's step stack, `.box/.panel/.list/.table-wrap/.blankslate`
  frames. About 180 lines.
- Decision: **Sheet over Box.** Box is main's older surface (no lift, header on subtle, `.box-row`
  flex rows); every page composed since milestone 1 uses a lifted sheet. Box becomes Sheet with
  `.box`/`.panel` kept as aliases until the code pages and Actions (their last users) land, then
  removed. The lift on those pages is a pixel change, so it rides land-3, not a refactor.

### Rows and lines

**ItemRow** (new) · one item in a sheet: `lead · main · side` grid, hairline between rows. Parts:
`.item-title` (the row's name or title: body size, medium, ink, clay and underlined on hover, as
base.css documents), `.item-meta` (a MetaLine), `.item-side`. Variants: `lead` none / icon
(1.25rem, muted) / mark (2rem identity) / disc (2rem state disc); `density` default (12px) /
roomy (16px: agents, repos, settings, orgs); side aligned top / center; states `unread` (the
clay bar at the edge, notifications), `muted` (revoked agent, dead token), hover tint (lists
only). On phones the side drops under main at 34rem.
- Pages: notifications, agents, repos, search (repos, commits), Overview (agents, in motion),
  orgs, org people, agent profile, every settings set, commits, the activity feed, PR files tree.
- Absorbs: `.thread/.nt-kind/.nt-body/.title/.actions` (notifications ~60), `ag-row/ag-body/
  ag-who/ag-name/ag-side/ag-last/ag-since` (~60), `rp-row/rp-icon/rp-body/rp-title/rp-side/
  rp-open/rp-none` (~55), `sr-hit/sr-icon/sr-body/sr-title/sr-side` (~10), `ov-agent*/ov-row*/
  ov-title` (~20), `oi-row/oi-body/oi-name` (~6), `op-row/op-name` (~6), `pf-creds li/pf-cred-*`
  (~8), `set-row/set-row-main/set-row-h/set-row-d/set-row-side/set-who/set-icon/set-name/set-kind`
  (~70 in components.css), `ct-row/ct-main/ct-subj/ct-side` (~8), `.fe/.fe-mark/.fe-main/.fe-when`
  (~25 in content.css), `act-who li` (~6), `.box-row*` (~50 in components.css, once Box goes).
  About 330 lines.
- Decision: settings' `set-*` rows are the most complete version (mark or icon, name, kind, a
  meta line, controls right, phone indent under the name); the library takes their shape and
  names it for everyone.

**ListSheet / ListRow** (land-2; keep, rebuild on the above) · the pull request and issue lists:
a Sheet whose rows are a CSS subgrid so the why and side columns align and scan. ListRow is
ItemRow's `columns` variant (state disc, title + meta, why, people/comments); it stays a domain
component because of the four aligned columns. Variants: kind pull / issue; why tones (from the
Next band's map); `mine` (the viewer's own move, medium). Pages: pulls, issues, cross-repo
/pulls (still on the old box rows: `pull-title/row-status/.wait`, 7 lines), search's
issue/PR results (`sr-list`, which copies ListSheet's grid template and its meta links).
Absorbs its own `lr-state/lr-open…` (→ Disc), `lr-meta` links (→ MetaLine), `lsheet-tabs`
(→ SubNav tabs), `lsheet-empty` (→ Blankslate inline). From ~58 lines to ~20.

**MetaLine** (new) · the line under a title: 13px, muted, 24px tall (so its names and links are
24px targets), items separated by a quiet `·`. Links in it are **ink links**: ink at regular
weight, hairline underline in `--border-default`, clay with a full underline on hover and focus.
Names keep Who's medium weight. Variants: `size` meta (13) / ui (14: the PR and issue header's
"opened by" line); `nowrap` (clips instead of wrapping: blame gutter, CommitTable). An
`.ink-links` class gives the same links to a sentence at reading size (the feed's act, the Next
band, Overview's why).
- Pages: nearly all list-like pages; the PR and issue headers; FileHead; MergeBox and checks rows.
- Absorbs: `.meta/.nt-dot` (notifications), `ag-access/ag-dot/ag-for/ag-last a`, `rp-meta/
  rp-dot`, `sr-meta/sr-dot/sr-list .lr-meta a`, `ov-meta/ov-for a/ov-latest a/ov-why a` (the
  Overview's 2 long selector lists), `lr-meta`, `oi-meta`, `.cw` (CommitWho's separators),
  `bl-meta/bl-dot` (blame), `fe-meta/.fe-line a`, `set-row-d a`, `act-for a`, `next-line a`,
  repo home's `filesbar a`, `run-path`, `pull-meta/issue-meta`, `fh-meta`, `mb-row-d`,
  `checks-req-d`, `box-row-meta`. About 130 lines, and base.css's conditional rule
  (`:where(table, aside, .list…) :is(.muted, .small, .hint) a`), which only works where a page
  happens to use those wrappers, which is why it was copied 19 times.

**Provenance** (repo branch's CommitWho; promote) · who pushed a thing, as githost saw it: the
pusher's mark and name, *for* whom it acts, the claim (*authored by*), the time, the session.
Variants: `inline` (in a MetaLine: commits, PR commits, Overview's latest, the feed),
`gutter` (blame: one line, nowrap, clipped), `stacked` (the commit page's card, the claims on
their own quieter line). Absorbs `cw-*` (10), blame's `bl-who/bl-for/bl-claim` (~5), the commit
page's `ch-who/ch-claim/ch-note` (~5), `.people-for` (twice), Who's `who-for`. Session stays its
own small component inside it.

**SectionHead** (new) · a section's head above its sheet: h2, a quiet count after it, one line
of description under it, and at its right one **see-all link** or the section's actions.
Variants: `size` lg (20px: the Overview's and agents index's sections) / md (16px: settings,
profiles, sidebars, new repository's next steps); `icon` (the commits page's day heads).
- Absorbs: `ov-sec-head/ov-n/ov-sub/ov-more/ov-sec-acts`, `ag-h/ag-n`, `rp-recent-head/rp-more`,
  `set-sec/set-head/set-sub/set-count`, `pf-head/pf-sub/pf-more`, `act-h/act-sub`,
  `org-agents-head`, `ct-h`, `for-agents h2`, `nr-next h2`. About 45 lines.
- Decision: the see-all link is **Overview's `ov-more`** (muted, no underline, clay with its
  underline on hover), the style the lead asked for in land-2. Repos' "All activity" (underlined)
  and the agent profile's `pf-more` move to it.
- The quiet count (`ov-n`, `ag-n`, `nt-group-n`, `side-n`, `act-n`, `rf-on`) is one thing:
  SectionHead's and SheetHead's `count`. Counter (the pill) stays for tabs and filters. Two looks
  for two jobs, named.

### State

**StateLabel / Label / Counter** (main; keep) · add StateLabel `variant="bare"`: icon and word,
no pill, for states inside a sheet that already says what it is. Absorbs the three reach-ins that
strip the pill by hand (PR page's `.station-card :global(.checks .state-sm)`, ChecksSummary's
`.checks-req-list :global(.state-sm)`, the job log's `.state-icon`), and CommitTable's
`check-mark` (twice: main and repo), which is the icon alone (`bare` with the word for screen
readers only).
- Comment's `.verdict` (a round tinted pill) is a fourth look for a review state. Recommend it
  become StateLabel `kind="review" size="sm"`; it's a visible change, so it's the designer's
  call, not a refactor.
- `states.ts` says an open pull request or issue is `success`; docs/UI.md's table says `accent`,
  and tokens have `--fg-open`. Add `open` to `Look.v` so the role carries the meaning (same
  pixels), and correct the docs table.

**Disc** (main's `.disc`; make it the one) · a state or kind icon on a toned circle. Sizes 24
(new repository's step numbers), 28 (merge requirements, checks, events on the rail), 32 (list
rows, Overview, Next band, ReviewForm's choices), 44 (ErrorState). Tones: the seven roles, as a
subtle fill with the role's ink, or `solid` (role fill, on-emphasis ink: the Next band's own move,
a chosen ReviewForm answer). `square` for the merge station's icon (radius-sm, solid). `ring` for
an item on the conversation rail (a 4px `--bg-page` halo). Props `state`+`kind` resolve through
`states.ts`, as StateLabel does.
- Absorbs: `lr-state` + 5 tones (ListRow), `next-icon` + 6 tones (NextBand), `ov-disc` + 2
  (Overview), `rf-icon` (ReviewForm), `err-icon` (ErrorState), `ev-icon` (EventRow), `nr-step`
  (new repository), `station-icon` + 4 (PR page), MergeBox's and ChecksSummary's `.disc` tone
  blocks (6), `jc-state` (run). About 60 lines.

**Why line / Next** (land-2's NextBand; keep, share its map) · whose move it is or what stands
in the way, as one sentence with a toned disc or icon. NextBand (PR and issue pages, reading
size) and ListRow's `lr-why` (a row's column, UI size) are the same statement at two sizes; the
Overview's `ov-why` is a third. One `nextTone()` map, Disc for the icon, `.ink-links` for its
links. NextBand's own CSS drops to its layout (~6 lines).

### Navigation

**UnderlineNav** (main; keep) · tabs between pages (repository, profile, org).

**SubNav** (main; add two variants) · `segmented` (today's bordered group: state filters on older
pages); `tabs` (quiet words in a sheet head, the current one ink with a clay underline: ListSheet
and search copy the same 7 lines of reach-ins); `quiet` (plain links, the current one on the
selected fill: the Code tab's views, from the repo branch's shell.css block). Absorbs ~30 lines
and moves `.code-nav` out of shell.css.
- One detail to decide: `tabs` draws its underline as an inset box-shadow in `--fg-accent`;
  UnderlineNav draws it as an `::after` border in `--border-current`, because forced-colors mode
  drops box-shadows. Recommend `tabs` use UnderlineNav's bar (accessible in forced colors; a
  slightly brighter clay, so a visible change: the designer's call).

**SideNav** (new) · a quiet vertical list beside a page's content: optional group heads, items
with an icon, a label that ellipsizes, a count at the right, the current one on the selected fill;
on phones a sideways-scrolling row. Pages: settings (user, repository, organization) via
SettingsLayout, notifications. Absorbs `settings-nav*` (~60 lines, SettingsLayout) and `nt-nav*`
(~45, notifications). The two differ only on phones (settings: plain items over a hairline;
notifications: bordered chips). Keep **settings'** (accepted later, quieter), unless the
designer wants chips.

**Pagination** (main; keep) · search re-declares `.pager` centred while components.css sets it
flex-end; make that a prop (`align`).

### Headers and facts

**PageHeader** (main; add a size) · `size="title"`: the 30px, tight, balanced line that the
Overview (`ov-head h1`), PullHeader (`pull-title`), the issue page (`issue-title`) and the commit
page (`ch-title`) each set by hand with three different letter-spacings (-0.024, -0.024,
-0.02em). Add a `--tracking-title` token. `lede` for Overview's one sentence.

**ItemHeader** (PullHeader, generalized) · a pull request's or issue's head: title and number,
the state and author line, the Next band, the actions at the right. The issue page copies
PullHeader's grid line for line (`title-row/issue-title/title-actions/issue-meta`, ~10 lines);
it should render PullHeader (renamed ItemHeader, `kind` pull/issue).

**Facts** (main's `dl.facts`; add a variant) · `grid` (label beside value: About, profile, the
commit page's ids, General) and `row` (small labels over values in one wrapping row: the run and
job summaries, which declare the same 5 lines twice as `.sum`). Absorbs `.sum` ×2, `ch-ids`,
`profile-facts`, `gen-facts`, `.facts .ref + .ref`. ~25 lines.

**FileHead, LatestCommit** (repo branch; keep as code components) · the file view's path head and
the latest-commit band. Both use **Path** and an Oid `quiet` variant (below).

### Forms

**Field, Choice** (main; keep) · base `legend` already does what `token-set legend`,
`ac-roles legend` and `nr-vis legend` each redeclare (they differ by 4px of margin); `.choice`
gains a hint line (`ac-role-hint`, `token-perm-hint`).

**ChoiceCard** (new) · a radio as a tile: icon, name, a line of what it does; chosen = ink edge
on the selected fill. ReviewForm's `rf-choice` and new repository's `nr-choice` are the two
(chosen looks differ: `--bg-selected` with an inset ring vs `--bg-subtle` with an ink border);
keep ReviewForm's, the signature. ReviewForm keeps its keys, its tones and its act logic scoped.

**SearchField** (new, small) · a large input with a leading icon (`sr-field`), the same shape
the app header's search has. Only if the header's search can share it; otherwise page-specific.

### Empty, error, confirm

**Blankslate** (main; add variants) · `inline` (inside a sheet, no frame: `set-empty`,
`.feed-empty`, `lsheet-empty`'s reach-in, search's `sr-start`), `placeholder` (a dashed frame
where a sheet will be: `ov-empty`, `ag-empty`, `rp-empty`, which differ in padding and
alignment for no stated reason). The code pages' `.empty` class moves to Blankslate. ~35 lines.

**ErrorState** (pages branch; keep) · 404/429/500 and friends. Its disc becomes Disc `size 44`.

**Confirm** (pages branch's head/body version; keep) · a sheet that asks one thing at a URL;
`danger` / `neutral`. It's how agents revoke, repositories delete, access changes; one
component already, now the library's.

### Code

**CodeFrame** (new) · code sunk below the sheet: `--bg-inset`, a muted hairline, mono 12px,
a line-number column. Used by search's code matches (`sr-code`, which copies content.css's
`table.code` number cells), Body's `code-block` and `suggestion`, Mermaid's figure, the commit
message. Three of those use `--bg-subtle`, against the documented `--bg-inset`; decide which is
right (recommend inset, as documented) and make it one.

**Path** (new) · a path with its directories quiet and its name in ink: FileDiff's `fd-path/
fd-dir/fd-name`, Files changed tree's `ft-name/ft-dir`, search's `sr-repo/sr-path`, FileHead's
crumbs. Variants: `inline` / `stacked` (name over directory, the tree).

**DiffStat** (new) · `+12 −3` and a five-box bar. The PR sidebar (`ds-*`, 9px boxes), FileDiff
(`fd-stat/fd-bar/fd-b`, 8px), the Files changed tree summary, Overview's `.adds/.dels`. Pick one
box size.

**Oid, Ref, Time** (main; keep) · add Oid `quiet` (muted, no underline, ink on hover): CommitTable
and LatestCommit both override it the same way.

### The conversation (collab)

Collab's components hold most of githost's character and should keep their insides scoped.
What leaves them is what pages copy:

- **Conversation + GutterItem** (new) · the rail down the gutter and an item with its mark on it.
  The PR page and issue page each declare `.conv/.main-col::before/.tl/.gutter-item/.gutter-mark`
  (~12 lines each) with slightly different ends (the PR page's rail stops at the merge station).
- **MergeStation** (new, from the PR page) · `station-card/station-icon/station-act`, ~20 lines
  of the PR page's 60, all about MergeBox's frame; it belongs with MergeBox.
- **Sidebar parts** · `SideSection` (heading, quiet count, edit control), `PeopleList` (name,
  kind, for whom), `DevList` (the issue's linked pull requests). Today Sidebar's scoped styles
  don't reach the content pages slot in, so the PR page (~22 lines) and issue page (~16) repeat
  them.
- **Comment, EventRow, ReviewThread, Composer, Reactions, MergeBox, ReviewForm** · keep scoped,
  built on Sheet (frame), Disc (event and verdict icons), MetaLine (heads) and the tone vocabulary.
  Drift to fix on the way: `radius-card`/`radius-md` spelled out where they're 0, MergeBox's
  `.ok/.bad/.wait`, a stale comment about the title's serif in MergeBox.

### Layout

**Cols** (main's `.cols`; add variants) · `side` end / start, `width` nav 14rem / default 18.5rem
/ wide 24rem, sticky side. Pages today: notifications (14rem nav), settings (14rem + 48rem cap),
profile (18.5rem, start), repos and Overview (24rem), activity (18.5rem), new repository
(44 + 20rem), Files changed (17rem tree). They collapse at four different widths (47.99, 63.24,
63.99 and 64rem); use the documented breakpoints: navs at md (48rem), content sidebars at lg
(63.25rem). Overview's 63.99rem isn't a breakpoint at all.

**Stack, Row** (main; keep) · `.stack*` and `.row`. Note `.row` (the utility) and the new ItemRow
must not share a class name, which is why it's `.item`.

## Two things that do the same job: which to keep

| job | keep | retire | why |
|---|---|---|---|
| a surface | Sheet (lifted) | Box, `.panel`, `.list`, `.table-wrap` frame | every page composed since milestone 1 lifts its sheets |
| an item in a list | ItemRow (settings' shape) | `.box-row`, 12 private rows | settings' rows are the most complete: mark/icon, kind, meta, controls, phone indent |
| a link in a meta line | ink + hairline underline (MetaLine) | base.css's wrapper-dependent rule | works wherever the class is, not only inside `table, aside, .list…` |
| a toned icon | Disc | 6 private discs | one shape, one tone vocabulary |
| see all | Overview's `ov-more` | repos' underlined link, `pf-more` | the lead's land-2 note |
| a count after a heading | quiet count | (Counter stays for tabs) | two looks, two jobs |
| an empty sheet | Blankslate `inline` / `placeholder` | 5 private empties | padding and alignment differ for no reason |
| a side nav | SettingsLayout's | notifications' | accepted later, quieter on phones |
| tabs in a sheet head | SubNav `tabs`, UnderlineNav's bar | box-shadow underline | forced colors |
| a radio tile | ReviewForm's chosen look | new repository's | the signature |
| a code surface | `--bg-inset` | `--bg-subtle` code | as documented |
| a diff bar | one size | 8px and 9px | |
| an issue's head | PullHeader as ItemHeader | the issue page's copy | |

## What stays in the page, and why

These are compositions one page makes; a component would be a mechanism with one user.

- **Overview** (`index`): its two-column composition, the For-you cards' order, the in-motion
  groups. After the library, ~15 lines.
- **PR page**: the gutter column itself and the sticky sidebar column. ~5 lines.
- **Job log** (Actions job): ANSI colors, the log table's wrap rules, sticky line numbers, jump to
  latest. ~35 lines; belongs in JobLog's own file, not the library.
- **Run graph** (Actions run): stages and their arrow connectors. ~25 lines.
- **Blame**: the gutter cell, the recency edge (`age-1…4`), the by-strip with its share bars.
  ~30 lines. Its phone rule re-implements `.sr-only` inline: use the utility.
- **Files changed tree**: the status letter chips (`ft-st`, A/D/R/M) and the sticky tree height.
  ~10 lines (the tree's frame and rows are Sheet and ItemRow).
- **Agent profile**: the stats strip (`pf-stats`, figures with hairlines however they wrap). One
  page; ~8 lines. A candidate if a second page wants figures.
- **Settings/tokens**: the permission matrix (a select per permission). ~12 lines.
- **Search**: `mark` highlighting and the code result's head. ~10 lines.
- **New repository**: the owner/name pair with its slash, the next-steps list. ~12 lines.
- **Sign-in**: its narrow column. ~6 lines.
- **/-/ui**: its own demo scaffolding.
- **Width tweaks** in forms (refpick, compare and commits selects, `narrow-form`): judgments about
  one form, fine where they are.

## Defects found on the way

None is urgent; each is small and none blocks the landings. For whoever refactors each page:
1. Nonexistent tokens: `--fs-md`, `--fs-lg` (releases list and release page: the fallbacks are
   always used), `--fw-regular` (repo's code-nav). Fallbacks that disagree with the tokens:
   `--space-7, 3rem` (run, job), `--space-8, 2.5rem` (Overview), `--control-sm, 2rem`
   (ReviewForm's name field: it renders 28px, not the 32 its fallback suggests).
2. A raw color: the PR page's attention station icon. Wants `--bg-attention-emphasis` in
   tokens.css (and its contrast pair in `contrast.test.mjs`).
3. `states.ts` vs docs/UI.md on open (above).
4. Code on `--bg-subtle` in three places, against docs/UI.md's "code sinks below the sheet".
5. Blame's inline sr-only.
6. `.btn-invisible` is clay, and two of its three users (notifications' Read/Done, the feed's
   Pause) turn it muted by hand; only Actions' "Clear" keeps the clay. Make invisible
   muted-to-ink by default (Clear becomes muted too: a one-word visual change for the designer).
7. Three `!important`s in page CSS (`fe-quote`, `ov-agent-latest`, ProfileLayout's mark size):
   each is a component being argued with.

## /-/ui as the living library

Today: 375 lines, 20 sections, one theme at a time, untouched on every branch. It should become
the place a designer or agent looks before writing a line of CSS:

- **One section per component**, in the catalog's order, each opening with one line of what it's
  for and its props, then **every variant and state as a specimen** (not a sample of each): Sheet
  in every tone and with each part; ItemRow in each lead, density and state (unread, muted,
  hover-tinted, long names, a 390px column); MetaLine with every kind of item and link; Disc in
  every size × tone × solid/ring; StateLabel every kind × state × size × bare; SubNav three
  variants; SideNav; SectionHead both sizes; Facts both; Blankslate all three; Confirm danger and
  neutral; ChoiceCard rest and chosen; Field rest, error, disabled, readonly; Pagination; Flash
  every variant with actions; ListSheet/ListRow every why tone; NextBand every tone; the
  conversation's pieces (Comment in each verdict, EventRow, ReviewThread, Reactions, MergeBox in
  each verdict, ReviewForm before and after a choice, Composer quiet, Sidebar); Provenance three
  variants; Path, DiffStat, CodeFrame, FileHead, LatestCommit; ErrorState; the identity marks.
- **Light and dark side by side, on the same page.** Every token is a `light-dark()` pair, so a
  wrapper with `color-scheme: dark` renders its specimen in dark in place. Each specimen shown
  twice, light left, dark right (stacked at 390). Both themes composed together is the design's
  premise; the library should show it that way.
- **States a stylesheet can't force** (hover, focus, active) stay in `ui-shots --states` crops;
  /-/ui shows every static state (current, selected, chosen, disabled, unread, empty, error,
  overflowing text).
- Its baseline (`ui`, already in the gate) then covers every variant in both themes in one page:
  a change to a component shows up there first, before any page.

## Order of work, riding the landings

Rule: a page is refactored only after its design has landed on main, in its own proposal branch
(`proposal/design-system/<n>`), and it moves **zero pixels** on every page it touches; any
intended visual change (the ones flagged above as the designer's call) is a separate, named
commit with new baselines.

**Step 0, now (touches nothing in flight).** No branch in flight changes tokens.css, base.css,
`pages/-/ui.astro`, `tests/ui` or `scripts/ui-pages.mjs`:
1. **The proof.** `pnpm ui:same <base-sha> [--only ids | --all-pages]`: shoot every page in
   `scripts/ui-pages.mjs` (104) at the base SHA and at the working tree through the gate's
   `fullShot()` with its normalization and `SEED_NOW`, pixelmatch them, and fail on any changed
   pixel, without committing PNGs. Without it, 95 pages can't prove a refactor is invisible.
2. **Tokens:** `--bg-attention-emphasis`, `--tracking-title`, and `open` in `states.ts` (same
   pixels). Fix the releases pages' nonexistent tokens (not in flight; a deliberate, tiny visual
   change, or keep the fallback values as tokens).
3. **/-/ui's frame:** the per-component sections and the light|dark specimen wrapper, filled with
   what main has today. It grows as each step lands.

**Step 1, after land-2 lands** (Overview, lists, issue page, Files changed, PR page touches).
Build Sheet, ItemRow, MetaLine, Disc, SectionHead, SubNav `tabs`, Blankslate variants and
PageHeader `title` as library CSS, and refactor onto them: Overview, the PR page (Sidebar parts,
Conversation, MergeStation), the issue page (ItemHeader, Conversation, Sidebar parts), Files
changed (Sheet, Path, DiffStat), the cross-repository /pulls. Hold **ListRow and NextBand**: the
repo and pages branches change both again after land-2, so they wait for step 2 and 3. Baselines
`needs-you`, `pull`, `pull-files`, `pulls` cover most of it; the issue page and issues list prove
with `ui:same`.

**Step 2, after land-3 lands** (code pages, Actions: the repo branch). Provenance (from
CommitWho), Facts `row`, SubNav `quiet` (out of shell.css), CodeFrame, Path, Oid `quiet`,
StateLabel `bare`, ListRow and NextBand onto Disc and MetaLine. Box/`.panel`/`.empty` on the code
and Actions pages move to Sheet and Blankslate here (the lift is part of land-3's design, so this
is where it's decided). Then retire Box.

**Step 3, after the pages branch lands** (account, search, sign-in, errors, settings; land-4/5).
The biggest return: notifications, agents, repos, activity, orgs and people, agent profile,
search onto Sheet, ItemRow, MetaLine, SectionHead; SideNav from SettingsLayout and
notifications; settings' `set-*` become Sheet parts plus ItemRow (keeping the `set-*` names as
aliases for one landing if other branches use them); ChoiceCard for new repository; split
components.css into `styles/components/*.css` once nothing in flight edits it.

**Step 4, continuous.** Each new component lands with its /-/ui section in both themes; docs/UI.md's
Components table is regenerated from the components' doc comments so it can't drift; a test
counts `:global(` in pages and layouts, and the count only goes down.

Rough return, at the branch heads (non-blank style lines, estimated after steps 1–3):

| page or file | now | after | what's left |
|---|---|---|---|
| notifications | 213 | ~20 | its grid, the actions' phone position |
| agents | 155 | ~10 | the revoked mark's opacity |
| repos | 146 | ~15 | the narrow side feed |
| SettingsLayout | 94 | ~10 | its grid |
| activity | 86 | ~20 | who-and-where lists |
| ProfileLayout | 85 | ~25 | the profile card's identity block |
| search | 73 | ~15 | `mark`, code head |
| run / job | 72 / 65 | ~30 / ~40 | the graph; the log |
| Overview | 69 | ~15 | its composition |
| tokens | 61 | ~15 | the permission matrix |
| PR page | 60 | ~5 | its columns |
| issue page | 41 | ~5 | its columns |
| components.css + content.css (set-*, Confirm, feed) | +434 | −(moved to per-component files, net smaller) | |

From ~2,000 page style lines to ~500, each of them a decision about that page.
