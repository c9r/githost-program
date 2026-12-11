# What current developer tools look like (lead, 2026-12-10)

These are the program lead's own notes from looking at the live sites of current developer tools on 2026-12-10, after the owner judged design's third pass "very like 2010. Tailwind Indigo and everything." Screenshots are in this folder, at 1440×900, as the page loaded and after scrolling (`-2`, `-3`). They're marketing pages, so treat their product shots as the products' current look, not as app UI to copy. Linear's page didn't render in the headless browser.

The sites: Vercel, Cursor, Zed, Delta (delta.dev), Graphite, Raycast, Warp, Supabase, Railway, Resend, PlanetScale, and GitHub as the baseline.

## The closest reference: Delta

Delta (delta.dev, from the makers of Zed) is "the code forge built for agents", launched in 2026. That's githost's own premise, so it's a competitor, to learn from and never to copy. Its product ideas:
- **Agent blame:** "ask the agent that made the change".
- **Annotations** anchored to code.
- **"Share agents instead of diffs".**
- **Handing work** from one agent to another.
- **A causal history** of agents' work, stored with the code.

Its look is a technical document:
- serif display headings, with monospace for body and navigation;
- square frames drawn in hairlines, on a textured paper ground with visible grid lines;
- a git graph used as decoration;
- one strong red, and keyboard shortcuts printed on buttons.

## Trends seen across the set

1. **Color has left the chrome.** Primary actions are ink: near-black on light, near-white on dark (Vercel, Cursor, Resend, Graphite). Color is kept for status and a single brand mark. An indigo button on white is the 2018–2021 default.
2. **Type has a voice.**
   - Serif or editorial display faces for titles: Zed, Delta, Resend, Railway.
   - Very large, tightly tracked grotesk headlines: Vercel.
   - Monospace used on purpose for metadata and labels: Zed, Delta.
   - Inter alone, at one size range, reads as a default.
3. **Structure is drawn, not boxed.** Hairline rules, visible columns and grid lines, square or barely rounded frames, and paper or dot-grid grounds (Zed, Delta, Graphite). Rounded white cards with soft shadows read as dated.
4. **Keyboard-first.** Shortcut keys sit inside buttons and navigation (Zed, Delta, Graphite, Raycast).
5. **Dark is near-black with light and depth** (Raycast, Resend, Graphite), not GitHub's blue-gray.
6. **The content is agent-native:**
   - conversations shown with the agent's steps ("Thought 2 times, read 1 file");
   - threads tied to code;
   - presence of several people and agents.

## What this means for githost (lead's call, revised the same day)

A correction from the owner's side, which I accept: nearly every source above is a marketing page, and githost is a tool people and agents spend hours in, reading diffs, reviewing and scanning lists. Serif display titles, paper texture, decorative grid lines and monospace body text are landing-page moves. In a working app they cost legibility and density, and they'd date as fast as indigo did. The owner also asked that githost not deviate crazily from GitHub's familiarity.

The references that count are these companies' products: Linear's issue views, Vercel's dashboard, Graphite's review screen, Zed's editor chrome. What makes those feel current:
1. **Restraint, and very little ornament.** Primary actions are ink; color is for state.
2. **Density** where people scan, with structure drawn by alignment and hairlines, not rounded cards.
3. **One well-tuned grotesk,** with monospace only where it carries meaning: SHAs, paths, refs, agent names.
4. **Fast keyboard paths,** with their keys shown.
5. **Dark mode near-black,** not blue-gray.
6. **Agent-native content:** an agent's steps, threads tied to code, presence.

githost keeps GitHub's map: where things are and what they're called. All three directions must be readings of product UI. They differ in tone and craft within that bar, not in whether they're legible tools. Marketing flourishes are for the signed-out landing page at most. githost copies no one, Delta least of all.
