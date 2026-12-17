# UI gate audit: what the gate checks, and why

design-gate-audit, 2026-12-11. githost branch `proposal/design-director/gate-audit` (from
origin/main a494f206) @ e97975a0.

## The principle

The page's look is the designer's call. A check belongs in the gate if it either holds the
committed design still (a regression: pixels moved without the baseline moving) or catches a
defect a reader would call broken *whatever the design is* (can't be used by keyboard or screen
reader, text too faint, a phone page scrolling sideways, an icon dropped off its line). A check
that says *how* a page must look (which shapes, how many indicators, bar ends, which colors where,
weights) is a preference. Once it's automated it overrides the designer on every page. That is
how earlier rounds failed. When unsure: keep it if it measures a defect, remove it if it
prescribes a look.

## Every check

| Check | Where | Verdict | Reason |
|---|---|---|---|
| Pixel diff against committed baselines (threshold 0, noise clusters ≤3px ≤16 ignored, 1x, light/dark, 1440/390, 9 pages) | tests/ui/run.mjs, shoot.mjs `compare` | **keep** | The regression check. It has no opinion about the design: it holds whatever was committed. Baselines get reshot when the new design lands. |
| Capture discipline: two agreeing screencast frames, a retake on a fresh load, no screenshot fallback, normalization still present | shoot.mjs `capture`, `agreedFrame`, run.mjs | **keep** | Makes the diff trustworthy and keeps the host machine's display free to sleep. It's infrastructure, not a check on the page. |
| State rule: "fill and bar": a current, hovered, focused or pressed item shows a fill or a bar, never both | rule.mjs `stateRule`, shoot.mjs `checkStates` | **remove** | A style preference ("one indicator per state"). A fill plus a bar is a legitimate design, and GitHub's own selected tab is one. Nothing about it is broken for a reader. |
| State rule: "bar on a rounded element" | rule.mjs `stateRule` | **remove** | Prescribes shapes. A rounded tab with an underline is a design choice, not a defect. |
| State rule: "bar with rounded ends" (square-ended bars) | rule.mjs `stateRule` (pseudo `rounded`) | **remove** | Prescribes bar ends, which is pure taste. |
| Forcing :hover/:focus-visible/:active on every interactive item via CDP | shoot.mjs `checkStates` | **remove** (with the state rule) | It existed only to feed the state rule. Focus visibility is checked where it's a defect check: tests/web's Tab walk and apps/web/test's skip link. |
| `--all-pages`: state rule on every page in scripts/ui-pages.mjs | run.mjs | **changed** | Those pages are now checked for what's a defect: each loads with its expected status and fits its width (overflow, below). |
| `--plant fill-bar / bar-radius / round-bar` | run.mjs `PLANTS` | **remove** | These planted violations of the removed rule. `shift` and `baseline` stay; `overflow` is new. |
| Self-test: planted fill+bar, bar on rounded box, pinched bar, hover fill+bar; clean tab/pill/buttons must pass the state rule | selftest.mjs | **remove** | Proof for the removed rule. The clean controls stay as the overflow check's clean fixture. |
| Baseline rule, text: an atomic inline with its own text (`.who`, `.ref`, `.label`…) has its baseline within 0.5px of the line's | rule.mjs `baselineRule` | **keep** | Text in one sentence sharing a baseline is how type works in every design, and a name riding low reads as a bug. The owner set this rule (#128). It measures; it doesn't pick a look. The real cases it caught (an inline-flex `.who` taking its first item's baseline, an `overflow: hidden` ref sinking to its bottom edge) were bugs. |
| Baseline rule, boxes: mark beside a name, `.count`/`.counter`, svg ≤24px in a line, middle on the text's cap-height middle | rule.mjs `baselineRule` | **keep, tolerance ±1px → ±2px** | Catching an icon or count that has dropped off its line is a defect check, so it stays. At ±1px around the cap-height middle, though, it also dictated *which* centering to use: an icon centered on the x-height (`vertical-align: middle`) measured 1.24px and failed. That's a look, not a defect. At ±2px, cap-height and x-height centering both pass (−0.07, 1.24) and the planted 3px drops still fail (2.74–2.93). Measured in the self-test fixture, Chrome. |
| Overflow: the page is no wider than its viewport, measured as the page loads (before `<details>` are opened), with the deepest elements past the edge named | rule.mjs `overflowRule` (new), run.mjs, selftest.mjs | **add** | Sideways scroll on a phone is a defect in any design (WCAG 1.4.10 Reflow). Before this, the gate didn't check it; only tests/web did, at 390 light and 1440 dark, with `$PROGRAM_BROWSER`. Now it's checked on the 9 gate pages at both widths and themes, and on every ui-pages page with `--all-pages`. Self-test plants a 900px `<pre>` in 640px and requires it named. |
| axe WCAG 2.2 A/AA + best-practice in jsdom, every listed page (color-contrast off: jsdom can't lay out) | tests/web/run.mjs, apps/web/test/ui.test.mjs | **keep** | Accessibility: names, landmarks, ARIA, structure. |
| axe WCAG 2.2 A/AA in real Chrome (390 light, 1440 dark): contrast, target-size (24px), link-in-text-block, scrollable-region-focusable | tests/web/run.mjs, apps/web/test/ui.test.mjs | **keep** | Accessibility measured on the rendered page. |
| Page wider than viewport (390 light, 1440 dark) | tests/web/run.mjs | **keep** | Defect. The gate's overflow check now covers this too; the two overlap. I left both, since tests/web runs on its own page list. |
| Focus ring on each of the first 30 Tab stops (outline or box-shadow) | tests/web/run.mjs | **keep** | WCAG 2.4.7. It accepts any outline or shadow, so it doesn't prescribe what the ring looks like. |
| Pressed buttons (keyboard :active) keep text ≥ 4.5:1 on their fill | tests/web/run.mjs | **keep** | Contrast, a defect. It names button classes (`btn-primary`…), so a redesign that renames them will need this list updated, but it doesn't constrain the look. |
| Skip link: first Tab, on screen, `outlineStyle !== "none"`, moves focus to #main | apps/web/test/ui.test.mjs | **keep** | Accessibility. Nit: it requires an *outline* specifically, where the Tab walk accepts a box-shadow too. If a design draws the skip link's focus with a shadow, loosen it to match the Tab walk. I didn't change it, since nothing needs that yet. |
| Token contrast pairs: text/muted/accent/states on bg/surface/surface-2 ≥ 4.5; focus, border-strong ≥ 3; syntax on bg and diff fills; fg-on-emphasis on every `bg-*-emphasis(-hover)`; badges at 10% and notices at 7% mixes; identity marks at hsl(h 45% 33%) | apps/web/test/contrast.test.mjs | **keep** | WCAG 1.4.3 and 1.4.11. Caveat: it hard-codes today's token names and today's mix ratios. A new design that renames tokens or changes how badges are mixed must update the pairs here. That's because the test encodes *which pairs exist*, not what they look like. It doesn't prescribe a look, but it will break on the token change and needs the designer to restate the pairs, not delete them. |
| `screenshot()` forbidden in tests/web, apps/web/test, scripts | apps/web/test/no-capture.test.mjs | **keep** | Protects the host machine's display. Not about the page. |
| Content and behavior assertions in tests/web (text present, forms work, empty states, subrequest ceilings) | tests/web/run.mjs | **keep, not appearance** | Product behavior, not visual judgment. Nothing there tests CSS. |

Not present anywhere, and not added: a *clipped or overlapping text* check. An ellipsis is usually
deliberate, so "text clipped" isn't a defect by itself. Overlap between two text boxes would be a
real defect check and a reasonable follow-up, but it needs care to avoid false positives
(absolutely placed badges, focus rings).

## The unlanded overflow rule (#134, proposal/design-gate/12 @ 5c763dbc)

Judged at the director's request, and **not brought in**. Its core rule is that every element's
border box stays inside its container's *content* box horizontally (±0.5px), with exemptions for
scrollers, clips, absolute/fixed, transforms and svg. That is a style rule dressed as a defect check:

- It forbids negative margins and hanging into a container's padding. Those are standard,
  deliberate techniques: a hanging bullet or checkbox, hanging punctuation, a full-bleed divider or
  header inside a padded card (`margin-inline: -16px`). The branch shows it: to pass, it changed
  the task-list checkboxes from hanging (margin −1.4em) to sitting inside the item, which is a
  design change the rule forced.
- Its motivating case (sidebar "Edit…" links hanging 28px past their column) was a real defect.
  But a visible defect on a committed page is what the baselines and a designer's look are for,
  and a rule general enough to catch it everywhere also catches every intentional overhang. The
  exemption list was already long and would keep growing.
- Its sideways-scroll half was sound. That's the `overflowRule` here, written fresh and simpler
  (page width vs viewport, plus the culprits named).

The content.css task-list change on that branch is a design decision, so I left it for the
designers.

## What changed on the branch

- `tests/ui/rule.mjs`: `stateRule` and `FORCE_SELECTOR` removed; `overflowRule` added;
  `baselineRule` box tolerance 1 → 2px, with the reason in its comment.
- `tests/ui/shoot.mjs`: `checkStates` removed (and its CDP pseudo-state forcing); `openDetails`
  kept as the one thing the line checks needed from it.
- `tests/ui/run.mjs`: state-rule reporting and plants removed; overflow checked on every page
  view and on `--all-pages`; `--rule baseline|overflow|all`; `--plant shift|baseline|overflow`.
- `tests/ui/selftest.mjs`: state-rule fixtures and plants removed; an overflow plant and a clean
  control added.
- `package.json`: `ui:rule` runs `--rule all` (baseline + overflow; no captures, cheap).
- `docs/UI.md` "Checking your page": rewritten as what the checks are for and what they measure,
  without a list of prohibitions; the gate section renamed "visual regressions and layout defects".
- Comments in scripts/gate.mjs and scripts/ui-pages.mjs updated. CSS comments in shell.css and
  SettingsLayout.astro still say "one indicator… no bar on a rounded box". I left them alone: they
  describe today's design, the new design will rewrite those rules, and editing them now would
  only conflict with pr-type.
- Baselines untouched.

Verified: selftest passes (run alone in the platform browser); `pnpm -r typecheck` clean;
`node tests/ui/run.mjs --dry-run` 141 captures. Full gate `node tests/ui/run.mjs --serve --all-pages`
on e97975a0: passed in 185 s. 36 shots match baselines, overflow clean on 396 page views, the
baseline rule clean on 36, 141 captures (5 retaken).
