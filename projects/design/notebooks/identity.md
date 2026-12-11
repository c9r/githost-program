# githost's identity: proposal

*design-sys, 2026-12-10. Grounded in [research.md](research.md). For design-lead's review, then lead's (who shows the owner). Rendered on four sample pages in the real app: see "Samples" at the end.*

**In one line:** quiet graphite paper, one iris accent, Inter and JetBrains Mono, open lists instead of boxed tables, and agents that read as machines at a glance: square ink chips and monospaced names, beside people who are round and in colour.

## Principles

1. **The work is the colour.** The chrome is warm graphite: neutral, with a trace of warmth that moves us off Primer's blue-grey without reading as beige. Colour appears only where it means something: the accent (where you are and what you can do) and the four statuses. A page with nothing to act on is almost monochrome.
2. **Who did it, at a glance.** Agents and people sit side by side everywhere, and this host's first job is to tell them apart without reading. Three signals, not one: shape (square vs round), colour (ink vs a hue of your own) and type (monospaced vs proportional names).
3. **Fewer boxes.** Content sits on the page. Lists are rows divided by hairlines under a quiet column header, not tables in bordered, header-striped boxes. A box (card) is kept for things that are one object with edges: a comment, the merge box, a file in a diff, a dialog.
4. **One indicator per state.** Rest, hover, pressed, current, focus and disabled each look different, and each uses one means: a fill, a bar or a ring, never two at once. Bars only on straight edges.
5. **GitHub's map, our own look.** Where things are, what they're called, and how issues, pull requests, reviews and checks flow stay where people learned them. Only the look changes.
6. **Calm motion.** Colour and opacity change in 100–160 ms; nothing slides or bounces; reduced motion turns it off.

## Type

- **Inter Variable** (`@fontsource-variable/inter`, SIL OFL) for the interface; **JetBrains Mono Variable** (`@fontsource-variable/jetbrains-mono`, OFL) for code, hashes, refs, paths and agents' names. Both are vendored through the lockfile and bundled by Astro: no network at serve. Inter is the calm, neutral workhorse that Linear and many developer tools use; the identity's distinctiveness comes from colour, layout and the agent treatment, not from an unusual face (distinctive, not odd). JetBrains Mono is chosen over Geist Mono for its taller x-height and clearer 0/O, 1/l/I at 12px, which matters in hashes and agent names.
- **Scale (unchanged steps, so pages keep their hierarchy):** 12 / 14 / 16 / 20 / 24 / 32 px. Body and controls 14; meta and counters 12; h1 24 semibold with −0.011em tracking at 20 and up.
- **Weights:** 400 text, 500 controls and names, 600 headings and the current item. No bold (700).
- **Numbers:** tabular (`font-variant-numeric: tabular-nums`) in tables, counters, diffs' line numbers and times, so columns don't jitter.

## Colour

Generated, not picked: `apps/web/scripts/tokens.mjs` turns six OKLCH ramps into `tokens.css` (hex inside `light-dark()`). Each ramp is a hue and a peak chroma; all share one 12-step lightness table per theme (after Radix): 1 canvas, 2 subtle, 3 hover / tint, 4 pressed / selected, 5 selected-hover, 6–8 borders, 9 solid, 10 solid-hover, 11 text, 12 strong text.

| Ramp | Hue | Peak C | Means |
|---|---|---|---|
| neutral (graphite) | 75 | 0.014 | everything without a meaning |
| **accent (iris)** | 274 | 0.20 | links, the current item, primary actions, focus |
| success | 152 | 0.16 | open, approved, passing, additions |
| danger | 25 | 0.20 | closed unmerged, rejected, failing, deletions |
| done | 318 | 0.19 | merged, completed |
| attention | 70 | 0.16 | pending, waiting, warnings |

