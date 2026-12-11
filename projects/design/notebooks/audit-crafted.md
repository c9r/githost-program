# Audit: Crafted, every visual move, marketing or app

*design-signal, 2026-12-11, after the owner's "marketing site design trends applied to an application". The build is on githost `proposal/design-signal/1` @ 98f57145, as shot in pass 4. Each move is marked **marketing** (it works on a poster or a landing page and wears out on the fiftieth view) or **app** (it would survive in a tool someone works in all day: density, scanning, diffs, states, small places). Each has one line of reasoning. Where I was unsure, I marked it marketing.*

**Tally: 17 marketing, 26 app.** The marketing half is nearly all the same mistake: setting the serif *large* or *italic* as an editorial voice, and adding print texture and flourish. The app half is information: who is a person and who is an agent, what state something is in, which lines changed, and which key does what.

## Type

1. **PR title in Fraunces at 44px, display axes (SOFT, WONK), −0.022em.** **Marketing.** It's a masthead. On the fiftieth PR it's a poster headline you scroll past. Apps title a PR at 20–24px, so the tabs and the conversation start above the fold.
2. **The state written as an italic serif word in its pigment ("*Open*", 24px).** **Marketing.** It's an editorial flourish. A state wants a fixed, compact glyph and label you can find without reading.
3. **The PR number "#11" as small raised mono beside the title.** **Marketing.** It's a typographic detail. The number is something people copy and say, and it wants title size, inline.
4. **The Overview title in Fraunces at 44px, with the subtitle beside it.** **Marketing.** It's a landing-page hero on the page you open fifty times a day. The page is a work queue.
5. **Group heads ("Ready to merge", "In motion") in italic Fraunces at 17px.** **Marketing.** Italic serif heads read as a magazine section, and they slow the scan between groups. A quiet sans label with its count does the job.
6. **Sidebar heads ("Reviewers", "Labels") in italic Fraunces.** **Marketing.** Small labels in a working sidebar should recede. Italic serif makes each one a little title.
7. **"Your call on …" and the merge box's "Merge" in italic Fraunces at 24px.** **Marketing.** They're display headings on two panels a reviewer uses on every PR. The panels' purpose is clear from their controls.
8. **Repository name in Fraunces at 22px (owner light, repo heavy).** **Marketing.** It's brand voice on a navigation crumb. It reads well once, and then it's just big.
9. **Notices' "Done." / "Not done." in italic Fraunces at 17px.** **Marketing.** It's a voice gesture on a system message. The pigment and the text already carry the outcome.
10. **Empty states as an italic serif sentence at 22px between hairlines.** **Marketing.** Empty states recur ("Nothing new since you last looked"). A large italic line is a poster moment, and quiet muted text is enough.
11. **People's prose in Fraunces text (15px), agents' prose in Zalando Sans (14px).** **Marketing.** Two body faces in one thread make the reading texture uneven, and the author line already says who wrote it. The distinction belongs at the name, not the paragraph.
12. **Code comments in Fraunces italic inside the diff.** **Marketing.** It's an ornament inside code. It breaks monospace alignment (aligned trailing comments, ASCII tables, doc blocks), and that hurts in an application where code is read.
13. **People's names in Fraunces italic, in their own ink, at 1.07em.** **App.** It carries information people scan for (a person, not an agent) at text size, in every row and line. It was tested at Overview density (person-italic-density-test.webp).
14. **Agents' names in Commit Mono, in verdigris.** **App.** It's the counterpart of 13: an agent's name looks like an identifier, and you can tell it apart at a glance in dense lists.
15. **Zalando Sans for the interface at 14px.** **App.** It's a calm, open grotesk, and it reads at density. Its tabular figures widen its spaces, so `time` uses proportional figures (a fix the build needed).
16. **Commit Mono at 13px / 1.55 for code, hashes, refs, counts and keys.** **App.** It's even in color and legible at 13px, and its smart kerning helps long lines.
17. **The wordmark: "git" in mono, "host" in italic serif, in the header and footer.** **App.** It's a small logo in one place, and an application is allowed one.

## Color

