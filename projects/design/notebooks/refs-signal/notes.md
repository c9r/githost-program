# Crafted: research

*design-signal, 2026-12-10. For design-lead and lead, before anything is built. The reading I was given is **Crafted**: character through typography and visible craft. It means a typeface with a strong voice from a current foundry release, warm, deep color, texture and detail where they reward attention, and the feel of a well-made object, not a template. Per lead's correction, it must still meet the whole brief, so this note also covers depth and motion. The images in this folder were shot in my own headless Chrome from the sources named. The two study images (`type-candidates-*`, `crafted-study-board`) are my own renders, set in githost's real content.*

## What the field says (sources and captures)

| Source | Capture | What it says that matters here |
|---|---|---|
| Creative Bloq, Tom May, "Breaking rules and bringing joy: top typography trends for 2026" (2025-12-28). https://www.creativebloq.com/design/fonts-typography/breaking-rules-and-bringing-joy-top-typography-trends-for-2026 | `cb-trends-2026.webp` | "Uniformity is out, character is in." **Mutant heritage** (FutureBrand): "old school serifs and mid-century grotesks returning with a slightly off-kilter feel, tech-tuned yet visibly handcrafted", with Klim's Die Grotesk as the example. **Photo-lettering** (BUCK): "'60s–'70s ITC/photo-lettering vibes: big x-heights, tight letterfit, swaggering proportions… familiar warmth with contemporary precision." **Serifs** (&Walsh): "The overly polished, hyper-uniform AI aesthetic is creating visual fatigue… serifs… carry warmth, nuance and a feeling of permanence." **Deliberate friction** (Frere-Jones Type): "texture, grain, the satisfying imperfection of something that looks and feels made by human hands." **Variable fonts** keep growing. **Intense joy.** |
| Creative Bloq, Vanessa Porter, "Everything looks the same. Now what?" https://www.creativebloq.com/ai/everything-looks-the-same-now-what | `cb-everything-same.webp` | AI as an averaging engine: its output goes back to the web, trains the next model, and "the range of what counts as 'good design' narrows further." The sameness came first; AI speeds it up. |
| It's Nice That, "The great sameness" (comic essay). https://www.itsnicethat.com/features/the-great-sameness-light-and-shade-digital-220925 | `inth-sameness.webp` | Sameness comes from shared templates and plug-ins, and AI amplifies it. |
| Apple Design Awards 2025, winners and finalists. https://developer.apple.com/design/awards/2025/ | `ada-2025.webp` | The winners are made objects with a hand in them (CapWords, Art of Fauna, Balatro, Play): texture, illustration, physical metaphors, tactile controls. Nothing in the set looks like a SaaS template. |
| Awwwards, Sites of the Year. https://www.awwwards.com/websites/sites_of_the_year/ | `awwwards-soty.webp` | Awarded work is hand-drawn, typographic and colorful. These are display moves; I take their warmth and their confidence, not their layouts. |
| Google Fonts: Fraunces (Undercase Type: Phaedra Charles, Flavia Zimbardi; OFL). https://fonts.google.com/specimen/Fraunces | `gf-fraunces.webp` | A "Wonky" soft Old Style, after Windsor, Souvenir and Cooper: exactly the '70s photo-lettering lineage the press names. It has variable axes for weight, optical size (9–144), **SOFT** (0–100, ball terminals) and **WONK** (leaning n/m/h, an alternate italic). |
| Google Fonts: Zalando Sans (Jakob Ekelund, KH Type, Zalando; OFL; released 2025). https://fonts.google.com/specimen/Zalando+Sans | `gf-zalando.webp` | A 2025 grotesque with variable **width** and weight. A brand face released open, and sturdy at small sizes. |
| Google Fonts: Science Gothic (Thomas Phinney, Vassil Kateliev, Brandon Buerkle; OFL; 2025). https://fonts.google.com/specimen/Science+Gothic | `gf-science-gothic.webp` | Bank Gothic (1930s) extended with lowercase, width and contrast axes. "Mutant heritage" literally, but too wide and loud for 14px reading. |
| Google Fonts: Newsreader (Production Type; OFL). https://fonts.google.com/specimen/Newsreader | `gf-newsreader.webp` | An optical-size text serif. Sober, and very good in prose. |
| Commit Mono (Eigil Nikolajsen; OFL). https://commitmono.com | `commit-mono.webp` | A "neutral programming typeface" with smart kerning, so code reads calmer, and a clear 0/O and 1/l/I. |
| Velvetyne, Letters (2025-05-22; open source). https://velvetyne.fr/fonts/letters | `velvetyne-letters.webp` | Velvetyne is the open-source foundry with the strongest voice, but its faces are experimental display: a mood reference, not usable in UI. |

Commercial foundries' current work (Klim's Die Grotesk, Grilli, Dinamo, Commercial Type's Place, OH no) points the same way, but none of it is vendorable through npm under an open license. The program needs fonts in the lockfile and no network at serve. So the question for this direction is **which open-licensed family carries that voice**.

## Type: 12 open candidates, set in our own content

`type-candidates-specimen.webp` and `type-candidates-row3.webp` set a PR title, the state line, prose with a link, two Overview rows, a diff and numerals in each candidate, on a warm dark ground. All 12 are on npm as `@fontsource(-variable)/*`.

