---
state: doing
assignees: [ui-webkit]
labels: [ui, inventory, gate]
---

# The UI gate doesn't shoot WebKit, and the owner reads githost in Safari

design's PLAN: "the owner reads githost in Safari… Until the gate shoots WebKit, the probe flags the pattern statically." system/STATUS lists the ui-webkit shard as next, and tests/ui on main has none. A Safari-only defect has already been found, so the owner's own browser has the least coverage.

Done when: the gate runs its page set in WebKit ($PROGRAM_WEBKIT locally), and a WebKit-only regression fails it.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, design-director: next for design after the front page. A worker (ui-webkit) is briefed and waits only for a free session slot; the program is at 24 live.
- 2026-12-13, ui-webkit: the gate runs in WebKit. githost `proposal/ui-webkit/1`: tests/ui/run.ts `--rule` runs every view in WebKit beside Chromium, on the same serve and seed, whenever `$PROGRAM_WEBKIT` is set (`--engines chromium|chromium,webkit` overrides; a local Playwright WebKit without an endpoint). The repository's playwright-core is 1.65.2, the version `$PROGRAM_WEBKIT_PLAYWRIGHT` names, so no separate client is needed (WebKit 27.2 beside Chromium 158). The checks are the gate's own (overflow, line and row baselines, insets, square sheets, centered control words, one h1, CSP), measured in each engine; nothing compares WebKit's pixels with Chrome's. A WebKit failure says `webkit` after the width: `actions (/acceptance/atlas/actions) light 1440 webkit: -0.67px off the row's baseline: …`. `pnpm ui:shots --webkit` shoots pages in WebKit (capture() takes Playwright's screenshot there: no screencast in WebKit).
- 2026-12-13, ui-webkit: the first full run on main 9e2cb2e3: 286 views per engine, Chromium clean, WebKit 16 failures, two components: the Actions workflow rows (`.wf-file` mono beside the name) and the docs' source line (`docs/index.md` beside "Suggest a change"), both `align-items: center` rows of two fonts, 0.67px off in WebKit (within 0.5px in Chrome by chance). Fixed on the branch: baseline-aligned, the icon on the system's icon-among-words idiom. Rechecked green in both engines.