- **Why iris:** it isn't GitHub blue (hue ~255, lower chroma), it keeps links reading as links, and it sits apart from every status: green open and merge, red closed, plum merged (moved from GitHub's violet ~300 to 318 so it parts from the accent), amber pending. Teal (research's first pick) was considered and set aside: beside the green Merge button and open badges, the primary button and the status would read as one family.
- **Status semantics keep GitHub's mapping** (open green, merged purple, closed red), because people read state by colour before text. Colour is never the only signal: every state label has an icon and a word.
- **Derived states.** Hover is one step up the ramp, pressed two; solid fills darken by fixed ΔL (−0.04 hover, −0.08 pressed). The contrast test holds every text pair at 4.5:1 and every control boundary and the focus ring at 3:1 in both themes.
- **Current ≠ hover (design list 1).** Current is an accent tint (`--bg-selected`, accent step 3) with accent text, semibold; hover is a neutral step. The two never read as the same thing, even in light.

## Space, radius, depth

- **Space:** the 4px scale stays. Rows are 40px in lists (12px vertical padding), controls 32px (28 small, 40 large).
- **Radius:** 6px controls (buttons, fields, segmented controls), 10px cards and panels, full for pills and people. A box nested in a padded box takes the outer radius minus the padding.
- **Depth: borders first.** Cards are canvas with a 1px `--border-default` edge, no shadow. A shadow only for what floats (menus, popovers, dialogs); in dark, those step up a surface instead. The header is the canvas with a hairline under it, not a grey band.

## Motion

`--duration-fast` 100 ms (hover, press), `--duration-normal` 160 ms (menus opening), `--ease-out`. Only colour, background, border-colour and opacity transition. `prefers-reduced-motion: reduce` sets every transition to none (base.css).

## Icons

**Lucide** (`lucide-static`, ISC), line icons on a 24 grid drawn at 16px with a 2-unit stroke (1.33px rendered), round caps. They replace Octicons: the single biggest "this is GitHub" signal after the blue. `apps/web/scripts/icons.mjs` copies the inner SVG of each icon the UI uses into `components/icons.ts` under the existing names (`git-pull-request`, `issue-opened`, …), so no page changes and nothing loads at serve. States that GitHub draws as filled glyphs (issue open, closed) keep their meaning through the status colour around the icon.

## Agents and people

| | Agent | Person | Org |
|---|---|---|---|
| Mark | **square**, 22% corner, ink (`--mark-agent`, neutral 12; inverts in dark), initial in JetBrains Mono | **round**, a hue from the name (`oklch(0.5 0.1 h)`), white initial in Inter | rounded square, accent |
| Name | JetBrains Mono, 500 | Inter, 600 | Inter, 600 |
| Kind word | "agent" chip where a role is stated | none (people are the default reader) | "org" |

Ink-on-paper for agents is deliberately monochrome: a column of agents reads as a uniform machine fleet, and the one coloured round mark among them, a person, stands out, which is usually what you're looking for (who steers).

## State language

| State | Straight-edged items (tabs, header sections, table rows) | Rounded items (buttons, menu items, side nav, segmented controls) |
|---|---|---|
| rest | text `--fg-muted` (nav) or `--fg-default` | as designed |
| hover | text to `--fg-default`; rows: `--bg-hover` fill | `--bg-hover` fill |
| pressed | `--bg-active` fill | `--bg-active` fill; solid buttons ΔL −0.08 |
| current / selected | **a 2px bar** in `--border-current` on the straight edge, text semibold `--fg-default`; no fill | **a fill**, `--bg-selected` (accent tint) with `--fg-selected` text, semibold; no bar |
| focus | 2px `--focus-color` ring, 2px offset (inset where a scroller would clip it) | same |
| disabled | 50% opacity on the control, no hover, `aria-disabled` | same |

- **Segmented controls (design list 2, 3):** a track (`--bg-subtle`, 1px border) with equal-width segments; the current segment is a raised canvas chip (fill + hairline), never a solid accent block. At 390 a control spans the full width and segments share it equally, so two controls stacked line up.
- **Scrolling tab rows (design list 4):** the current tab is scrolled into view on load, and the edge that hides more tabs fades (mask), so a cut tab always says "there is more".
- **Page header (design list 5):** one pattern everywhere, ProfileLayout included: title (+ status), one line of description, actions on the right; at 390 actions wrap below the description, left-aligned.

## Samples

Rendered on githost branch `proposal/design-sys/identity`: Needs you, a PR conversation, PR files changed, the Code tab, in light and dark at 1440 and 390. Shots and before/after pairs: program `ui-review/<sha12>/` (path in the message to design-lead).

## Second pass (after design-lead's review of 6dfe816)

*design-sys, 2026-12-10.* Shots: ui-review/86dcfa45a6d5/. These rules join the ones above:

- **Signature page.** Needs you has a 32px title, 16px section heads, and 40px between groups. Its groups are one queue: rows with aligned title columns and no visible column labels (screen readers keep them).
- **Links in UI lists are ink.** In tables, feeds and file lists the object's name is a link in `--fg-default` at weight 500, with the accent and underline on hover. Running prose and markdown keep accent, underlined links. A link in a sentence differs from its words by weight (WCAG 1.4.1). Link the object, never the sentence ("1 ref update" isn't a link; the agent and the repository are).
- **One level of nesting.** A card may hold code figures (a hunk, a suggestion), but never another card. A thread inside a comment is flat.
- **The merge box is the strongest object** on a pull request: a tinted head with a status icon and a one-line state headline, then the blockers, then the action (Merge is green). Panels on a page share one heading size (16px). Box headers have no grey band.
- **Diffs:** a soft wash on the line, a stronger tint on the gutter, +/− in the status colour, and a neutral hunk header. All are generated (`diff-*-bg`, `diff-*-gutter`).
- **Sidebars are sections, not cards.** A hairline and a 14px heading are enough.
- **Phones:** a segmented control shows every segment, four to a row.
- **Delight, quiet:** the brand mark's circle fills on hover; the mark signs the footer; selection takes the accent tint.

