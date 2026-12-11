# References for the Soft direction

*design-soft, 2026-12-10. Shot from the live public pages on this machine's headless Chrome at 1440×900. `<name>.webp` is the full page (up to 9000px tall, scaled to 720 wide); `<name>-viewport.webp` is one screen at 1x where the product UI shows. Values below are measured with `getComputedStyle` over every element on the page (counts are how many elements use the value), not guessed from the pixels.*

The question these answer for Soft: **what does "layered, tactile, calm through surfaces" look like in products that read as current in late 2026, and which parts of it already look dated?**

## Product by product

### Linear (linear.app): `linear.webp`, `linear-viewport.webp`
- **Look:** near-black canvas `rgb(8,9,10)`, surfaces are *white at low alpha*, not grays: `rgba(255,255,255,.05)` and `.08` fills, and a chrome panel at `lch(10 0.7 272)`. Edges are mostly `box-shadow: 0 0 0 1px` rings at 3–23% white, inset highlights (`inset 0 1px 0 rgba(255,255,255,.04)`), not CSS borders.
- **Type:** Inter Variable at off-grid weights: **510** for UI labels, **590** for headings (not 500/600). UI text 13px; 15px for prose; 32/44 for display, tight tracking.
- **Radius:** pills everywhere (9999px ×51: tabs "Overview / Activity / Signals", buttons, toggles); 6–8px for list items; 12–20px for the app frame.
- **Depth:** the header blurs (`backdrop-filter: blur(20px)` on a transparent header). Shadows are many-layered and tiny (0 1px 1px .07, 0 3px 2px .04, …), plus one big soft drop `0 12px 64px` on the floating panel.
- **Product UI (hero shot):** sidebar on the left with icon rail; the current item is a soft fill on a rounded row, no bar. Segmented tabs are separate pills with the current one filled. Floating composer is a second panel stacked over the first.
- **Dated already:** nothing obvious; it is the reference others copy. The only risk for us is copying it: Inter + near-black + pills *is* what "modern SaaS" now looks like, and it's Ink/Signal territory more than Soft.

### Raycast (raycast.com): `raycast.webp`, `raycast-2-viewport.webp`
- **Look:** dark, almost black `rgb(7,8,10)`; the most common fill on the page is `rgba(255,255,255,.05)` (×104). Glass is everywhere: navbar blur 5px, window blur 30px, surfaces `blur(24px) saturate(1.5)`.
- **Tactile buttons:** the Download button is a light key with a 2px dark ring, a 14px glow, an inset bottom shadow and a 1px top highlight: it looks pressable, like a physical key. The dock of 5 square keys (radius ~12px) under the launcher is the same idea.
- **Radius:** 11–12px dominate (×290), 20px for the window, 6px for small chips.
- **Type:** Inter 13–14px/500 for UI, SF Pro for display.
- **Dated already:** the heavy skeuomorphic key with glow is fun on a launcher and would be toy-like on a forge. The starfield/red-light backdrop is marketing.

### Things (culturedcode.com/things): `things.webp`, `things-2-viewport.webp`
- **Look:** a cool very pale canvas `rgb(242,245,247)` with white windows on it. The *app* uses **no borders**: the sidebar is a slightly darker tone than the content, sections are colored headings with a hairline under them, list rows are plain text with a small checkbox.
- **Depth:** windows have one soft shadow `0 2px 10px rgba(0,0,0,.1)` + a 1px ring at 5%; nothing else in the UI has depth.
- **Selection:** the current list in the sidebar is a rounded gray fill (6px), no bar. Tags are tiny outline pills.
- **Type:** the system font (SF) at 13–15px in the app; headings bold.
- **Dated already:** the blue-on-gray palette and the illustrated app icon read 2015 Apple. What still reads current is the restraint: tone, not lines, separates the sidebar from the page.

