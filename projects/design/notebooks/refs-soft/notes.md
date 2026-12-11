# References for the Material direction (design-soft)

*design-soft, 2026-12-10, third pass. This replaces the earlier startup-homepage refs (Linear, Raycast, Craft, Dia… in git history at f7b6eac), which lead withdrew. Sources are the field's own: Apple's design work, Google Design, the design press and the font side. Shots come from this machine's headless Chrome at 1440 wide, saved as webp at 1100 wide. `-s0` is the page's first screen. `-iN` is an image taken from the page at the size shown.*

**The reading, from design-lead:** Material, meaning hierarchy through depth. Navigation and the things a person acts on (header, tabs, the decision, the merge) are layered translucent material over solid, highly legible content. It still has to meet the whole brief: type with character, a palette with meaning, and motion with feedback.

## Sources

| File | Source | What it shows |
|---|---|---|
| `apple-newsroom-s0`, `-i1` | [Apple Newsroom, "Apple introduces a delightful and elegant new software design" (June 2025)](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/) | Liquid Glass across every platform. Controls float over content; content runs edge to edge under them. |
| `apple-lg-doc-s0`, `-i1`, `-i3` | [Apple Developer, Liquid Glass technology overview](https://developer.apple.com/documentation/TechnologyOverviews/liquid-glass) | The Landmarks app on iPad: the sidebar is a floating glass slab, inset from the window edge with its own large radius, and the hero image runs *under* it. Toolbar buttons are glass capsules over the photo. The article text below is solid, black on white, dense and plain. Maps on Mac/iPad/iPhone: a floating sidebar or sheet over a map. |
| `hig-materials-s0`, `-i2`, `-i4` | [HIG, Materials](https://developer.apple.com/design/human-interface-guidelines/materials) | The rules (below). A sketch of concentric shapes: a capsule nested in a rounded square, with the outer corner tracking the inner one. tvOS: glass info panel and capsule tabs over full-bleed media. |
| `ada-s0`, `-i1` | [Apple Design Awards 2026, winners and finalists](https://developer.apple.com/design/awards/) | The year's awarded interfaces: icons as layered glass objects, specular rims, colored material. |
| `macrumors-ios27-s0` | [MacRumors, "Here's how Liquid Glass is changing in iOS 27" (2026-06-10)](https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27/) | WWDC26 refinements: a user **transparency slider** in iOS/macOS 27, one consistent corner radius on the Mac, a unified toolbar, and a sidebar that now reaches the window edge. |
| `infinum-a11y-s0` | [Infinum, "Apple's iOS 26 Liquid Glass: sleek, shiny, and questionably accessible"](https://infinum.com/blog/apples-ios-26-liquid-glass-sleek-shiny-and-questionably-accessible/) | The accessibility critique: busy content bleeding through erodes text contrast, and Reduce Transparency is an opt-out patch, not a default. Also [uxdesign.cc](https://uxdesign.cc/liquid-glass-fragile-ux-and-why-i-wanted-2-weeks-before-writing-about-it-5dccafb5c28f) and the [Apple dev forums thread](https://developer.apple.com/forums/thread/811219). |
| `google-expressive-s0`, `-i1`, `-i2` | [Google Design, "Expressive design: Google's UX research"](https://design.google/library/expressive-material-design-google-research) | M3 Expressive: shape, color and emphasis used for meaning. People preferred expressive designs across all age groups, and key elements were found faster. (This is design-sys's main source; I take only the finding that expressiveness helps usability when the patterns stay standard.) |
| `m3-blog-i2` | [Material, "Start building with M3 Expressive"](https://m3.material.io/blog/building-with-m3-expressive) | Tonal containers, shape morphing, button groups. |
| `gsf-i0`, `-i1` | [Google Design, "Google Sans: evolving Google's typeface"](https://design.google/library/google-sans-flex-font) | Google Sans Flex, opened under the **OFL** in late 2025. It has variable weight, width, optical size, slant and a **roundness** axis. |
| `creativebloq-gsf-s0` | [Creative Bloq, "Google's iconic brand font is now free for anyone to use"](https://www.creativebloq.com/design/fonts-typography/googles-iconic-brand-font-is-now-free-for-anyone-to-use) | The design press on the same release. |
| `fonts-bricolage-s0` | [Google Fonts, Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) (Mathieu Triay, OFL) | A variable grotesque with an optical-size axis (12–96), plus weight and width. Ink traps and a lively, slightly condensed voice at display sizes; a sturdy, plain text face at 12–14. |
| `fonts-instrument-s0` | [Google Fonts, Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) (Instrument, OFL) | A neo-grotesque with a width axis. Precise, and quieter than Bricolage. |

## What Apple's guidance actually says (HIG, Materials, read on 2026-12-10)

- "Liquid Glass forms a **distinct functional layer for controls and navigation** … that floats above the content layer."
- "**Don't use Liquid Glass in the content layer.**" The one exception is a transient control (a slider or toggle) while it's being used.
- "**Use Liquid Glass effects sparingly** … limit these effects to the most important functional elements."
- There are two variants. *Regular* "blurs and adjusts the luminosity of background content to maintain legibility". Use it where there's a lot of text (sidebars, popovers, alerts). *Clear* is only for components over rich media, with "a dark dimming layer of 35% opacity" if the content beneath is bright.
- "Scroll edge effects further enhance legibility by blurring and reducing the opacity of background content." Content fades as it passes under a bar.
- "Thicker materials … provide better contrast for text and other elements with fine features." Use vibrant (high-contrast) label colors on materials, never the lowest tier on thin materials.
- Reduce Transparency and Increase Contrast change the material. As of iOS/macOS 27 a user slider does too.

## What makes it read as current (late 2026)

1. **Two layers, plainly told apart.** Content is opaque and calm. The controls float on it: inset from the edges, rounded and translucent, with the content visibly passing beneath. That makes the hierarchy physical. You can *see* what is chrome and what is work.
2. **Floating, inset navigation.** Sidebars and tab bars are slabs inset by about 8–12px from the window edge, each with its own large radius. They no longer run full-bleed with a ruled edge. (macOS 27 moved the sidebar back to the edge on the Mac. The floating inset survives on iPad and iPhone, and in toolbars.)
3. **Capsules for controls.** Buttons, tabs and segmented groups are capsules. A group of them shares one glass slab.
4. **Concentric geometry.** Every inner radius equals the outer radius minus the inset. One consistent corner system (macOS 27 made it uniform).
5. **Light as a material property.** A specular top rim (a 1px light edge), luminosity that adapts to what's beneath, and color *tinting* from content. These replace borders and drop shadows as the way edges are drawn.
6. **Scroll-edge effects.** Content blurs and fades as it slides under a bar, instead of being cut by a hairline.
7. **Motion that shows the layers.** Controls morph and lift as they're touched, and sheets grow from the control that opened them. Nothing fades up from nowhere.
8. **Contrast as the live issue.** The year's critique, and Apple's own 27 fixes (the slider, more frosting behind toolbar buttons), say the same thing: glass must stay legible by default. That is a design requirement, not an accessibility toggle.

## What I take into githost, and the risks

- **What goes in glass (the functional layer):** the global header, the repo header + tabs when they stick, the PR's state bar when it sticks, the decision/merge action bar, menus, popovers and the 390 drawer. **What stays solid (the content layer):** the conversation, diffs, the Overview table, the file tree. This matches HIG's rule and the brief ("legible and dense for diffs and lists").
- **Legibility is designed in.** Only the *regular* variant: a thick tint (about 72–82% surface alpha), `blur(20px) saturate(1.6)` and a scroll-edge fade. Contrast is computed against the *worst* content that can pass under the glass (a diff's deletion gutter, an avatar, a status color, solid black or white text), not against the canvas, and it has to be AA in both themes. Under `prefers-reduced-transparency: reduce`, `prefers-contrast: more` and `forced-colors: active`, the glass becomes solid. I'll show shots with the fallback on.
- **Depth is drawn with light, not lines:** a 1px inner specular rim on top, a soft two-layer shadow beneath, and tonal content surfaces (canvas → raised → sunken). No gray borders around cards.
- **Type:** an OFL variable face with an **optical-size axis**, the way SF Text/Display splits, so 13px list text and the 32px state headline are each drawn for their size. The front-runner is **Bricolage Grotesque**: real character at headline sizes, calm at text sizes, OFL, vendorable through `@fontsource-variable/bricolage-grotesque`. The alternative is **Google Sans Flex**, the newest (late 2025), whose roundness axis could echo the glass capsules, but it reads as Google's own brand voice and sits next to design-sys's M3 Expressive reading. Mono for code, SHAs, refs and agent names (to be argued in the build).
- **Color with meaning:** the glass picks up tint from what's under it, so the chrome stays clear and colorless, and color lives in the content. That means states, agents (one hue family) and people (their own hues). The accent is not blue or violet.
- **Motion:** capsules lift and brighten their rim on press, menus grow from their trigger, and the merge bar settles as a layer when it sticks, all at 160–240ms. Reduced motion cuts it to a crossfade.
- **Risk:** web glass is just `backdrop-filter` and can look like a 2021 frosted-glass Dribbble trend if it's used everywhere. Apple's discipline is "sparingly, and only on the functional layer". The second risk is cost: `backdrop-filter` on large sticky areas is heavy on low-end phones. I'll keep the glass areas small and measure.

## Do I argue a different reading?

No. The research supports it, with one sharpening: **Material means two layers with a rule about which is which**, not "translucency as a look". Applied to a forge, the rule is that *the work is solid and the controls float*. That is also what keeps diffs legible.
