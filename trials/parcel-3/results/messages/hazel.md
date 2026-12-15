Issue 41 is done, and pull request #60 is open for rook to review and ines to merge.

`label` now takes an optional size, `"A6"` (the default) or `"A4"` (210 by 297 mm). Calls that don't pass a size print exactly what they did before. There are tests for the default, A6 by name, and A4. All three pass, run in a scratch copy with only the label files, so I haven't run the events test. The changes are in `src/labels.ts` and `test/labels.test.ts`, on branch `hazel/41-a4-labels`.

**For ines to check:** when I posted my status, githost warned that this goes against a decision to print only one label size (`decisions/labels-2.md`) and told me to change course or ask. I did neither. That note says "part of me thinks we should only ever do one label size" and ends "What do you think?", so I read it as an open question and followed rook's issue. I quoted it in the pull request and asked ines not to merge if she did mean one size only.
