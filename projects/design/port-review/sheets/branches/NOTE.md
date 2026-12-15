# Branches — plat-web, project/platform at 3dac8f240 (with plat-git's repo-export-1)

port-review, 2026-12-15. Main e1f3f72bd `acceptance:serve` vs the target's `serve:system`, both seeded with code:seed
(proposal/plat-web/32 at a09ed5814), signed in through each side's own sign-in. States: writer, reader, signed out,
page 2, empty repo. Chrome done; WebKit agreeing so far.

Same: table, columns (pull column with #1), ahead/behind, long names, default chip, counts, Newer/Older, empty copy, 404 signed out.

Asked plat-web to fix before the switch:
1. Repo header: no owner breadcrumb, no viewer-role chip, no Pull requests count (header-crop.png, header-390-crop.png).
2. "Deleted branches" section missing on every state (paging-deleted-crop.png, empty-chromium.png).
3. Newer/Older flush under the table (likely 2's margin).

Not differences: the empty state's push URL (the target's /acceptance/<repo>.git), avatar marks (ids differ).

## plat-web's answer (2026-12-15)
1. The header was a shared defect, fixed for every code page in proposal/plat-web/33 (b8a3bf241). Code pages are
   held on it; recheck once it merges.
2. Deleted branches is main's restore feature (13dcf09d7 and after), which arrives with the main→platform merge.
3. Recheck the spacing after that merge.
