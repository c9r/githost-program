# githost's brand kit

*brand-kit, 2026-12-14. Brief from brand-lead: a kit like VizMode's (`notes/vizmode-brand-kit.md` on owner-side/convergence), learning from what VizMode would do differently.*

## Where it stands

githost `brand/` holds the mark's masters, the kit and the one command that remakes them all:
- `brand/mark/`: the masters. `g-critter.ts` (moved from `identity/g-critter/`, on githost's vendored colony kit), `wordmark.svg` (the outlined word, lifted from the shipped lockup), and `lockup.ts`, `icons.ts`, `social.ts`, which set them.
- `brand/render.ts`, run as `pnpm brand`: writes the lockups, favicon.svg and .ico, the app icons, PNG icons, maskable, badge, social card, and every upload file. It replaces `identity/g-critter/assets.ts` and `social.ts`, and githost's `scripts/favicons.ts`.
- `brand/kit/README.md`: opens with "Where to upload what", one row per slot, each with its menu path, file, the platform's requirement quoted and linked, and any further step. Then the slots that don't exist.
- `brand/kit.ts` and `brand/test/kit.test.ts`, the gate's new `brand` suite, check each upload file's dimensions, format and bytes against the requirement, check the README's table against the files, and check the served SVGs against the masters.

## Decisions

- **The generator moved into githost.** It only needed `spine`, `squircle` and `CREATURE`, and githost's vendored `colony.ts` already has them, identical. With the generator in githost, a mark change is one edit, one command and one commit. The program's `identity/g-critter/` keeps the review boards' code, frozen, and no longer writes into githost.
- **Proof that the move kept every file:** the first `pnpm brand` reproduced every served SVG, PNG icon, the badge and favicon.ico byte for byte. The social card's bytes changed, but not a single pixel did (pixelmatch). Running it a second time changes nothing (checked by hash).
- **Rendering stays in Chrome**, as before (playwright-core, `$PROGRAM_BROWSER` or the installed Chrome). It's what shows the files, the social card needs fonts and HTML anyway, and it kept the existing bytes. resvg would add a native dependency and change the pixels.
- **The test doesn't rerender the bitmaps,** because that needs a browser. It checks them as files: dimensions, format and size. It compares the SVGs exactly, because those are pure functions of the masters.
- **One drawing serves every upload:** the night tile, full bleed, with the critter in the central 80%. Each of these slots crops it, and the 80% circle survives every crop.
- **One thing about the look changed: the stem now runs off the edges** of that drawing, and so of the maskable icon. Before, the stem was cut at the 80% box, so in a round crop (Google, GitHub's badge) it stopped in mid-air inside the circle (`1-stem-before-after-crops.png`). The critters' stems always run out of their rounds. The OAuth logos the owner uploaded before this are the old cut. They're fine to keep, and swapping them in is optional.
- **Each slot gets a file named for it,** even where the bytes match (the GitHub OAuth, Stripe and Claude directory files are the same 512 drawing). The owner never has to work out which file fits which slot, and all of them are generated, so a copy can't drift.
- **The README names the product's served files and links to them rather than copying them** (MCP icons, favicon set, manifest, social card). Each file lives in one place.

## Slots, and what I found

Read live on 2026-12-14. The quotes and links are in githost `brand/kit/README.md`.
- Google consent logo: 120 square, 1 MB, JPG/PNG/BMP. A new logo triggers verification for an external app in production.
- GitHub OAuth logo: under 1 MB, at least 200 px. The badge background color is a separate field that appears after upload; set it to `#071019`.
- GitHub org avatar: GitHub states no rule for organizations. The profile rule is under 1 MB, under 3000 px, about 500 recommended.
- **Stripe** (githost uses Stripe for plans): a square icon, JPG/PNG, under 512 KB, at least 128 px. Brand color `#071019` and accent `#19648c` are recommended. The logo field is left empty.
- Claude Connectors Directory: the listing asks for an icon, with no published spec.
- **Claude's MCP App icon:** githost's MCP server ships MCP App views. Claude takes an app's icon only from `serverInfo.icons` as a `data:` URI, 64–128 px and under 10 KB, and "doesn't fetch an icon from a URL". The kit has the file (128, about 6 KB). **Not wired:** `apps/gateway/src/mcp/mcp.ts` lists URL icons only. Adding the data: URI is a gateway change for whoever owns the MCP server.
- MCP spec icons (2025-11-25, unchanged in 2026-07-28): `theme` is optional, and the same origin is a SHOULD. The served icons need no `theme`, since one is an opaque tile and the other follows the color scheme.
- Social card: Meta wants at least 1200×630 and 8 MB or less; LinkedIn wants 1200×627 and 5 MB or less. X's docs couldn't be read (developer.x.com returned 402).
- These have no slot: Cloudflare (Access takes a URL, and githost doesn't use it), crates.io, and npm (githost publishes nothing).

## The owner's manual steps

1. Upload each file in githost `brand/kit/` to its slot, following the README's table.
2. GitHub OAuth app: set the badge background color to `#071019`.
3. Stripe: set the brand color to `#071019` and the accent to `#19648c`.
4. Google: expect brand verification once the logo is set on a production external app.

## Not done, and why

- **Screenshots weren't retaken:** no screenshot shows a file that changed. The lockups and favicon are byte-identical; only the maskable icon and the upload files changed.
- **No banners for X, LinkedIn or YouTube, and no directory screenshots:** no slot needs one yet. Add them as rows when a real slot appears.