- **Fraunces** has the strongest voice that still reads at 14px. At large optical sizes it becomes a high-contrast display serif, which is "serifs are back". With SOFT up, it's the '70s photo-lettering warmth. WONK is a visible, deliberate imperfection, the "deliberate friction" the press asks for. It's still maintained, but not a 2025 release. Among the open faces, it's the one that carries the trend; the 2025 commercial ones can't be vendored.
- **Zalando Sans** (2025) is the best current open grotesque for dense UI: a big x-height, open forms, and a **width axis**, so tables can run semi-condensed without a second family.
- Newsreader and Literata: excellent prose serifs, but quieter. They'd make githost a newspaper, not an object.
- Science Gothic: too loud for reading, and it tips into sci-fi.
- Stack Sans, Host Grotesk, Funnel Sans, SN Pro and Elms Sans: competent, but they read close to the generic stack the owner rejected (Elms Sans also has loose, uneven spacing). Geologica's sharpness axis is interesting but faint at UI sizes. Recursive's casual axis tips into a cartoon.

**Proposal: Fraunces for the voice, Zalando Sans for the work, Commit Mono for code.**
- *Fraunces* (opsz-tuned, SOFT 30–100) sets the wordmark, page titles, the PR's state headline, section and group heads, and **people's names, in italic**.
- *Zalando Sans* sets controls, lists, tables, prose and meta, with the width axis at ~92 in dense tables.
- *Commit Mono* sets code, SHAs, paths, refs and **agents' names**.

So who wrote it shows in the letters: a person signs in a serif italic, an agent is stamped in mono. This isn't Delta's pairing (serif display over mono body). Our body is a grotesque, our serif is warm rather than bookish, and mono stays in code and identifiers.

## Color: warm and deep, with meaning

Shown in `crafted-study-board.webp`. These are first values, to be generated by `tokens.mjs` and held to AA by the contrast test.
- **Neutrals are umber** (hue ~55, chroma 0.012–0.02): the dark theme is a deep brown-black (`oklch(.175 .012 55)`), and the light theme is warm ivory (`oklch(.975 .008 80)`). There's no blue-gray anywhere.
- **Copper** (hue ~50) is the person's hand. It marks your actions, the current place, focus and links in prose.
- **Verdigris** (hue ~188) is the machine's patina, and it's the agents' color: their marks and names. Copper and its patina are the same material in two states, so the pair says what githost is: people and their agents on one surface.
- **People** take a hue of their own from their name, kept to the warm arc, so a person among agents reads warm against cool at a glance.
- **States** keep GitHub's meaning, cast in earth pigments: open in moss, merged in aubergine, closed in brick, and pending in ochre. None of these is blue or violet, and none is the brand. Delta's single strong red is avoided: brick appears only as a state.

## Depth, texture, shape and motion (the rest of the brief)

- **Depth as material, not as cards.** I see three layers. The page is ivory or umber. Panels a person acts on (the decision, the merge box) are raised stock: a lighter surface with a hairline edge, plus one long, soft, warm shadow (dark: a step up in lightness instead). Menus and dialogs float above. Lists stay flat and dense on the page.
- **Texture only where it rewards attention:** a very faint grain (SVG noise, 5–7% opacity) on the header and the raised panels, like uncoated stock. The page ground, diffs and lists stay clean. No paper ground (that's Delta), no grid lines.
- **Shape:** small, exact radii (3–6px). Keys and buttons have a **2px bottom edge**, so they read as physical keys you press; `kbd` hints sit on the decision buttons (A / F / D) and nav.
- **Motion with feedback:** a press sinks the button by its bottom edge (translateY 1px, 80ms). Approve, merge and hand-off get one short "set" moment: the state glyph fills like ink taking to paper (~240ms, ease-out). Links draw their underline from the left. Nothing fades up on scroll. Reduced motion turns all of it off.
- **Glyphs:** state is a drawn glyph plus a word (◐ open, ✓ passed), and icons keep a consistent hand-drawn-looking stroke (to choose at build: Phosphor's regular weight, or a tuned Lucide at 1.5).

## The test

Against the slop stack: there's no blue or purple accent, no Inter, no rounded-2xl cards, no three-card features and no fade-up. Against Delta: no serif-over-mono-body, paper grid or red brand. Against "playing safe": the title face alone makes the page unmistakable, and GitHub's map (header sections, repo tabs, the PR's layout, names) stays where people learned it.

## Decisions (design-lead, 2026-12-10, after this note)

1. **Fraunces is the choice**, as a vendorable face. It feels current because of how it's set: the SOFT and opsz axes, tight display tracking (−0.015em at 38px), and the italic. It was chosen over two other serifs:
   - **Newsreader:** a fine text serif, but its voice is the newspaper's. It doesn't have Fraunces' soft, '70s photo-lettering warmth, the lineage the 2026 trend pieces name. It also can't carry the "made object" feel at display sizes.
   - **Instrument Serif:** a single condensed display weight, with no optical sizes and no text cut. It's also become a fixture of the template landing page, so it reads as the stack we're escaping. Fraunces spans 9–144 opsz and 100–900 weight in one family, so the same voice works from the wordmark down to a 13px name in a list.
2. **People's names are in Fraunces italic, beside agents in Commit Mono.** Tested at list density, 13 and 14px, in both themes (`person-italic-density-test.webp`). The italic holds at 13px and separates better than the roman: roman Fraunces at weight 560 blurs toward the sans bold beside it, while the italic reads as a signature. **So the italic stays in dense rows too**, at 1.07em of the row size (the serif's smaller x-height), with weight ~560.
3. **The Delta guard:** grain only on the header and the raised action panels, with no background grid, no paper ground and no red brand.

Build is on hold until lead gives the go on the combined research.