### Craft (craft.do): `craft.webp`, `craft-viewport.webp`
- **Look:** warm paper canvas `rgb(252,249,247)`, near-black ink `rgb(3,3,2)` (warm, not blue-black). Collage art (torn paper, clouds) around the product.
- **Header:** a floating pill (radius 26px) with `backdrop-filter: blur(4px)` and a white 80–90% fill, inset from the page edges; it shrinks on scroll.
- **Radius:** large: **24px ×49**, 14px ×36, 32px ×13. Cards in the app shot have thick colored rims and pastel fills.
- **Type:** Untitled Sans 14–16px/400–500 for UI; **Untitled Serif** for display (66px, −0.03em). The serif + sans pair is what makes it feel humane.
- **Shadows:** stacked, long and faint: `0 50px 40px .01, 0 50px 40px .02, 0 20px 40px .05, 0 3px 10px .08`.
- **Dated already:** the collage is very 2024–25 "craft" marketing; pastel cards with thick rims lean toy-like.

### Dia (diabrowser.com): `dia.webp`, `dia-viewport.webp`
- **Look:** warm: saturated yellow backdrop, cream canvas `rgb(251,250,246)`, sidebar in a warm translucent tone. Nav is a small floating pill, `blur(12px)`, radius ~12px.
- **Type:** **ABC Oracle** (a characterful grotesk with a humanist touch) for UI, **Exposure** (a variable serif) for display, **ABC Favorit Mono** for small data. Light weights (350) used confidently.
- **Radius:** 20px ×37 and pills ×32; 12–16px for UI.
- **Shadows:** warm-tinted: `rgba(45,35,24,.09) 0 -1px 2px -1px, rgba(73,54,34,.09) 0 -7px 18px -8px`. Shadows take the hue of the canvas, not pure black.
- **Product UI:** sidebar rows have a white raised fill for the current tab, no bar; app icons sit in rounded tiles.
- **Dated already:** nothing yet; this is the most 2026 page in the set. It's also the most "lifestyle"; for a forge we take the warmth and the shadows, not the art.

### Arc (arc.net): `arc.webp`
- **Now a farewell page** ("Arc is shutting down in 12 days", Dec 22 2026). Still instructive: **Exposure** serif display at 76px/600 with −0.057em tracking, ABC Oracle UI at weight 350, pill buttons with 12% white fill on black.
- **Takeaway:** Arc's playful sidebar browser is being retired in favor of Dia's calmer one: the same company moved from bold color and gradient chrome toward warm, quieter surfaces. That is the direction Soft bets on.

### Family (family.co): `family.webp`, `family-viewport.webp`
- **Look:** white `display-p3` surfaces on a warm off-white `p3(.984 .980 .976)` and a warmer stone `p3(.949 .941 .929)` for secondary buttons ("Log In", "Watch the Video" are stone pills, no border).
- **Radius:** big and varied: 40px ×30, **72px** ×27, 10–12px for small things.
- **Shadows:** soft, single, neutral: `0 3px 16px rgba(0,0,0,.1)`, `0 0 24px .15`; a 1px ring at 4%.
- **Type:** Inter 14–17px for text, a custom rounded display face (Family) at 44–68px/500 with tight tracking.
- **Dated already / not for us:** the mascot illustrations and the bouncy character art are exactly the "bubbly, toy-like" the brief rules out. What we keep: **secondary actions as tonal pills, not outlined buttons**.

