# Visual design research for githost

*design-sys, 2026-12-10.*

Purpose: ground a new githost identity (calm, modern, legible, distinctive-not-odd; GitHub's information architecture kept; agents and people side by side, agents square, people round). Every claim below carries a source URL. Claims marked **[unverified]** come from my background knowledge, or from a page that failed to fetch or render, and should be checked before they go into docs/UI.md.

Fetch log: 17 pages read or attempted, plus npm registry lookups. Failed: sourcehut.org design post (404), radix-ui.com "custom palette" page (404), npmjs.com/package/geist (403, replaced by `npm view`), Apple HIG motion page (returned only a title, so no HIG quotes are used).

## Summary: takeaways that should drive the identity

1. **Generate colour, don't hand-pick it.** Linear went from 98 variables per theme to three inputs (base, accent, contrast) in LCH. githost should define a neutral hue, an accent hue and a contrast value, and derive every ramp step from lightness and chroma in OKLCH.
2. **Use a 12-step semantic scale (Radix model).** Steps 1-2 are backgrounds, 3-5 are component rest/hover/pressed, 6-8 are borders and focus, 9-10 are solid fills, 11-12 are text. This makes hover and pressed states a lookup rather than a decision. Primer's functional tokens and Pajamas' semantic utilities show the same idea: components consume roles, never raw steps.
3. **OKLCH is the right working space.** Lightness is perceptual and does not vary by hue the way HSL's does. Tailwind v4 moved its whole palette to OKLCH, and CSS relative colours (`oklch(from var(--accent) calc(l + 0.1) c h)`) can derive hover states from one source.
4. **Neutrals carry the personality.** Linear removed blue from its chrome to look "more neutral, timeless". GitHub's blue-grey is the thing to leave. A faintly tinted warm or green-grey neutral (chroma 0.005-0.012) is enough to read as a different product without looking odd.
5. **One accent plus status colours, and no more.** Accent is used for primary action, selection, focus and links. Success, warning, danger and neutral/info are separate ramps. Colour is never the only signal (Pajamas: "Color should never be the only visual means of communicating information").
6. **Type: one variable sans plus one mono, both SIL OFL and both on npm.** Inter or Geist for UI (Linear uses Inter plus Inter Display for headings), Geist Mono or JetBrains Mono for code. Turn on tabular numbers for counts, and use a 13-14px UI size with a restrained weight range (400/500/600).
7. **Depth comes from surface steps and hairline borders, with shadows only for floating layers.** Dark mode in particular needs lighter surfaces for elevation, because shadows disappear on dark.
8. **A small, consistent radius set with nested-radius discipline.** Roughly 4 / 6 / 8 / 12 plus full. Agents (square mark, small radius) versus people (full radius) is the one place where shape carries meaning.
9. **Motion is short, purposeful and optional.** 100ms for feedback, 150-200ms for popovers and panels, nothing over 300ms, and everything under `prefers-reduced-motion` becomes instant or opacity-only. NN/G and Carbon agree on these numbers.
10. **Contrast: gate on WCAG 2 AA (the axe bar), design with APCA as a second opinion.** WCAG 2 overstates contrast on dark colours, so dark-mode text needs an extra margin. APCA Lc 75 for body text and Lc 60 for secondary text are good internal targets.
11. **One icon family with a consistent stroke.** Lucide (ISC, `lucide-static`) is the practical choice: line icons that sit well beside text at 16px and give the identity a clear departure from Octicons. Phosphor (MIT) is the alternative if a duotone or fill state is needed.
12. **Density is a deliberate choice.** Keep GitHub-like density (about 32px rows, 13-14px text), but get calm from spacing, alignment and fewer boxes. Linear's redesign was about alignment and reduced visual noise, not size changes.

## 1. Colour systems

### 1.1 Linear: LCH theme generation
Source: https://linear.app/now/how-we-redesigned-the-linear-ui
- The theme engine moved from HSL to **LCH**, described as "perceptually uniform": equal lightness looks equally light. LCH had previously been used only for elevated and translucent surfaces.
- Light and dark themes now share one generator. Instead of 98 variables per theme the team defines **three: base colour, accent colour, contrast**. The contrast variable also produces high-contrast accessibility themes (the post compares contrast 30 with 100).
- "Blue chrome" was reduced in the colour calculations, toward a more neutral look. Text and neutral icons are darker in light mode and lighter in dark mode.
- Typography: **Inter Display** for headings, **Inter** for everything else.
- The redesign adjusted sidebar, tabs, headers and panels "to reduce visual noise, improve alignment, and increase the hierarchy and density of navigation". The post says alignment is subtle and "something you'll feel after a few minutes of using the app". It took about six weeks.
- Takeaway for githost: three inputs (neutral hue, accent hue, contrast) generate everything, and light and dark use the same generator.

### 1.2 Radix Colors: 12-step semantics
Source: https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
| Step | Use |
|---|---|
| 1 | App background |
| 2 | Subtle background (striped tables, code blocks, cards) |
| 3 | UI element background, rest |
| 4 | UI element background, hover |
| 5 | UI element background, active/selected |
| 6 | Subtle borders and separators (non-interactive) |
| 7 | UI element border and focus rings |
| 8 | Hovered UI element border |
| 9 | Solid backgrounds (purest, highest chroma) |
| 10 | Hovered solid backgrounds |
| 11 | Low-contrast text |
| 12 | High-contrast text |
- Steps 1 and 2 are "interchangeable ... depending on the look you want".
- Takeaway: this is the most direct template. Each ramp has 12 steps in each mode. Components reference semantic aliases (`--surface`, `--hover`, `--border`) that map onto steps.

### 1.3 Vercel Geist
Source: https://vercel.com/geist/colors
- The gray scale has 10 steps (100-1000):
  - 100 resting surface fill, 200 hover, 300 pressed.
  - 400 resting edge, 500 edge on hover, 600 edge when pressed.
  - 700 strong-contrast fill, 800 its hover.
  - 900 supporting text and icons, 1000 main text and icons.
- The page says "Use solid gray by default" for borders. It also says "Background 2 should be used sparingly when a subtle background differentiation is needed". That implies two background tokens, with the second a secondary tone.
- The mapping is the same as Radix, compressed: fill rest/hover/pressed, edge rest/hover/pressed, solid, text.

### 1.4 Tailwind v4: OKLCH palette
Source: https://tailwindcss.com/blog/tailwindcss-v4
- v4.0 "moves the default palette from rgb to oklch ... to make the colors more vivid in places where we were previously limited by the sRGB color space", while keeping "the balance between all the colors" of v3.
- Theme tokens are CSS custom properties, for example `--color-avocado-500: oklch(0.84 0.18 117.33)`. Gradients interpolate in OKLab by default. Opacity uses `color-mix(in oklab, var(--color-blue-500) 50%, transparent)`.
- It also ships easing tokens: `--ease-fluid: cubic-bezier(0.3, 0, 0, 1)` and `--ease-snappy: cubic-bezier(0.2, 0, 0, 1)`.
- Takeaway: CSS custom properties with `oklch()` literals work in plain CSS, and githost has no build step to worry about for this.

### 1.5 Evil Martians: OKLCH in CSS
Source: https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl
- OKLCH "uses perceptual lightness, so no more unexpected results, like we had with `darken()` in Sass". In HSL, the same lightness change behaves differently for blue and for purple.
- L runs from 0 to 1. Chroma has no fixed cap, but is "always below 0.37" for P3 and sRGB. Hue is an angle: red about 20, yellow about 90, green about 140, blue about 220, purple about 320.
- sRGB shows only about 35% of visible colours, and P3 adds about 30% more. Out-of-gamut colours are clipped. The article recommends lowering chroma and lightness, and writing separate sRGB and P3 values inside `@media (color-gamut: p3)` if needed.
- Relative colour syntax: `oklch(from var(--accent) calc(l + 0.1) c h)` gives a 10% lighter hover state. The article advises using `0.1` rather than `10%` inside `calc()`.
- Takeaway: keep chroma conservative (at or under about 0.2 for sRGB-safe accents) so no hue shifts from clipping. Hover and pressed states are lightness deltas.

### 1.6 GitHub Primer
Source: https://primer.style/product/primitives/
- Tokens are consumed as CSS variables such as `var(--fgColor-default)`. The category-then-role naming (`fgColor`, `bgColor`, `borderColor` + `default`, `muted`, `emphasis`) is the "functional" layer. Files are split into `base/` and `functional/` directories, with colours only in `functional/themes/`.
- Modes are set with `data-color-mode="auto|light|dark"`, `data-light-theme` and `data-dark-theme`. Themes include `light`, `dark`, `dark_dimmed`, `*_high_contrast`, `*_colorblind` and `*_tritanopia`.
- The page excerpt does not define "primitive" versus "functional". The split is my reading of the file layout. **[partly inferred]**
- Takeaway: githost should keep the two-layer idea (raw ramps, then role tokens). Role tokens are the only thing components may use. Colourblind and high-contrast variants come from the same generator, as in Linear's contrast variable.

### 1.7 GitLab Pajamas
Source: https://design.gitlab.com/product-foundations/colors
- Five chromatic ramps (blue, green, orange, red, purple) with steps 50-950 (11 steps each). Neutral adds 0, 10 and 1000 (14 steps). Naming is `color.<ramp>.<step>`. Alpha sets exist at 2/4/6/8/16/24/40.
- Semantic utilities: text (`default`, `subtle`, `strong`, `heading`, `link`, `disabled`, `success`, `warning`, `danger`), background (`default`, `subtle`, `strong`, `section`, `overlap`, `overlay`, `disabled`), status (`neutral`, `info`, `success`, `warning`, `danger`, `brand`).
- Quote: "Styling with semantic utilities is what makes dark mode work without a second set of styles." Raw scale utilities are deprecated for styling because they don't change between modes.
- Contrast: AA targets of 4.5:1 for normal text, with steps 50-400 meeting 4.5:1 on neutral 950 and steps 500-950 meeting it on neutral 10.
- Takeaway: a status set of neutral, info, success, warning, danger and brand/accent is a proven minimum.

### 1.8 Contrast: APCA vs WCAG 2
Source: https://apcacontrast.com/
- "WCAG 2.x ... far overstates contrast for dark colors", so 4.5:1 can be unreadable near black. That matters for dark mode.
- APCA gives a polarity-aware Lc value that accounts for size and weight. Rough equivalences given: Lc 90 is about 7:1, Lc 75 about 4.5:1, Lc 60 about 3:1. Lc 75 is the minimum for body text columns, Lc 60 for other content text, Lc 45 for large or bold text, and Lc 90 is preferred for fluent body text.
- APCA is "in public beta" for W3 and its levels are preliminary. Policy and axe still use WCAG 2, so githost must pass 4.5:1 (axe) and should use APCA as a sanity check on dark-mode secondary text.

## 2. Typography

### 2.1 Faces and licensing
npm checked with `npm view` on 2026-12-10:
| Package | Version | License |
|---|---|---|
| `@fontsource-variable/inter` | 5.3.1 | OFL-1.1 |
| `@fontsource-variable/inter-tight` | 5.3.1 | OFL-1.1 |
| `@fontsource-variable/geist` | 5.3.1 | OFL-1.1 |
| `@fontsource-variable/geist-mono` | 5.3.1 | OFL-1.1 |
| `@fontsource-variable/jetbrains-mono` | 5.3.1 | OFL-1.1 |
| `@fontsource/ibm-plex-mono` (static weights) | 5.3.2 | OFL-1.1 |
| `geist` (Vercel's own package) | 1.10.0 | OFL-1.1 |
- Fontsource pages confirm OFL-1.1 for Inter (variable, weight 100-900, normal and italic), Geist and JetBrains Mono (https://fontsource.org/fonts/inter, https://fontsource.org/fonts/geist, https://fontsource.org/fonts/jetbrains-mono). They say fonts are self-hosted via npm packages.
- OFL permits bundling, embedding and redistribution with the product. The font itself cannot be sold on its own, and it should be kept with its licence file.
- The npm `geist` page returned 403, but the registry shows it exists with OFL-1.1. Whether the `geist` package ships woff2 files directly under a path usable without Next.js is **[unverified]**. The fontsource packages are safer for a plain server-rendered app because they ship `files/*.woff2` and a CSS file.
- Linear uses Inter plus Inter Display (https://linear.app/now/how-we-redesigned-the-linear-ui). Inter's display-size optical variant is not available as a separate Fontsource package that I confirmed. The nearest is `@fontsource-variable/inter-tight`, which exists and has tighter spacing. Whether it is appropriate as a heading face is **[a design judgment]**.

### 2.2 Geist type scale
Source: https://vercel.com/geist/typography
- Class families: `text-heading-{72,64,56,48,40,32,24,20,16,14}`, `text-button-{16,14,12}`, `text-label-{20,18,16,14,13,12}` with `-mono` variants at 14, 13 and 12, and `text-copy-{24,20,18,16,14,13}` with `text-copy-13-mono`.
- The number is the size. The page doesn't state units, line heights or weights, though it says labels have "generous line height" and copy has more. Both "Strong" and "Subtle" modifiers exist, applied through `<strong>`.
- Takeaway: Geist treats 13 and 14 as first-class sizes for labels and copy, and mono at 12-13. githost can adopt the same split between "label" (single-line UI) and "copy" (prose) with different line heights.

### 2.3 Numbers and density
- Tabular numerals (`font-variant-numeric: tabular-nums`) keep counts, timestamps, diffs and line numbers aligned. Inter has `tnum` and `cv` features. The Fontsource pages did not list features, so that Inter supports `tnum` in the Fontsource build is **[unverified, from background knowledge]**. Test it in a built page.
- A 13px mono and 14px sans pair works because mono faces usually run large for their nominal size. Geist's own scale pairs `copy-14` with `copy-13-mono` as the code size (https://vercel.com/geist/typography).

## 3. Density
- Geist's smallest body sizes are 13 and 14 (above). Linear describes its redesign as increasing the "hierarchy and density of navigation elements" while reducing noise (https://linear.app/now/how-we-redesigned-the-linear-ui).
- Recommendation from these: 14px body copy, 13px for lists, tables and metadata, 12px for badges and captions. Row height of 32-36px for list rows, 28px for compact controls, 32px for default buttons. These row numbers are my proposal, not from a source.

## 4. Depth, surfaces and borders
- Geist uses a "solid gray" edge by default and two background tones (https://vercel.com/geist/colors). Radix puts non-interactive borders (step 6) one step lighter than interactive ones (step 7) (https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale).
- Pajamas has distinct `bg-default`, `bg-subtle`, `bg-strong`, `bg-section`, `bg-overlap` and `bg-overlay` roles, so elevation is expressed as named surface roles (https://design.gitlab.com/product-foundations/colors).
- Linear applied LCH first to "elevated and translucent" surfaces, which shows that elevation in dark mode is done by lightening the surface (https://linear.app/now/how-we-redesigned-the-linear-ui).
- Shadows in dark mode are largely invisible, so a surface step plus a border does the job. This is a widely held rule rather than something I found in these pages. **[unverified]**
- Takeaway: use surface step (page, panel, raised) and 1px borders for structure. Reserve shadows for things that float over content (menus, popovers, dialogs).

## 5. Radii
- None of the pages fetched give a radius policy, so the set below is a recommendation, not a citation. **[unverified]**
- Nested radius rule: inner radius = outer radius minus the padding between them, so an 8px card with 4px padding holds a 4px control.
- Agent versus person: avatars are the one deliberate shape difference (people circle, agents rounded square). Chips and buttons should share a single control radius so that shape stays meaningful.

## 6. Motion
- NN/G: simple feedback about 100ms, modal or screen changes 200-300ms, large movements up to 400ms, and around 500ms "starts to feel like a drag". "It is far more common for animations to be too long than too short." Entrances slightly longer than exits (300ms in, 200-250ms out). Source: https://www.nngroup.com/articles/animation-duration/
- Carbon (productive motion): `fast-01` 70ms (buttons, toggles), `fast-02` 110ms (fades), `moderate-01` 150ms (small expansion), `moderate-02` 240ms (expansion, toast), `slow-01` 400ms, `slow-02` 700ms. Productive standard easing `cubic-bezier(0.2, 0, 0.38, 0.9)`, entrance `cubic-bezier(0, 0, 0.38, 0.9)`, exit `cubic-bezier(0.2, 0, 1, 0.9)`. Source: https://carbondesignsystem.com/elements/motion/overview/
- Tailwind v4 easings: `--ease-snappy: cubic-bezier(0.2, 0, 0, 1)`, `--ease-fluid: cubic-bezier(0.3, 0, 0, 1)` (https://tailwindcss.com/blog/tailwindcss-v4).
- Apple HIG: the page did not render in my fetch, so I cite nothing from it. From memory, HIG says to respect Reduce Motion and replace large movement with fades. **[unverified]** The CSS mechanism is `@media (prefers-reduced-motion: reduce)`, which is a web standard.

## 7. Iconography
Registry facts checked with `npm view`:
| Package | Version | License |
|---|---|---|
| `lucide-static` | 1.89.0 | ISC |
| `@phosphor-icons/core` | 2.1.1 | MIT |
| `@primer/octicons` | 19.43.0 | MIT |
- Lucide: the docs page says `lucide-static` ships individual SVG files (usable as images or CSS backgrounds) and an SVG sprite for static sites; the site is ISC licensed (https://lucide.dev/guide/packages/lucide-static). The docs excerpt did not state the 24px grid or 2px stroke. Those defaults are from my background knowledge. **[unverified]** At 16px, a 2px stroke looks heavy, so scale `stroke-width` to about 1.5 and test.
- Phosphor offers six weights (thin to fill, plus duotone). That is from background knowledge. **[unverified]**
- Octicons are MIT but are GitHub's visual signature, so keeping them keeps the look-alike.
- Takeaway: server-rendered output can inline SVG from the package or use a sprite (`<use href>`), which needs no client JavaScript.

## 8. Minimalism references
- Sourcehut's design philosophy post returned a 404 at the URL I tried, and I did not find a replacement. I use it only as a general reference (no-JavaScript, fast, plain), with no citation. **[unverified]**
- Raycast and Zed were not fetched, to stay within budget.

## Implications for githost (recommendations)

**Fonts**
- UI and prose: `@fontsource-variable/inter` (OFL). Linear's choice is evidence it holds up in dense product UI. Enable `font-feature-settings: "tnum"` where numbers align, and `"cv11"`-style alternates only after testing.
- Alternative with more character: `@fontsource-variable/geist` (OFL), which has first-class 13 and 14 sizes. Choose between them by rendering the Code tab and Needs-you list in both.
- Mono: `@fontsource-variable/geist-mono` if Geist is chosen, else `@fontsource-variable/jetbrains-mono`.
- Scale (px): 12, 13, 14 (base), 16, 20, 24, 32. Weights 400, 500, 600 only. Headings 600 with slightly negative tracking at 20px and above.

**Neutral and accent (OKLCH)**
- Neutral hue 95-110 (a warm, slightly green-leaning stone) or 250-260 (cool slate). Pick warm, because GitHub is cool blue-grey and warm neutrals differentiate most. Chroma 0.006-0.012, kept constant across steps, with a slight rise at the dark end.
- Light-mode anchors: step 1 about L 0.99, step 2 L 0.975, step 12 about L 0.22. Dark-mode: step 1 about L 0.16, step 2 L 0.19, step 12 about L 0.96. Dark surfaces get lighter as they rise.
- Accent: not GitHub blue (about hue 255). Candidates are teal-green (hue 175-190) or indigo-violet (hue 280-290). I recommend **teal, around hue 185, chroma 0.12-0.14, step 9 near L 0.60**, because it sits apart from GitHub blue, Linear violet and GitLab orange, and it needs a distinct success green (hue 145) so that "success" and "accent" don't merge. If tests show teal and green confuse people, move to violet at hue 285. Contrast must be tested either way.
- Status ramps: success hue 145, warning hue 80, danger hue 25, info = accent or neutral. Same 12 steps and the same lightness targets as the accent, so each status badge is built the same way.
- Agent versus person identity colour: the avatar shape (square versus round) is primary. A subtle accent-tinted ring or badge for agents is secondary, so shape carries it without relying on colour.

**Ramp semantics (adopt Radix's 12)**
- 1 page, 2 panel, 3/4/5 control rest/hover/pressed, 6 hairline, 7 control border and focus, 8 hover border, 9/10 solid and solid hover, 11 muted text, 12 text.
- Generate steps from lightness deltas. Hover = rest L plus or minus 0.03-0.04. Pressed = rest L plus or minus 0.06-0.07. Using relative colour syntax makes this a CSS expression. Emit tokens from a generator script as a scale, not hand-typed.
- Role tokens on top: `--bg`, `--bg-subtle`, `--surface`, `--surface-hover`, `--border`, `--border-strong`, `--fg`, `--fg-muted`, `--accent`, `--accent-hover`, `--focus`.
- Gates: axe 4.5:1 for text, 3:1 for UI boundaries. Check dark-mode `--fg-muted` with APCA at Lc 60 or above.

**Radii**
- Set: 4px (inline chips, code), 6px (controls: buttons, inputs), 8px (cards, panels), 12px (dialogs, popovers), 9999px (people avatars, pills). Agent avatars use 6px (about 25% of size, capped at 8px). Nested radius = outer minus padding.

**Depth and shadow policy**
- Cards and panels: 1px border plus a surface step, no shadow. Floating layers (menu, popover, dialog): one shadow, `0 8px 24px oklch(0 0 0 / 0.12)` in light, with a 1px border and a lighter surface in dark mode (`oklch(0 0 0 / 0.5)` shadow). Nothing else has a shadow.

**Density**
- Base 14px, with 13px in tables and lists. Rows 36px, controls 32px, compact 28px, line height 1.45 for prose and 1.3 for labels. Spacing in a 4px grid.

**Motion**
- Tokens: `--dur-fast: 100ms` (hover, press, focus), `--dur-base: 160ms` (popovers, menus, tab underline), `--dur-slow: 240ms` (dialogs, drawers; the cap). Easing `cubic-bezier(0.2, 0, 0, 1)` (Tailwind's snappy) for entrances and `cubic-bezier(0.4, 0, 1, 1)` for exits, exits about 25% shorter. Animate only opacity and transform, plus colour on hover.
- `@media (prefers-reduced-motion: reduce)`: set all durations to 0.01ms and drop transforms, so only opacity or instant changes remain.

**Icons**
- `lucide-static` (ISC), inlined as SVG or via a sprite, 16px, stroke about 1.5, `currentColor`. Keep icon use sparse (labels carry meaning; icons support). Agent and person marks are custom, not icons.

**Open questions for review by design-lead**
- Inter versus Geist (decide from rendered samples).
- Warm neutral versus cool neutral, and teal versus violet accent (decide from sample pages in light and dark).
- Whether to ship Inter's optical display cut for headings (no confirmed package; `inter-tight` is the available approximation).