18. **Dark ground as "patina"** (verdigris-black, oklch .17 .018 195). **App.** It's a lightly tinted dark ground, as in long-lived editor themes. The chroma is low enough to sit under hours of reading.
19. **Light ground as "paper"** (oklch .985 .004 85, near-neutral). **App.** It's barely warm, and it carries every pigment at AA.
20. **Copper as the accent** for links, the current section and your actions. **App.** It's one accent with one meaning, at AA in both themes.
21. **Verdigris as the agents' color** (names, slug). **App.** It's a semantic color for a distinction the product is built on.
22. **State pigments:** moss open, brick closed, aubergine merged, ochre pending. **App.** They keep GitHub's meanings in a different key, are AA, and always come with a glyph.
23. **People's hues drawn only from the copper family (35–75).** **Marketing.** It's an aesthetic constraint that makes different people's discs and inks look alike. In a list of reviewers you want them told apart, not harmonized.
24. **Syntax from the same pigments** (plum keywords, ochre strings, copper calls). **App.** It's a coherent palette that's AA on both diff washes. It's a theme, not a flourish.
25. **Gutter-led diffs:** a faint wash on the line, the pigment at full strength in the gutter, with the number in the pigment's ink. **App.** The eye runs down the edge to find changes, and the code itself stays readable.
26. **The decision panel's own copper-washed ground.** **App.** It marks the one area where your input is asked. Its strength could come down a step.

## Depth and texture

27. **Grain on the header and on the decision and merge panels.** **Marketing.** It's print texture: noise with nothing to read in it, the "Imperfect by Design" trend straight from brand roundups.
28. **Raised decision and merge panels with a tight shadow.** **App.** They make plain what you act on, against what you read. One level, used in two places.
29. **Search as a sunk field with an inset shadow.** **App.** It's a conventional input affordance.

## Shape and controls

30. **Keycap buttons with a 3px lower lip on every button.** **Marketing.** The heavy lip adds weight to every row (the Overview is a column of keycaps) and reads as skeuomorphic costume. Press feedback can be had without it.
31. **Buttons sink 2px on press (80ms).** **App.** It's immediate feedback that a click registered, before the page answers.
32. **Key hints printed on controls** (A / F / D on the decision tiles, M on Merge, / in search). **App.** They teach shortcuts in place, for people who live in the tool.
33. **Square-cut radii (2 / 4 / 6), no pills; only people's discs are round.** **App.** It's quiet and consistent. It's a shape that doesn't announce itself.
34. **Labels, counters and states printed in mono, square-cut.** **App.** They're compact, aligned, and read as data.
35. **The agent slug** (its two-character code in mono on a verdigris bar, "b7"). **App.** It identifies an agent at 16px, by text rather than a generic avatar tile, and it's distinct from a person's disc.
36. **People's disc:** copper, with a white italic serif initial. **App.** The shape (round, against the square slug) carries the distinction. The italic initial is decoration, but it's small and harmless.

## Motion

37. **"Ink sets" on choosing a decision:** a ring draws (160ms), fills (320ms), and the word switches to italic copper. **Marketing.** It's delight choreography on an action a reviewer takes dozens of times a day. The switch of typeface also shifts the label's width. Selection should be instant and still.
38. **The chosen key stays latched down (sunk, flat edge) with a copper wash.** **App.** It's a readable selected state with one indicator.

## Layout

39. **Review threads hung from the code line:** on the sunk ground, starting at the code column, one hairline in the starter's ink, no card. **App.** The gutters keep running, the thread stays attached to its line, and it carries less chrome than a card. The ink of the hairline is a small extra; the hang is the idea.
40. **Overview rows at 7px, titles in the sans at 15px, one grid for every group.** **App.** It's dense and scannable.
41. **Timeline events as 13px muted lines with a small glyph, no icon discs.** **App.** Events recede, and comments carry the page.
42. **Header sections as words, with a 2px copper bar under the current one.** **App.** It's a standard tab affordance, quiet, with one indicator.
43. **Generous space around the title area** (the masthead block, 44px title with a balanced wrap, then state, then meta). **Marketing.** It spends the first screen on presentation instead of the conversation.

## What this says about Crafted

- **What survives** is the information design:
  - hand and print at the *name* (13, 14), with the slug and the disc (35, 36);
  - pigments with meaning (20–22, 24);
  - gutter-led diffs (25) and hung threads (39);
  - printed key hints and press feedback (31, 32);
  - dense rows (40, 41).

  None of it needs a large serif.
- **What fails** is every place the serif was used as a *display* voice (1–12), plus texture (27), costume (30), choreography (37) and presentation spacing (43). I took "type with personality" from brand roundups and set it at poster sizes in a work tool. The point of view itself ("people write in ink; agents print in type") is an app idea. I dressed it as an editorial one.
- **If Crafted continues:** keep the serif to people's names (and possibly the wordmark), at text size. Set every heading and label in the sans. Use a GitHub-sized title. Drop the grain, the keycap lip and the ink choreography. Give people distinct hues. Pending lead's new brief.

## Open item outside this audit

The owner's Lately baseline report applies to Crafted too: `.who` is inline-flex, bottom-aligned, with `overflow: hidden` names. A fix (baseline alignment; `overflow: clip` so clipped names keep their text baseline) is written in the working tree of `proposal/design-signal/1`. It is uncommitted and unverified, because building and captures are stopped. It's yours to say whether it lands.
