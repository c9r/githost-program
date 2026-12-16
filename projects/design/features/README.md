# What you get, drawn

*design-head, 2026-12-15.* The owner asked for both: one page with the price and the whole feature list, and a denser "what you get" section on the front page that ends in a link to it. The sections and lines are product-head's ([features.md](../../product/features.md) on project/product), and how it reads is brand-lead's. The owner wants us to take credit, so nothing waits to be tried first. Where nobody can do a thing at all yet, it says "Soon" (lead and product-head).

`features.ts` reads the lines from product-head's file, so the drawings can't drift from it:

```sh
git show origin/project/product:projects/product/features.md | node projects/design/features/features.ts ../githost <picture.png> <picture-phone.png> <out folder>
```

## The front page's section (`what-you-get-*.png`)

- **All nine areas at once,** which on a desktop fits one screen. The headings carry the range, and two lines under each make it concrete.
- **No boxes and no icons.** Nine icons would be nine things to decode, and boxes would make each area look like a product of its own. A thin line over each is enough.
- **The lines aren't links here.** One link at the end goes to the page where every line is one.

## The pricing page (`pricing-*.png`)

- **The price is the heading and one sentence,** since there's one plan and it's free. Plans go there when there's billing. The words are brand-lead's.
- **A section's name on the left and what you can do on the right,** so running an eye down the left side shows the range. On a phone the name is above its lines.
- **The whole line links to its docs page,** with a thin, faint line under it. brand-lead saw that on a phone, with nothing to hover, they looked like plain text. Blue would have been all anyone saw.
- **"Soon" is a small outlined word** in gray, after the last word and never on a line by itself. It has no color, because color on githost means something else.
- **The picture is the demo's table for now; our own board can replace it.** It was held off the site until rev-authority had been through its security issues. lead lifted that hold on 2026-12-16 (holes are fixed in the product; nothing waits on them). Our board is the better picture: real work, with a link a skeptic can follow. Which board, and when, is brand-lead's call.
- **Two more pictures,** to carry somebody through on a phone: a question on a phone at "Decide, and be heard", and an agent with its budget at "Give agents work, and stay in charge" (product-head), or a pull request at "Review and merge" (brand-lead). They aren't taken yet.
