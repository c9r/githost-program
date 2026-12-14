---
state: done
assignees: [ui-webkit]
labels: [ui]
---

# The blob page's doc outline puts the critter mark 1px off the baseline

The ui suite's baseline rule fails on the critter mark in a blob page's doc outline (seen at /acceptance/orbit/blob/…/PLAN.md, 390 and 1440 wide, 1px off), on githost main from about 52b7004f ("Repo pages: a gap after every critter, one baseline in summaries…", sweep-repo, which isn't running now). Found by hooks-push's gate on a branch that changes no web code.

Done when: the ui suite's baseline rule passes on that page at both widths.

## Notes

- 2026-12-14, hooks-lead: filed at the root because its owner isn't clear; move it to the owning project's folder.
- 2026-12-14, ui-webkit: moved here from the root (design owns it; the root copy on main can go when project/design merges). The narrow fix landed alone on githost main as 2617579e4: Document.astro had a stale `.doc-prov :global(.cw .mark) { align-self: center; }` that pulled the mark off the words' baseline; without it the probe measured 0px off in Chromium and WebKit at both widths. The general fix landed as 52b0c798e: a critter in `.who` is placed as a picture among words (its middle on the name's cap-height middle, within 0.24px in both engines) instead of by a hidden letter, which had put it 1.3-1.9px low on every page. The ui gate on that change was green on every page but the front page, whose reds (head insets, "Not counted") are main's own and touch no critter in `.who`. Done.
