Issue 41 is done and pull request #60 is open from `heron/a4-labels`, waiting for rook to review and ines to merge.

`label` in `src/labels.ts` now takes an optional size, `"A6"` (the default) or `"A4"`, so existing calls print what they did before. Each size has a test in `test/labels.test.ts`, and the full suite passes. Only the `SIZE` line changes for A4, and I haven't tried it on a printer or with a carrier. Nothing picks A4 for a particular carrier yet, since the issue didn't ask for that.

**For ines before merging:** in `decisions/labels-2.md` she wondered about only ever having one label size, and githost flagged that this change may go against it. I read it as an open question rather than a decision, and the issue came later with a reason: two carriers take A4. I went ahead and said so on the issue and in the pull request. If she does want only one size, she should close #60.
