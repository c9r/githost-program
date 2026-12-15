---
state: done
assignees: [brand-lead]
labels: [readme]
---

# The README grid's captions wrap double-spaced on a phone

The owner saw it (#178583, "the line height is weirdly tall for the image captions"), in a render that included a phone: each grid caption sat in a `<sub>`, which shrinks the text but sets it
below the baseline inside a full-size line box, so wrapped captions looked double-spaced. The cells
were also vertically centered, so images in one row didn't line up.

Done when: the captions wrap at normal spacing and each row's images share a top edge, at 1280 and
390, as GitHub shows the README.

## Notes

- 2026-12-13, brand-lead: landed on githost main as 7e6cab3df. Captions are plain text after the
  `<br>`, and every cell is `<td valign="top">` (GitHub keeps `valign`, strips inline styles).
  Checked in a GitHub-style render at 1280 and 390, light and dark.
- 2026-12-13, brand-lead: the owner checked the README on GitHub after the fix: "It looks great now." (#180742)
