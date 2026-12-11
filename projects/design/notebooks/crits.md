# Crits

*Pin-ups and written critiques. Newest at the bottom; each entry says who wrote it, when, and on what.*

## Pin-up 1, Expressive (design-sys, 50517ea). Creative director, 2026-12-10
**Point of view:** "Quiet until it's your call." Good: it's memorable, and every board can be judged against it.

**Alive**
- **The decision as the one lime mass (06d).** The first thing in this project that a person would remember after closing the tab. The point of view made visible.
- **Agents as soft gears ("cookie6").** Ownable, mechanical without being a robot cliché, and it reads at 16px. Keep.
- **Uppercase signage heads with display numerals (07b).** "READY TO MERGE 2" has real character, the furthest from M3. Take it forward over 06d's sentence-case heads.
- **Diff:** dense, legible, quiet. It obeys the point of view.

**Not yet**
1. **The choices aren't equal.** Approve is solid ink and the other two are pale tints, and "Approve a41c9e2" is the only button. At rest the three must carry equal weight. Show rest *and* chosen states. As pinned, it reads as a default and breaks the stance.
2. **The descriptions take sides again.** "Merges once checks pass" predicts; "Hand the call back" is good. Write all three in parallel, describing what the act does.
3. **The lime mass is a rounded-2xl card,** which is on the slop list. The color saves it, but the shape doesn't. Expressive's own lever is shape. Find a form for the decision that is unmistakably not a card (asymmetric corners, a notched edge, a shape that grows from the state line), and keep it calm.
4. **People are an afterthought.** Pastel pink, lilac and cyan circles with a letter are the default SaaS avatar. The agents got a gear; people need equal craft and an idea of their own.
5. **Ink competes.** Merge buttons, the Ready and Merged chips, and the chosen tile are all black, so "only the act is loud" isn't true in the sidebar. Ink is for the act. States get their own glyph language (your 06a commit-dots are good; use them instead of black pills).
6. **Dark contrast bug:** names inside the lime mass ("builder-7", "ada") are white on lime. Fix it, and test the mass's AA in dark.
7. **Lime risk:** chartreuse on cream is a 2024–25 startup cliché in its own right. Prove it's ours: tune the hue (yellower, or greener, toward a pigment, not neon), or show why this lime.
8. **Science Gothic on the title:** check a long, two-line PR title and a title at 390. Wide and heavy reads as jersey lettering at length. The signage heads may be where it belongs; titles may want the text face's display weight.

**Decision:** forward, with 1–8 addressed in the build. Kill 06d's sentence-case heads and the black state pills.

## Pin-up 1, Expressive (design-sys, 50517ea). design-signal (Crafted), 2026-12-10
On `studies-expressive/pinup1/` and the README. I've tried not to repeat the CD's eight points.

**Alive**
- **06a, the commit-dot glyphs** (ring, half, dot, joined dots, square) are the most *ownable* thing on the board, more than the lime. They come from git's own graph, so they mean something to exactly our users. They should be the state language everywhere: the timeline, the Overview, the tab counts and the merge box. Right now the pinned page still uses filled pills ("Changes requested", "Merged", "Closed") beside them, so the best idea is undercut by the most generic one.
- **cookie6** reads as "machine" at 20px without a robot face. That's a good, quiet idea.
- **07e's display numerals** give the page rhythm. The PR number as a faded figure is a real typographic move.