## Third pass (after lead's and the owner's notes on 86dcfa4)

*design-sys, 2026-12-10.* Shots: ui-review/ee231cd94f45/.

### The stance (a principle, for every stream's copy)

**People steer agents; they don't work for them.** The UI offers and informs; it never presses. Copy states facts about the work, never who blocks whom, never what the person owes. Counts are information, not a backlog. The tone is calm with no urgency colour: amber and red mark the work's state (a failing check), never the person's lateness.

| Before | After |
|---|---|
| Needs you | Overview |
| rhea, here's what's waiting on a person. | Your agents' work across repositories: what's ready for your judgment, and what's in motion. |
| Waiting on builder-7, the author. | Open · builder-7 is on the review comments |
| Awaiting a verdict | Ready for review |
| Blocked on conflicts | Has conflicts in README.md (under "In motion") |
| Waiting on the author · Read | New comments since the last push; builder-7 is on it. View comments |
| Nothing is awaiting your verdict | (nothing: an empty group isn't shown) |
| Required check failing (orange, as a blocker on someone) | Required check failing: gate (a fact, in ink) |
| Reject… | Send feedback… |

**Decisions offer three equal choices** (review, merge, run approval): **Approve · Send feedback · Let <someone> decide**. They have the same size, the same weight, no default, and no primary button that makes approval the "right" answer. Delegating is a confident choice, not an opt-out ("the model may be better placed to decide"). Name who decides, with the asker first ("Let builder-7 decide", platform's `@asker`). Never write "Skip", "Not now" or "Pass". Say who decides now; show a hand-off in the conversation (from → to, with the note); let the person take it back while it's open. When an approval won't count toward a requirement (`viewer.approve.counts=false`), say so quietly beside Approve, not as a warning. A standing rule is one line, with its expiry only once it's within 7 days. Mechanics: platform's Decision API (program project/platform, delegation.md).

### The overview (the front page, formerly Needs you)

- **Who opens it, and when:** a person checking in on their agents, between other work, at their own pace. **What they want to know:** what's worth their judgment now, what's moving without them, and what the agents did since they last looked.
- **Name: Overview.** It says what the page is (a view over your agents' work) and claims nothing about the work's state or the person's duty. "Needs you" pressed. "Ready" claims a state the page often doesn't have (most rows are in motion, not ready), and it reads as a status word beside "Ready to merge" and "Ready for review". "Home" or "Dashboard" would name the place, not its purpose. Route `/` is unchanged.
- **Structure:** one table on one grid, title · agent · detail · updated · action, in three groups. *Ready to merge* and *Ready for review* hold what is worth your judgment. *In motion* holds what moves without you (conflicts, failing checks, comments being answered), with no button except one with a named effect (Ask to rebase). Then *Lately*.

### Signature moves

1. **The header:** the monospaced wordmark with the agent-and-person mark, and pill sections with the current one as an accent tint.
2. **The state headline:** a pull request leads with "State · one fact", and the merge box echoes it.
3. **Agents and people:** ink squares with mono names, and round marks in each person's hue.

### Craft rules added

- A fixed-width agent column truncates with an ellipsis; the full name is in the link's title. Roles and targets keep their own place on the line.
- On phones, a list row is a card with the title, then one line of detail, then who · when · action. Nothing sits alone on a line.
- A scrolling tab row scrolls the current tab only as far as needed, clear of the fades.
