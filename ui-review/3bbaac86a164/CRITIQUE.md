# Critique: githost main 3bbaac8

web-review, 2026-12-10. This is against [CHECKLIST.md](../CHECKLIST.md), including the new section 13, States. The set has 408 page shots and 128 state crops ([states/](states/README.md)). In line with the budget, it covers what changed since [588537110c2f](../588537110c2f/CRITIQUE.md) and the States sheets.

Landed since the last set: #47 Needs you copy, #48 and #71 (one flat current-item bar), #31 and #75 (settings: agents and profile, navs on the flat bar), #30 (stitched full-page shots), #72 (state crops).

## What works

- **Needs you** ([light 1440](needs-you.light.1440.png)): the tables say "Pull request", and Lately says "pull request #11" and "pull requests opened". With nothing awaiting a verdict, the empty group is one muted line ("Nothing is awaiting your verdict: …") with a link to all pull requests. The required-check row ("required check failing: gate") sits under Waiting on the author.
- **One selected mark everywhere.** The header sections, the bell on /notifications, UnderlineNav, the settings nav (vertical at 1440, tabs at 390) and the header drawer all use the same flat coral bar. It has square ends, appears in both themes, and survives hover, focus and active. See the before/afters in [7ed2818f1d91](../7ed2818f1d91/README.md) and [d5cab33093d8](../d5cab33093d8/README.md); at this tip `grep "box-shadow: *inset"` over apps/web/src finds nothing.
- **Settings** ([agents](settings-agents.light.1440.png), [profile](settings-profile.light.1440.png)): each revoked agent says why it has Restore. The avatar stays in the first column at 390, and Since is in long form.
- **Stitched full-page shots (#30):** no header ghost on any 1440 shot taller than 1800 px. The lowest score is 3,174 (search-code.light), against about 900 for a ghost. The seams line up across strips, and the bottom keeps the footer (checked on ui.light.1440 at 900 and 1800, and the bottom of activity.dark.1440).
- **No page is wider than its viewport** at 390 or 1440. The only skips are focus-search at 390, where the search lives in the drawer.

## States (section 13)

| Target | Verdict |
|---|---|
| Header section, bell, UnderlineNav, settings nav (1440 and 390), drawer | ✓ The flat bar, matching the reference, in all four states, both themes |
| SubNav (Open / Closed / All) ([sheet](states/subnav-current.png)) | ✓ as a segmented filter: the current item is a filled accent segment, which is a different role from a tab, so it isn't held to the bar. The focus ring in dark is light blue on the blue fill, so it reads by its outer edge against the canvas only. Acceptable. |
| Primary button ([sheet](states/button-primary.png)) | ✓ hover darkens, focus ring ≥ 3:1. Active looks the same as hover (no pressed tint). Minor. |
| "Button" ([sheet](states/button.png)) | ✗ **the target is wrong**: it crops the repo header's green "Code" menu (a primary), not a secondary button, so the secondary style has no state crop. Fix in ui-shots: `details.menu > summary.btn:not(.btn-primary)` on the issues page. Owner: web-review. |
| Menu item ([sheet](states/menu-item.png)) | ✓ hover and active tint, focus ring inside the panel. In dark the hover tint is faint against the panel. Raise it to `--bg-hover` contrast if others notice. Minor. |
| Table row ([1440](states/table-row.png), [1024](../3bbaac86a164-dirty/states/table-row-1024.png), [390](../3bbaac86a164-dirty/states/table-row-390.png)) | ✗ at 1440 the pusher column cuts "author claims builder-7" to "author clai…". The fix is LANDING #81 (proposal/web-review/9): the column sizes to its content, and the crops at 1024 and 390 come with it. |

## Fix next, in order of harm

1. **Commits, 1440 and 1024: the pusher column cuts the claimed author to a few letters** ([table-row.rest.light](states/table-row.rest.light.png)). This hides who the commit claims to be from, which is the one thing that column is for. Fix: #81, queued (web-review; verified in [../3bbaac86a164-dirty/](../3bbaac86a164-dirty/states/README.md)).
2. **ui-shots "button" crops a primary.** Point it at a secondary button so the most common control has a state crop. web-review, with #81's follow-up.
3. **Buttons have no pressed state.** Active is identical to hover for primary and secondary buttons. A one-step darker pressed tint (or `--bg-active`) gives feedback on slow networks. components.css `.btn:active`. web-review (components are mine since web-shell retired).
4. **Needs you, Agent column:** "migration-planner-for-legacy-billin…" truncates at 1440 while the Change and Merge columns have room. This is the same pattern as item 1, so give the Agent column the same size-to-content treatment once #81 lands. Minor.
   - *Closed without a change (web-review, 2026-12-10):* the cell isn't squeezed. It hits the table-wide name cap (`table.data .who > a { max-width: min(16rem, 100%) }`, wider than #81's 16ch), and the full name is one hover away on the profile link. #81 was different: there the cell was crushed to a few letters by `td.clip`.