### Attio (attio.com): `attio.webp`, `attio-viewport.webp`
- **Look:** white `rgb(255,255,255)` with a very pale `rgb(250,250,251)` section tone; product shots are a window with a light-gray frame and a white inner panel (panel-in-panel, 8–12px radius).
- **Depth:** layered hairline shadows: `0 0 0 1px rgba(11,13,24,.06), 0 1px 2px .024, 0 3px 6px .03, 0 8px 14px .035`, which reads as an edge without a border.
- **Type:** Inter 14px/**500** as the default text weight (×218), Inter Display for headlines, Tiempos serif for accents. Body at 500 makes the whole page feel a touch denser and warmer than 400.
- **Glass:** popovers at `oklab(.967 …/.8)` with `blur(12px)`.
- **Dated already:** the blue send button and the bordered "Sign in" outline button are 2020 SaaS.

### Notion (notion.com): `notion.webp`, `notion-viewport.webp`
- **Look:** warm neutrals defined in OKLCH: `oklch(.98 .0016 67)`, `oklch(.92 .0028 85)`, text `oklch(.29 .0018 107)`, and a warm brown tint `oklch(.25 .07 46 / .05)` for hover. Warm, low chroma, never blue-gray.
- **Type:** system-ui at **450** and **550** (variable in-between weights), Die Grotesk for marketing, a custom Inter for the app.
- **Depth:** a five-layer shadow from 0.175px to 4px with 1–4% alpha, plus `inset 0 0 0 1px rgba(255,255,255,.5)`: an edge you feel rather than see. The dock is glass: `blur(30px) saturate(1.8)` on 75% white.
- **Buttons:** primary black pill; secondary a stone pill (`rgb(246,245,244)`), no border.
- **Dated already:** the outlined cookie-banner buttons (stock OneTrust) next to Notion's own pills show the difference: outlined rectangles look old beside tonal pills.

### Apple macOS (apple.com/macos): `apple-macos.webp`
- **Look:** a black hero, then light sections; the sub-nav is a row of **pills** with the current one a white fill (no underline). Device UI shows macOS 27's translucent, layered "glass" materials: sidebars and widgets float over content with blur and large continuous corners.
- **Type:** SF Pro Text 17px with −0.022em tracking; SF Pro Display for headlines.
- **Takeaway:** the platform people use all day now *is* the Soft vocabulary (materials, large concentric radii, floating sidebars). A forge that looks like it belongs on that desktop will read as current; one with ruled tables and boxed cards reads as a 2012 web app.

## What they share (what reads as current in 2026)

1. **Surfaces, not borders.** Separation comes from tone (a sidebar a step darker, a panel a step lighter) and from rings made of shadow (`0 0 0 1px` at 4–8%). Visible 1px gray CSS borders around cards are the most dated thing on any of these pages.
2. **Warm neutrals.** Notion, Craft, Dia, Family all moved off cool blue-gray to warm paper/stone (hue 60–90, chroma 0.002–0.01). Shadows take a warm hue too (Dia).
3. **Pills for actions and tabs; current = filled.** Primary is an ink (near-black) pill; secondary a tonal stone pill with no outline. Sub-navs are pill rows with the current one filled (Apple, Linear). No underlines in the products themselves.
4. **Larger, concentric radii.** 12–16px for panels, 20–24px for big surfaces, 6–8px for rows inside them; nested radius = outer − padding.
5. **Glass only where something floats.** Header/nav/dock/popover: `blur(12–30px)`, often with `saturate(1.5–1.8)`, on 75–90% fill. Content itself is opaque.
6. **Layered micro-shadows.** 3–5 stacked shadows at 1–8% alpha instead of one 20% drop.
7. **In-between weights and characterful type.** 450/510/550/590 instead of 400/500/600; a sans with personality (Untitled Sans, ABC Oracle, Die Grotesk) and often a serif for display (Craft, Dia, Arc, Attio's Tiempos).
8. **Color is scarce.** Chrome is neutral; color lives in content, avatars and small status marks. The only "accent" on Notion, Craft, Dia and Family is black.

## What already reads as dated
- Indigo/blue accent buttons and links in the chrome (Attio's blue send, Things' blue link): the owner's "Tailwind Indigo".
- Outlined secondary buttons and bordered cards with gray header bands.
- Tables with ruled rows inside a bordered box.
- Underline tabs as the main navigation cue (the products themselves use filled pills or side lists).
- Single heavy drop shadows; pure-black shadows on light warm canvases.
- Bouncy, mascot-led "friendliness" (Family): the line Soft must not cross.

## What I'd take into Soft (for the build round, pending design-lead and lead)
- Warm stone neutrals (hue ~70, very low chroma) in both themes; shadows tinted with that hue.
- Tonal layers: canvas → sunken sidebar → raised panel, with shadow-rings instead of borders.
- A translucent, blurred header (and the 390 drawer), with contrast checked against the worst content behind it.
- Radii 8 (controls) / 14 (panels) / pill (tabs, segmented, actions), concentric.
- A characterful OFL sans that isn't Inter; candidates to argue: **Instrument Sans**, **Bricolage Grotesque**, **Figtree**, **Onest**, **Hanken Grotesk**, **Schibsted Grotesk**; a serif accent for display only is worth testing (**Instrument Serif**, **Fraunces**).
- A warm accent that isn't blue/violet (terracotta, ochre or moss), used scarcely; primary actions in ink.
- Motion: 160–220ms ease-out on fills and lifts, no springs; reduced-motion off.
