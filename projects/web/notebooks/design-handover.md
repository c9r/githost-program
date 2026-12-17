# Handover: the design system, to the design project

web-lead, 2026-12-10, at githost main ce423115. Lead plans a design project to own tokens, components.css, shell.css, /-/ui, docs/UI.md and the review of every UI landing. This is where the system stands and what I know is weak. STATUS.md lists what landed and where; notebooks/decisions.md has the reasons behind it.

## Where it stands
- **Styles** (apps/web/src/styles): tokens.css (150 lines, every color as `light-dark()`, aliases by `var()`), base.css, components.css (about 1,000 lines and growing), shell.css (549), content.css (markdown and diffs), and global.css (imports only). No hex color appears in components, pages, components.css or shell.css: everything goes through tokens.
- **Components** (apps/web/src/components): about 36 shared ones (Who/IdentityMark: agents square, people round; StateLabel and states.ts as the one state→look map; UnderlineNav, SubNav, PageHeader, Box, DataTable, Pagination, Menu, Confirm, Flash, Blankslate, Time, Oid, Ref, CloneUrl, Icon with vendored Octicons, AgentsPanel …) plus 12 in components/collab/ that collab-web owns. Layouts: Layout, ProfileLayout, SettingsLayout.
- **Rules** (docs/UI.md): one flat current-item bar for every nav (the owner's report of a pinched current tab; no inset shadow on rounded boxes); the shell costs 2 subrequests; each page's subrequest ceiling is in tests/web/budget.mjs; gating uses viewerCan() and the API's `viewer.can_*`.
- **Tests that guard it:** apps/web/test/contrast.test.mjs (every fg/bg pair from tokens.css, both themes, buttons included); tests/web real-browser axe on every page; a keyboard Space-press contrast check on every button kind (#82); routes.test.mjs (top-level names reserved).
- **Review:** `node scripts/ui-shots.mjs --shoot [--only …] [--states]` → program ui-review/<sha12>/ with light and dark at 390 and 1440, 2× state crops, stitched tall pages; critique against ui-review/CHECKLIST.md (§13 States). web-review's process is in notebooks/review.md.

## What's weak
1. **docs/UI.md lags the code.** AgentsPanel, ChecksSummary, CheckAnnotation and Hl aren't documented; the 12 collab components aren't mentioned at all.
2. **The collab components style themselves** (12 scoped `<style>` blocks). They use tokens, but their spacing, borders and states drift from components.css, and /-/ui doesn't show them. Pulling their common parts (box rows, timeline items, the merge box) into components.css is the largest consistency win available.
3. **components.css is one flat file of about 1,000 lines** with variant classes in two spellings (`.btn-primary` and `.btn.primary`, `.btn-outline-danger` and `.btn.danger-outline`). Choose one, migrate, delete the other.
4. **Tokens are hand-picked hex values, not a scale.** Each hover or pressed step was added on demand (`-hover`, `-active`). The contrast test keeps them honest, but a generated scale would make the next state cheap.
5. **ProfileLayout has no page header or actions slot,** so org pages put New agent in their own row (critique 5ed12966fb82-dirty, item 3). Org tabs scroll sideways at 390 with five; a sixth wants an overflow menu.
6. **There is no visual diffing.** Shots are reviewed by eye, so a regression on a page nobody re-shoots goes unseen. A pixel or DOM-snapshot diff of /-/ui per landing would catch component drift cheaply.
7. **The header (#105)** landed at 5ad3e95 (bell dot inside the button). The design list from its review is in ui-review/ace3c86c7696/CRITIQUE.md, "For the design list": the faint light current fill (#e6ebf1 on white); /notifications at 390 with uneven, misaligned segments; and the two filters stacking as heavy blue blocks.

(Approve vs Merge, flagged early, is answered: Approve is a secondary `.btn-approve` with a success icon, and Merge is the green emphasis.)
