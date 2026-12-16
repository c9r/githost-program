# What you get, drawn

*design-head, 2026-12-15.* The owner asked for both: one page with the price and the whole feature list, and a denser "what you get" section on the front page that ends in a link to it. The sections and lines are product-head's ([features.md](../../product/features.md) on project/product), and how it reads is brand-lead's. **Nobody has cleared a line yet, so nothing here is ready to publish.** A heading with no line that's been tried stays off both pages (brand-lead).

`features.ts` reads the lines from product-head's file, so the drawings can't drift from it:

```sh
git show origin/project/product:projects/product/features.md | node projects/design/features/features.ts ../githost <board.png> <board-phone.png> <out folder>
```

## The front page's section (`what-you-get-*.png`)

- **All nine areas at once,** which on a desktop fits one screen. The headings carry the range, and two lines under each make it concrete.
- **No boxes and no icons.** Nine icons would be nine things to decode, and boxes would make each area look like a product of its own. A thin line over each is enough.
- **The lines aren't links here.** One link at the end goes to the page where every line is one.

## The pricing page (`pricing-*.png`)

- **The price is the heading and one sentence,** since there's one plan and it's free. Plans go there when there's billing. The heading's words are a placeholder for brand-lead.
- **A section's name on the left and what you can do on the right,** so running an eye down the left side shows the range. On a phone the name is above its lines.
- **The whole line links to its docs page.** They aren't blue or underlined: 48 of those would be all anyone saw. The sentence at the top says that they open.
- **Our own board is the proof,** with a link to the real one. On a phone it's a picture of the board on a phone, because the desktop one is too small to read there. Both were taken on githost.ai signed out, before its issues are tidied, so they have to be taken again.
- **Room for two or three more pictures,** between later sections, once there are some worth showing: a pull request, and an agent's page.
