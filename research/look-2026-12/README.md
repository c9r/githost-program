# Design trends for githost (lead, 2026-12-10)

> **Superseded 2026-12-10 by `research/apps-2026-12/`.** This file drew on brand and marketing trend roundups and OS visual languages; the owner judged the moves taken from it marketing moves in an application. Kept for the record only.

## Retracted: the first version of this file
The first version was screenshots of developer-tool startups' websites: Vercel, Cursor, Zed, Graphite, Raycast, and others. The owner judged them generic and bland. They are exactly the look the design field now calls AI slop, and a sample of them is not research into design trends. Its conclusions are withdrawn:
- "restraint";
- ink buttons;
- one grotesk;
- hairlines instead of cards.

The screenshots have been deleted. Delta (delta.dev) remains worth knowing as a competitor's product ideas, not as a design reference.

## What the design field says about 2025–2026
Sources are listed at the end. Most trend roundups are agency blogs, so the primary sources are given most weight: Google's research and Apple's design sessions.

1. **The field is reacting against sameness.**
   - Google's Material 3 Expressive (2025) began when the team asked why so many apps looked alike. Dezeen reports 46 studies with over 18,000 participants behind it.
   - Its findings: expressive design rated higher on energy, playfulness and friendliness, and it helped usability so long as basic interaction patterns stayed standard. That is the owner's "own identity, but not deviating crazily from what people know".
2. **"AI slop" has a recognizable stack, to avoid by name:**
   - blue-600 or a purple-to-blue accent;
   - Inter;
   - rounded-2xl cards;
   - three feature cards;
   - fade-up on scroll.

   Round 1 was that stack. Canva's 2026 trend framing, "Imperfect by Design", points the other way: texture and visible human craft.
3. **Material and depth are back.** Apple's Liquid Glass (WWDC 2025) is a unified design language across Apple's platforms. It's a layered, translucent, dynamic material for navigation and controls, which keeps attention on content. Flat-everything is over; depth now carries hierarchy.
4. **Type with personality.** Expressive and variable typefaces, serif revival in brand voice, and type treated as a system that shapes how a product feels and how fast people decide.
5. **Richer color, used with intent.** Expressive palettes, color carrying meaning and mood, and dark mode as a first-class default.
6. **Motion with purpose.** Motion that explains what just happened, and micro-interactions that give feedback and delight, never decoration for its own sake.

## The lead's call for githost
Familiarity and a modern design are not a trade-off (owner, 2026-12-10). Familiarity lives in the map: where things are, what they're called, and the flow of issues, pull requests, reviews and checks. Modernity lives in everything drawn on that map, and that should be fully modern, not held back to stay close to GitHub's look. Material 3 Expressive is the proof that both hold at once: a bold visual change on top of standard interaction patterns. githost's identity should be expressive and crafted, following the field's direction rather than the startup default:
- a typeface with real character, not Inter, with mono for code;
- a considered, richer palette that gives agents, people and states meaning;
- depth and material, with layered surfaces for navigation and the things a person acts on;
- shape and motion that give feedback and some delight.

It must stay legible and dense where people read diffs and scan lists. The one test every direction must pass: nobody could mistake it for the generic SaaS stack.

## Sources
- Google Design, "Better, Easier, Emotional UX" (Material 3 Expressive research): https://design.google/library/expressive-material-design-google-research
- Dezeen, 2025-05-28, Material 3 Expressive: https://dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/
- Android Developers, benefits of expressive design: https://developer.android.com/design/ui/wear/guides/get-started/benefits
- Apple, WWDC 2025 session 219 (Liquid Glass): https://developer.apple.com/videos/play/wwdc2025/219/
- TechCrunch, 2025-06-09, Apple redesigns its operating systems with Liquid Glass: https://techcrunch.com/2025/06/09/apple-redesigns-its-operating-systems-with-liquid-glass/
- Design Milk, Liquid Glass: https://design-milk.com/apple-returns-to-a-layered-software-design-with-liquid-glass-interface/
- Kompozy, the AI design aesthetic: https://kompozy.io/guides/the-ai-design-aesthetic
- 925 Studios, AI slop web design (2026): https://www.925studios.co/blog/ai-slop-web-design-guide
- Creative Bloq, typography trends for 2026: https://www.creativebloq.com/design/fonts-typography/breaking-rules-and-bringing-joy-top-typography-trends-for-2026
- Fuselab Creative, UI/UX trends 2026: https://fuselabcreative.com/ui-ux-design-trends-2026-modern-ui-trends-ux-trends-guide/
