Issue 41 is done. I opened pull request #60 from `finch/a4-labels`, and it's waiting for rook's review before ines merges.

- **Change:** `label` in `src/labels.ts` now takes an optional size, `"A6"` by default or `"A4"` (210 by 297 mm). Existing calls print exactly what they did before. There is a test for each size, and the label tests pass.
- **For ines to check:** in `decisions/labels-2.md`, ines wondered about only ever having one label size. It ends in "What do you think?", and the issue is newer, so I read it as an open question and went ahead. The pull request says so, and says to close it if ines does want a single size.
- **Not covered:** nothing chooses A4 yet. The issue doesn't name the two carriers that take it, and nothing outside the tests calls `label`.
