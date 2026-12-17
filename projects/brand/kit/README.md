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
- **The upload drawings follow the owner's spec (2026-12-14, through lead and brand-lead), after two rounds:**
  - First I used the maskable drawing everywhere: the night tile, with the critter inside the central 80%. The owner corrected that: GitHub pads its badge itself, so its logo is the full-bleed, opaque night app icon.
  - Then I checked each platform for whether it pads or crops on its own. GitHub's org avatars are rounded squares (Primer). Stripe and Claude say nothing. The full-bleed icon serves all of them, with no padding of our own.
  - **Google** doesn't pad. Its logo is the same night drawing inside the central 80%, without the tile or its warm glow, on a transparent ground, at 512 (the owner's size; Google's help says 120 "for the best display results"). It's faint on a white consent screen. That was looked at and is the owner's call.
  - Along the way I tried a transparent day drawing with a mid-blue glass line (`#4a8fc2`), which read on light and dark grounds alike. The owner didn't ask for it and it was dropped, so nothing ships with it.
- **The upload files are rasterized with resvg** (@resvg/resvg-js 2.6.2), not a browser: the owner's call. The PNGs match the vector exactly. Against Chrome's icon-night-512.png, the GitHub logo differs in only 449 antialiased edge pixels. The served bitmaps, favicon.ico and the social card are still drawn in Chrome; moving those to resvg is next (the card's HTML text has to become SVG text with an embedded font).
- **The MCP App icon is 64 px:** at 128 the drawing is about 15 KB, over Claude's 10 KB. At 64 it's about 7 KB.
- **The stem in the maskable icon** runs off the edges (`1-stem-before-after-crops.png`). Before, it stopped in mid-air inside every round crop.
- **Each slot gets a file named for it,** even where the bytes match (the GitHub OAuth, Stripe and Claude directory files are the same 512 icon). The owner never has to work out which file fits which slot, and all of them are generated, so a copy can't drift.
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

1. Upload each file in githost `brand/kit/` to its slot, following the README's table. GitHub's OAuth logo is the night icon the owner already uploaded. Google's is now `githost-oauth-google-512.png`.
2. GitHub OAuth app: set the badge background color to `#071019`.
3. Stripe: set the brand color to `#071019` and the accent to `#19648c`.
4. Google: expect brand verification once the logo is set on a production external app.
5. Claude's MCP App icon only takes effect once the gateway puts `githost-mcp-app-icon-64.png` into `serverInfo.icons` as a `data:` URI, which it doesn't do yet. Whoever owns the MCP server should make that change.

## Not done, and why

- **Screenshots weren't retaken:** no screenshot shows a file that changed. The lockups and favicon are byte-identical; only the maskable icon and the upload files changed.
- **No banners for X, LinkedIn or YouTube, and no directory screenshots:** no slot needs one yet. Add them as rows when a real slot appears.

## Landing status (brand-kit, 2026-12-14, before the platform restart)

- Four commits on githost `proposal/brand-kit/1` (tip 0279021b9), based on main b9b09d91f, not yet on main.
- Gate on that base: everything passes except the following.
  - **ui**: the pill baseline rule fails on main too; design-head fixed it at 2f295032f.
  - **selfhost**: the ENOENT seen under the full parallel gate was load. Run alone, it passed.
  - **api/2 "scoped agents … reach the owner's agent (MCP)"**: failed twice on my branch and passed once on main 131b2688b. Not yet explained; the branch touches no gateway code.
- Next: rebase onto current main (which has 584c509b4 on MCP loopback origins and 47e40cbf9 on colony.ts), rerun the gate, and if scoped-agents still fails, run it on main alone to compare.
