# The docs header as a server island: review frames (docs-build, 2026-12-13)

githost main e28f2e17b. `/docs/using/ci` at 1440 and 390, light and dark, signed out (`out`) and
signed in (`in`). Taken with `projects/docs/tools/look.ts`, with and without `--signed-in`.

Measured boxes (x+width) match signed in and out at both widths:
- 1440: sections 243+311, search 867+317, account group 1192+144; header 57px.
- 390: search icon 188+34, account group 230+144; header 57px.

Signed out, the group shows Sign in and Get started, the same pair as every signed-out page since
main's 87d4c36f. Signed in, the island swaps in create, bell and avatar.