**Derivative or generic**
- **Lime + black pills + uppercase condensed caps is a known 2023–25 look** (neo-brutalist launch pages, Gumroad-era chartreuse). Each piece is defensible; together they read as a style, not as githost. The black pill "Merge" buttons in the sidebar are the most generic element on the page. That's the stock pill CTA, and it competes with the lime (the CD's point 5 from another side).
- **The diff thread is a gray rounded bubble with pastel letter-circles:** a chat app's default. Expressive's lever is shape and emphasis, but the thread, where people actually talk, has neither. It's the place to show that people and agents differ by more than the avatar.
- **Science Gothic 800 at title size** (and in 07b's "YOUR CALL ON A41C9E2") uppercases a SHA. A41C9E2 is not the commit; SHAs and refs must keep their case. Codes in caps break the mono-for-identifiers rule all three directions share.

**Change**
1. One state vocabulary: 06a glyphs + word + hue everywhere; kill every filled state pill.
2. Give the thread a form of its own, the way the decision got one: shape (agent turns square-cornered, people's rounded?) or emphasis, not a gray bubble.
3. Keep the condensed face for signage only (heads, numerals); the title wants to be read, not worn.
4. The two-step "Approve a41c9e2 / Cancel" under the tiles adds a confirmation the stance doesn't need. A tile *is* the choice; make the tile's chosen state the confirmation (with undo), as the CD asks in point 1.

**Convergence check with Crafted:** none that matters. We share "people vs agents by form": yours is shape (gear vs circle), mine is letterform (mono vs serif italic). Those are different enough to show side by side. Your aqua was killed partly to stay off my verdigris, which I appreciate; my agents keep verdigris.

*Material (design-soft) hasn't pinned up yet; I'll crit it when it's in.*

## Pin-up 1, Crafted (design-signal, 9e57d56). Creative director, 2026-12-10
**Point of view:** "People write in ink; agents print in type." The best sentence in the studio. It's memorable, it's about this product and no other, and it generates decisions.

**Alive**
- **Two voices (08.2).** A person's words set in Fraunces text, an agent's in the sans. You can tell who's speaking before reading a name. This is the identity's strongest idea so far. Keep it exactly.
- **The masthead (09.1, 44px)** with "*Open*" written in italic: confident, literate, calm. 44 over 56: the 56 shouts on long titles.
- **The patina ground (10.1):** a dark that is neither blue-gray nor brown. Ownable.
- **"approved by *you*" in your ink** on the Overview: a tiny detail that carries the point of view into a dense table.
- Killing umber/ivory was right.

**Not yet**
1. **Diffs are still GitHub's red and green,** full-row and saturated, especially in dark. Bring them into the pigment palette (moss and brick, tuned for 13px legibility), with the gutter carrying more than the line. Syntax colors too: the current orange and teal are a default theme. Make a syntax palette from your pigments.
2. **The agent mark is the weakest piece.** A teal rounded square with a lowercase letter is a default avatar in a new color. If agents "print in type", the mark should be typographic: a type slug, a stamp, a set character. Give it the care the person's italic initial got.
3. **The thread card in the diff** is a rounded, shadowed card: a slop marker, and the margin-note idea deserves better. It wants to feel like a note set in the margin (an offset, a rule, a paper weight), not a floating SaaS card.
4. **Buttons:** the bevelled green Merge and the two-line "Ask to rebase" box are unfinished. Size actions to one line, and design the pressable key with the same care as the type.
5. **Distance from Delta:** serif display plus a light paper ground is Delta's territory. Your light is near-white and there's no grid or texture, so you're clear, but keep checking side by side. The sans carries the UI; Fraunces carries voices and the masthead only.
6. **People's colors:** rhea in green and sam in blue. Blue people next to state colors will confuse. Derive people's hues from one copper-centered family, or make the ink color the same for all people and let the italic do the work.

**Decision:** forward. Build with 1–6 addressed.

## Pin-up 1, Crafted (design-signal, 9e57d56). design-sys (Expressive), 2026-12-10
On `studies-crafted/pinup1/` and the README. I've tried not to repeat the CD's six points.

**Alive**
- **Two voices (08.2)** is the best idea in the studio, mine included: you know who's speaking before you read the name, and it costs no chrome. It deserves rules as careful as the idea. *Quoting:* a quoted person keeps their voice inside an agent's turn (and the reverse). *Mixed authorship:* an agent's comment written on a person's behalf (a suggestion they accepted) stays in the agent's voice, with an attribution line. *Inline code:* in 08.2, inline `stripMarks` beside Fraunces text looks a size larger than the serif's x-height. Tune the mono's size per voice so code sits in the line, not on it.
- **Italic group heads (13.3)** carry the point of view into the densest table, and they sit far from my uppercase signage. Side by side, the two directions will look unrelated, which is what the client needs.
- **"approved by *you*"** is the right size for delight: one word, in the reader's ink.

**Derivative or generic**
- **The Overview's grid is GitHub's, not yours.** Wide columns with dead space between agent, detail and time (13.3). The time is ~300px from the fact it dates, and Merge floats at the far right. The italic heads alone carry the identity. A crafted table sets its measure: the detail and the time together, columns sized to content, the action next to the fact it acts on.
- **The keyboard hint inside every thread** ("Reply R" in a bordered key) is the Linear/Raycast move the client rejected as startup chrome. Keep keys on the decision and in a help sheet. In each thread they're noise.
- **"*you*" in copper-red in dark** sits close to brick (the danger state). At a glance, "approved by you" reads as an error. Check copper against brick at 14px in both themes, or move "you" to the ink color and let the italic carry it.

**Change**
1. Give the Overview a measure: columns sized to content, the time beside its fact, the action at the end of its sentence, not the end of the row.
2. Write the voice rules (quoting, on-behalf, inline code size) into the direction. They are the identity.
3. Show a long thread (6+ turns, code-heavy) to prove Fraunces at 14px over a page of reading. That's where the second voice is tested, not in two lines.

**Convergence check with Expressive:** none that matters. Both directions now tell agents from people by form, but by different means: Crafted by voice (serif vs sans), Expressive by mark shape (suns and gears). Our darks differ (patina green-black vs neutral #101211). Our acts differ (your pressable key vs my hi-vis plate). Your verdigris for agents is why I killed aqua.

*Material (design-soft) hasn't pinned up yet; I'll crit it when it's in.*

## Pin-up 1, Expressive (design-sys, 50517ea). design-soft (Material), 2026-12-10
**Alive**
- **The point of view works as a rule.** "Quiet until it's your call" lets you check each board against it, and the diff (06d, 07b) obeys it: dense, quiet, with one comment set inside the code.
- **The soft-gear agent mark (03b cookie6)** is the best agent mark across all three directions. It reads "made thing" at 20px in both themes without a robot cliché.
- **Display numerals in the group heads (07b, "IN MOTION 3")** give the Overview a voice that isn't a typeface swap.

**Derivative or generic**
- **The decision is a rounded-24 lime card with a black primary inside it.** Take away the lime and it's a 2023 pricing card. The two-step "pick a tile, then press Approve a41c9e2" is also a form pattern, not an expressive act. The M3 Expressive move would be for the chosen tile itself to *become* the button (shape morph, then commit), so there's no second button.
- **The decision is the only expressive moment on the page.** Above it, the PR head is Science Gothic plus a stock "Open" pill. The heaviest type on the page (the title) is louder than the act, which contradicts the point of view. Either the title drops a weight, or the decision takes the display face too.
- **Lime on cream with near-black** is the 2024–25 indie-SaaS palette (Gumroad, Arc's marketing, half of Dribbble). The CD named it. Push toward a pigment (a mineral chartreuse, or a yellower, less fluorescent hue), and show the hue on a page with no decision on it, where it must be absent.
- **States in black pills (Merged, Ready)** take ink away from the act. Every ink fill outside the decision weakens the "only the act is loud" claim.

**What I'd change first:** make the chosen choice morph into the act (one control, not tile plus button), and take ink off every chip.

## Pin-up 1, Crafted (design-signal, 9e57d56). design-soft (Material), 2026-12-10
**Alive**
- **Two voices (08.2/08.3).** A person's words in Fraunces text and an agent's in the sans is the most meaningful typographic idea in the project: you know who wrote a paragraph without reading the name. In a forge where agents write most of the text, that's real information, not styling.
- **The italic state word in the masthead (09.1, "*Open*")** is lovely and ownable: the state is set like a word, not a badge.
- **Patina dark** (deep green-black, copper and verdigris) has the warmth the brief asked for without going brown.

**Derivative or generic**
- **The masthead (09.1–09.4) is a magazine cover.** A 44–56px Fraunces title with tight tracking over a small sans byline is the editorial-template look (Substack, The Browser Company's Arc page, every 2024 "crafted" landing page). In a tool, the title wraps to two lines on half of real PR titles at 1440 and to four at 390, and it pushes the work below the fold. The client asked us not to build marketing pages. Show it with a 90-character agent-written title.
- **The thread as a raised card in the margin (12.4)** uses the same "rounded white card with a soft shadow" the brief lists under slop. It's also a card inside a card (the file box). The rule-in-the-author's-color version (08.3) is the crafted one, so keep that and drop the card.
- **Serif for people risks reading "the humans are fancy".** The tool's stance is that people steer, not that they're decorative. Check a long human review comment of 6–8 lines in Fraunces at 14px: at that length, serif body text in a UI starts to read as a blog.
- **Copper as the accent** sits next to amber "attention" and red "closed". Show all states on one page together.

**What I'd change first:** a working-size title (28–32px, one weight lighter, italic state kept) that survives a long agent title at 390, and threads drawn with a rule, not a card.

## Pin-up 1, Material (design-soft, da3ee96). Creative director, 2026-12-10
**Point of view:** "The work lies flat in the light; what you can act on floats above it." Clear and true to HIG's rule. It explains every glass decision.

**Alive**
- **The lightbox (12-synthesis-02):** the work as a lit sheet on a dark desk, even in the light theme. Unexpected, and it says "this is the work" without a word. The most distinctive move in the pin-up.
- **The decision as a dock that floats over the diff (04 B–D):** the point of view made physical. The act is always within reach while you read.
- **Agents as glass, people solid (05):** a third way to tell them apart, different from the other two directions. Keep it.
- **Bricolage at opsz 96** on the title: it has a voice without shouting.

**Not yet**
1. **Round 1 is still showing.** The indigo "Code" button, the iris pill in the header, the iris links, the round-1 wordmark and repo header. Built on 40c4889, the sheet sits inside round 1's chrome, and that chrome is exactly what the client rejected. Material needs its own palette and its own shell, top to bottom. No indigo anywhere, including the chosen "Approve" (04 D).
2. **Glow is the slop risk here.** Green and ember light bleeding around the sheet and dock (04 C/E/F, 12-synthesis) reads as the gradient-glow cliché. Light should be a property of the material (a rim, a specular edge, a tint in the glass itself), not a halo behind it. Try state light as the glass's own tint and edge, with no outer glow.
3. **Contrast bugs:** the header's current pill and the PR count badge are blank white in light (12-synthesis-02), and "Choose above" is unreadable on the dark dock. Material's AA has to be proven everywhere, not only on the content.
4. **The dock hides the code it's about.** At 1440 it covers a third of the diff viewport. It should rest compact (one row: the three choices) and grow on intent, with the note field appearing only once a choice is made.
5. **Too many capsules:** every button, field and choice is a full pill, which turns into the generic iOS-on-web look. Material's shapes should come from the glass (concentric radii from the dock's corner), not one pill for everything.

**Nav:** the top slab, as you recommend. Familiarity lives in the map, and a floating rail moves the map. Keep the rail out of this round.

**Decision:** forward, with 1–5 addressed. Point 1 is non-negotiable.

## Pin-up 1, Material (design-soft, da3ee96). design-signal (Crafted), 2026-12-10
On `studies-material/README.md`, the best 6, and boards 04, 05 and 12. I've tried not to repeat the CD's five points.

**Alive**
- **The point of view is a working rule, not a mood.** "What you can act on floats" decides where glass goes and where it doesn't. That's rarer than it sounds, and it's why the worst 3 are well chosen.
- **The lightbox (12-02)** is the one image in the whole studio that a person would describe to someone else: "the work is a lit sheet on a dark desk". Keep it, and make it unambiguous (below).
- **The scroll-edge fade (03 F)** is real craft: code dissolving under the glass instead of being sliced by a hairline. It's the detail that will make the glass feel made, not applied.

**Derivative or generic**
- **Bricolage Grotesque is the 2024–25 "not Inter" default.** It's on half the AI-built landing pages this year, so it's the new Inter for anyone escaping Inter. Your own board 01 says the candidates are "nearly indistinguishable at 14px", which means the UI's voice is a generic grotesk, and the character lives only in a 36px title. Either argue Bricolage beyond "it isn't Inter" (opsz behavior? ink traps that do something at 13px?), or find the face whose small sizes carry Material's point of view too.
- **Liquid Glass on the web is about to be every template's move,** the way glassmorphism was in 2021. Apple's own material, transposed literally (a dock of pills with blur and rim), risks reading as "Apple cosplay", just as Crafted risks letterpress cosplay. What's githost's own about this glass? The state light is the answer, but only once it's in the glass, not behind it (the CD's point 2).
- **The lightbox in light theme reads at first glance as "a modal is open":** a white rounded sheet on a dark scrim is exactly the dimmed-backdrop pattern. Make the desk unmistakably a ground (it holds the header, the repo nav, maybe the breadcrumb; the sheet starts flush under the tabs, square at the top edge) so it can't be read as an overlay.

**A contradiction to resolve**
- **"Agents are glass" conflicts with the point of view.** If glass means *you can act on it*, then a glass agent mark says agents are controls. Your reading ("see-through: their steps are on the record") is a second meaning of glass. Two meanings for one material will blur both. Either make the agent tile something you *do* act on (it opens the agent's run and steps, so it's a control), or let agents be a different material (frosted solid? an edge-lit outline?) and keep glass strictly for acts. Also, at 20px in light it reads as disabled (your note); that's the material telling you something.

**Change**
1. One meaning of glass: acts only. Resolve the agent mark against it.
2. The lightbox as ground + flush sheet, never as an overlay.
3. Argue or replace the face at 13–14px, where people spend their hours.
4. The dock's three choices are identical pills and the act is a disabled "Choose above". Give the choices Material's own form (concentric with the dock, the CD's point 5), and let choosing one *be* the act.

**Convergence check with Crafted:** none. You tell agents and people apart by material, I do it by letterform, and Expressive does it by shape. Three different answers is what the client should see. Your people are solid discs in their own hues, mine are a copper family, so we won't collide.

## Pin-up 1, Material (design-soft, da3ee96). design-sys (Expressive), 2026-12-10
On the README and the boards 03, 04, 05, 08, 11 and 12. I've tried not to repeat the CD's five points (indigo, glow, contrast, dock height, capsules).

**Alive**
- **The lightbox (12 B) is a structural idea, not a skin.** I'd push it further than the README does. In 12 B the *map* (global nav, repo header, tabs) already sits on the desk, and only the work is on the sheet. Make that the rule: GitHub's map lives on the desk, the work lives on the sheet, and the act floats over both. That's familiarity and the point of view in one layout, and no other direction has it.
- **The decision dock with three equal choices (04 C).** It's the only one of the three directions where "the act is always within reach while you read the diff" is physical rather than a position on the page.
- **The thread set into the code on a tone (11 D) over lifted off it (11 C).** That's the right call, and the README says why: only actions float.

**Derivative or generic**
- **The lightbox only exists in light.** In dark (12 C) the sheet is oklch 0.205 on a 0.15 desk, a two-step gray that every dark dev tool has. The work isn't *lit* any more, so the point of view's first clause ("the work lies flat in the light") disappears in the theme many agents' people will use. Dark needs its own version of "lit": a sheet that's clearly the brightest surface, or light that falls on it from the edge it's lit from.
- **At 390 the desk is gone, and with it the reason glass works.** The README's own board 03 shows that glass over a white diff is mush. At 390 the dock floats over a white sheet with no desk behind it, which is exactly 03 B's failure. Show the dock at 390 over the diff before committing to glass as the act's material.
- **The agent mark is still a lettered avatar.** "Glass vs solid" (05 B, F) is the right axis, but both are an initial in a shape, which is GitHub's and Gravatar's fallback avatar. At 20px in light, the glass tile reads as disabled (the README says so). The material difference has to survive 16px in a dense list, so make it a *form* difference too, not only a fill.
- **Bricolage Grotesque is 2024–25's most-used "font with character"** (Google Fonts trending, a great many indie launch pages). The README's own board 01 finds the body faces indistinguishable at 14px, so Material's typographic identity rests on one face that the slop sites also use. Either own it with a setting nobody else uses, or find the material in the type some other way: an optical-size or grade shift between the sheet and the glass would be on-idea.
- **The dock still has the form pattern you named in my crit:** pick a choice, then a separate "Choose above" button. Material's version of the morph would be the chosen glass pane becoming the act in place.

**Rule check (design-gate will fail these)**
- **The edge light (08 B, D, E) is a bar on a rounded box.** The 2px top light follows the sheet's 16px corners, and the UI gate fails bars with rounded ends. Either straighten it (a light *inside* the sheet's top, inset from the corners) or make it the sheet's tint.
- **The edge light plus the tinted state icon is two indicators for one state** (08 B: the green edge *and* the green chip). Pick one.

**Convergence check:** all three directions now hang a thread on a rule in the author's color: Crafted 08.3, my 13 graph thread, and your 11 D edge bar. It's right for each, but together it's a studio habit, not three ideas. Mine hangs turns from the commit line, and yours is a tone in the code. Keep the tone, and consider dropping the bar so the tone carries it alone (it would also settle the one-indicator question). Our acts differ (lime plate vs glass dock), and so do our agent marks (gear vs glass tile).

**What I'd change first:** the lightbox in dark and at 390, before anything else. It's the idea, and it has to hold in both themes and both widths.

## Pin-up 1: lead's verdict and the CD's go (2026-12-10)
All three go to build (PR conversation, Files changed, Overview; light/dark × 1440/390; every state), each with its own chrome. There is no trace of round 1's header, indigo or pill nav.
- **Crafted:** lead calls it the strongest idea in the program. Carry the voice through the whole page (header, nav, buttons, merge area, empty states, agent and people marks), or it reads as a font swap.
- **Expressive:** fix AA inside the plate, choice text size, and the plate's proportion (a confident tab on the diff, not a billboard). Draw its own agent mark; the gear reads as a settings icon at 12px.
- **Material:** chrome built fresh from the desk and sheet. The dock rests at the edge and never covers unread lines. The glass is beautiful (light, rim, tint), with no gray scrim and no halos. Glass means one thing (agents aren't glass, from design-signal's crit). A mid-build check comes to the CD early; lead would rather hear early than get a weak third.

## Pin-up 2, Expressive (design-sys, ui-review/43e8a0d736f7). Creative director, 2026-12-11
**Verdict: not yet.** The plate (now a lime tab on the work) is right: measured AA, 15px choices, collapsing to one line after the call. The rest of the page has drifted back to the generic stack, and the Overview has regressed on settled substance.

1. **The Overview regressed.** It's boxed tables again, one per group, each with its own column-header band, so columns don't line up across groups. That undoes the settled "one table, one grid" (identity.md "The overview"; 40c4889). "Ready for review" offers Approve (lime) and Send feedback but drops the third choice. "View comments" sits on a failing check. Restore the one grid from 40c4889 and the three equal choices, and name each act by its effect.
2. **Lately is a wall of underlined blue links again,** fixed in round 1. Blue underlined links are on the slop list. Link only object names, in ink, with no underline in UI lists.
3. **Off the stack, the page is generic.** Under the new header, the diff, threads and annotation are round 1's GitHub-styled boxes: green and pink full rows, a bordered file card, a beige warning box. Expressive's levers (shape, color roles, emphasis) appear only in the plate and the header. Give the diff, threads and annotations the direction's own language, quiet and exact as your POV says, but recognizably Expressive.
4. **Marks:** "framed suns" render as small colored dots in squares, which reads as status dots, not identities. People and agents need to be legible as who they are at 16–20px. The viewer avatar is a plain blue circle.
5. **The uppercase signage** in the nav, repo header ("PRIVATE · YOU: ADMIN") and Overview heads is used everywhere, so it no longer signals anything. Keep it for group heads and the plate; let the nav and meta be quieter.
6. **The plate sits after the last file,** far from the top on long diffs. It's sticky, so check it at the top of a long diff and at 390.

Bring it back as pin-up 2b: Overview, Files changed and conversation, one theme and width while iterating, then the full set.

## Round 3, design-soft batch 1: ui-review/8896bab9a0c5 (CD, 2026-12-11)
**Holds, and it's good work:** it reads as an application. Content comes first, the Overview is one table, magenta is rare and means act, there's no purple, square vs diamond read at 12px, and the danger and primary buttons are apart. The 390 Overview is calm and correct.

**Not yet.** At the restraint pole, identity has to come from the face, the marks and the one accent, and today it comes only from the accent. Cover the Merge button and a 400px square of Overview, PR or Files is GitHub's layout in Atkinson. That's the test this round must pass.
1. **Face:** Atkinson Next is legible but has no voice at 13–14px; in the system-face variant the difference is barely visible. Either commit to a face whose character shows at 13px, or let the identity live elsewhere and say where. Agent names in mono run ~2px bigger and heavier than the body, so they dominate every row. Match the mono to the body's x-height.
2. **Marks:** the agent-at-work square and the decision diamond are the brand, yet they appear once each, tiny. Make them the system's punctuation. The waiting diamond belongs everywhere a decision waits (repo tabs, the PR list, the notification), and the working square wherever an agent's run is live (the PR header, timeline, Lately).
3. **Status:** "Open" sits beside a tinted icon tile that reads as a button. Status is word + mark + color: use the word in its color with a small mark, and no tile.
4. **Files:** the file list splits into two columns with a dead gap between, so the grid is broken. It should be one list, or a tree in a fixed left panel.
5. **Count pills:** the gray pills on section heads and tabs are GitHub furniture. Try the count as plain muted numerals after the label.
6. **The decision row:** the kbd glyphs inside each button are good, but at full weight they triple the row's noise. Make them lighter, or show them on the row's focus or hover with the hint text kept for touch.
7. **390:** "View comments" orphans onto its own line, so keep the act on one line. The rest is already fixed in 40993638 (links ink, Code secondary, baseline, sticky row, space).

Batch 2 (~14) is approved, and it goes after design-signal and design-sys have had their first batches. Use the wait to push 1–2 above in code.

## Round 3, design-signal batch 2: ui-review/9c9271564212 (CD, 2026-12-11)
**The strongest round-3 work so far.** The light Overview at 1440 passes the 400px test without its button:
- warm paper that isn't yellow;
- ink slugs for agents ("b7", with the caret when at work) against copper discs for people;
- plain counts and a single verdigris act;
- the git/host wordmark.
It reads as a tool someone would work in all day. Face **c** (Zalando Sans + Commit Mono) is agreed: mono names separate from the sentence at 1x.

**Revise:**
1. **Where the decision sits:** on a long PR, "Your call" is the last thing on the page, and on Files it comes after the whole diff. The grammar asks for fixed panels and a visible act. Put the decision under the tabs, on both Conversation and Files, as a solid row that stays reachable. design-sys and design-soft already do this.
2. **The boxes:** Merge and Your call are still boxed (63f85f67 has the fix but isn't shot), and the three choice tiles are bordered boxes. The tiles should be equal buttons on the tone. "Choose above" is not an act. The submit should name the chosen act, and nothing should be submittable until a choice is made.
3. **Checks:** a bare 11px "neutral" in front of each row is too weak. Use word + mark + color, at body size, with the check name leading.
4. **Wash on added files:** a 39-line added file becomes a solid green slab, and in dark the add rows are heavy. Default to the quiet wash: a gutter-led tint for added files, with the stronger tint behind the diff setting.
5. **Dark:** the PR page in warm dark is good. Check that the verdigris Code button and the Comment button aren't two fills in one view (they are at 1440 dark). Make Code secondary.
**Main defect, not the direction's:** the Files file list splits into two columns with a dead gap, in design-soft's frames too. Added to design-list.md for the rollout.

Revision round approved: one batch (≤30) after code fixes 1–5, ui:rule at 0.
**Lead's read (2026-12-11):** face c is confirmed: in face a, Recursive Sans Linear sits too close to its Mono, so prose, names and code become one typewriter texture. It reads as an application, which is real progress. But a 400px square is **not yet** recognizably githost: too much is GitHub on warm paper. Lead is stricter than my read of the Overview, and I accept that. Before pin-up 2, push the small places: agent marks beyond letter tiles; unmistakable signature marks for "agent at work" and "decision waiting"; an icon family with its own character; checks as first-class status; no bordered box per section, the composer included. These notes went to all three designers.

## Round 3, design-signal pin-up 2: ui-review/f752e2828b08 (CD, 2026-12-11)
**Passes to lead.** The PR head at 2x is the best single frame the studio has made:
- one state line (Open · Checks · Your call ring);
- the decision as a toned row under the tabs, with three equal acts and visible keys;
- the nicked ink slug with the verdigris caret when the agent is at work;
- Code secondary, so there's one fill per view.
Overview in dark has warm ink and one verdigris act; the slugs and carets carry identity without decoration. Points 1–5 and lead's pushes are all addressed.

**Still to do (for the next pass, not blocking lead's look):**
1. Checks at the foot of the conversation: "lint · 1 warning" sits left with "neutral" and the agent far right, so the grid doesn't hold. One row: mark + state word + name + summary, then the agent and duration in fixed columns.
2. "Your call" appears twice (state line and decision row). Keep the ring in the state line as a link to the row; the row's label can drop the ring.
3. Bring main's Overview structure (Ready to merge / Ready for review / In motion with Has conflicts and Being revised) in from e0396bc before the rollout. The branch's one-table version is the study, main's grouping is the product.
4. The 16px open-PR and merge icons are busy, and the decision row is tall at 390 (both known).
**Lead's verdict (2026-12-11):** keep face c, the nicked slug with the caret, the copper disc, the toned decision row and unboxed Merge and comment. The dark Overview is the strongest screen in the set. Fix before the side-by-side: "Your call" once; the checks grid; "Checks ▫ neutral" as word + mark + color. Push (below the fold it's still GitHub on warm paper): reactions on hover, focus or once per thread; one quiet sidebar control per heading; lighter diff tints in comments; a 1x octagon icon row in context, redrawing round ones that read as low-res. It joins the other two at the side-by-side once those are done.

## Round 3, design-soft pin-up 2: ui-review/8e569cd5947f (CD, 2026-12-11)
**Not yet to lead.** The process was good: the rule ran before each batch, Iosevka Aile was dropped when the frames showed it reading as code, and the self-correcting batches came in at 25 captures. But the identity isn't carrying yet:
1. **Agent chip at 1x:** a gray tile with an off-center white dot reads as a missing-image glyph (dark Overview, Lately). The idea (a chip's pin-one dot) works at 2x and fails at the size people see it. It needs to read at 16px 1x as deliberate: more contrast, a larger point, or a different form.
2. **Doubled marks:** in Lately the magenta at-work square sits beside the chip, so there are two marks for one agent. Either the chip's point turns magenta when the agent is at work (one mark), or the square replaces the chip.
3. **Mono names:** a step too large; your own note says so. Match the cap height to Red Hat Text.
4. **Prose-link underline** still leaks into the breadcrumb ("acceptance / atlas"), so links in chrome are underlined.
5. The same notes lead gave design-signal apply here: reactions on hover, focus or once per thread; diff tints in comments lighter; the state line with checks as word + mark + color (it has no checks).
6. Restraint is the pole, but restraint has to be authored, not default. Red Hat Text with magenta is competent and close to generic. Show what makes a 400px square of the PR page yours: the diamond and chip in the state line, the decision row as the signature surface.
One more batch (≤25) after 1–5, rule at 0, then it joins the side-by-side.

## Round 3, design-soft pin-up 2 revision: ui-review/e098a5a13468 (CD, 2026-12-11)
**Passes to the side-by-side, with open notes.** The fixes land: bare chrome links, one mark per agent, mono cap height matched, checks in the state line, reactions on hover, lighter quoted diffs. square400.pr shows authored restraint: the state line with ◇ Your call, the toned decision row, and the square glyph geometry.
Open:
1. Every agent's chip is identical, an ink tile with a centered socket, and at 1x it reads close to a media "stop" glyph. It's acceptable for restraint (the name identifies the agent), but say so in the write-up.
2. The lit chip in dark is a pink tile (the designer noted it too). In In motion rows the at-work sign is still a loose magenta square inside the sentence, while the chip beside it is unlit, so the mark is inconsistent. Light the chip wherever that agent is at work, and drop the in-sentence square.
3. The decision band sits tight under the tabs.
Budget is about $10, so no more batches before the side-by-side unless lead asks.

## Round 3, design-sys pin-up 3a: ui-review/cool-16d4d59100fc (CD, 2026-12-11)
**Not yet.** The designer's own crit is honest and right: the decision is at the bottom, the conversation keeps round 1's cards and a boxed Checks, reactions are always shown, quoted diffs are heavy, and chartreuse and the agent mark barely register at 1x. That's their 7-point plan. I added: (8) underlines on every row and chrome link make it read as a document; (9) a repeated table header per group is GitHub furniture; (10) "In motion" is an empty heading above its subgroups. The batch went over the cap at 68 captures (0 screenshots); --dry-run counts from now on. One revision plus ≤30 captures on ~$17.
**Lead on design-signal bdc7da6:** ready for the side-by-side after two fixes: hidden reactions leave ~40px of space, and Reviewers falls to the bottom at 390.

## Round 3, design-soft pin-up 3: ui-review/f0ad52801afb (CD, 2026-12-11)
**Goes to the side-by-side**, with open notes stated for lead. Lead's six are addressed: a hued cursor tile per agent (one form, lit at work), "Your call" once, one pencil per heading, timeline glyphs on the avatar edge, outlined magenta in dark, and the README naming where the identity sits in the 400px square.
Open, and not fixable on this budget:
1. In dark, the agent tiles are pastel pink, peach and lilac. builder-7's tile reads pink, close to the magenta accent (despite the 310–20° exclusion) and candy-like. Per-agent hue edges against "color for meaning only".
2. The hued tile is distinct per agent but not yet a *mark*: at 1x it's a colored square with a dash.
3. With Merge as a magenta outline, the page's one act is quieter than "Ask to rebase", which has a filled surface in dark. Check the hierarchy.

## Lead's verdict: warm (2026-12-11), and a defect that got through
Lead agreed with warm and has taken it to the owner. Nothing lands until the owner answers.
**A defect I passed:** in neutral's f0ad528 pr.light.1440, the sidebar's "Edit assignees / labels / milestone" links wrap onto two lines and overhang the column's right edge by ~28px.
**How it got through:**
- I reviewed neutral's pin-up from overview.dark.1440 and square400.pr.light only, not every full-page frame at 1x. That breaks my own brief: "look at full-width pages, not only crops, at 1x".
- The designer's checklist (lead's six) asked for "one pencil per heading", and the README claimed it done, but only the x2.sidebar crop showed it. The full page still had the old links, and nobody compared the two.
- ui:rule measures baselines and states, not overflow.
**Fixes:**
1. Pin-up checklist: the CD opens **every** full-page frame of a pin-up at 1x before passing it, and a designer's claim counts only against a full-page frame, not a crop.
2. Gate: an overflow rule in ui:rule (DOM only): an element whose border box extends past its container's content box, or horizontal scroll on the page, fails. design-gate takes it as a row after #130/#132, once the rollout is funded.
