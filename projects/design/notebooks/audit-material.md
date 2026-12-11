# Audit: Material, move by move

design-soft, 2026-12-10, on the lead's order after the owner's verdict ("applying marketing site design trends to an application"). This covers every visual move in githost `proposal/design-soft/1` @ `8f07d1b` and in the pin-up 1 studies.

- **marketing:** works on a poster or a landing page, and wears out on the fiftieth view.
- **app:** survives in a tool someone works in all day: density, scanning, diffs, states, small places.

Harsh by instruction. Where a move is app-shaped but my execution leaned marketing, it is marked by the execution.

## The premise

| Move | Verdict | Why |
|---|---|---|
| The POV: "The work lies flat in the light; what you can act on floats above it." | **marketing** | A keynote sentence, written to be shown. A tool's principle would be about what someone does in it ("you can always see what needs you and act without scrolling"), not how it is lit. |
| Taking the reference from Liquid Glass (an OS visual language, presented through Apple's keynote and newsroom) | **marketing** | I read the launch material, not apps in use. OS chrome is designed to be noticed for a season; a forge has to disappear for years. |
| Choosing the ground for "can't be mistaken for generic SaaS" (the slop test) | **marketing** | Optimizing for difference at a glance is a brand goal. An app is judged at the fiftieth view, where difference is noise. |

## Ground, layout and depth

| Move | Verdict | Why |
|---|---|---|
| A dark desk around the page in both themes (light mode too) | **marketing** | It's a lightbox, a presentation frame. In light mode it puts a dark mass around every page for hours, and it spends 20–40px of the width on framing. |
| The work as a "sheet": a rounded (20px) lit page floating on the desk with a drop shadow | **marketing** | A device-mockup look. It reads well in a screenshot. Over a workday it's a frame around everything, and the rounded corners clip what's at the edges. |
| The PR state as a 3px light on the sheet's top edge | **marketing** | A mood cue. The state is already in the headline. A colored edge that only means something once you've learned it is decoration. |
| Header, repo name and tabs on the dark desk rather than on the page | **marketing** | It splits the app into a dark stage and a lit page. The tabs (where you are) sit in the low-contrast zone, and repo navigation gets the least light. |
| Three named depth layers (desk, sheet, glass) | **marketing** | A system invented for a narrative. An app needs at most "page" and "thing over the page" (a menu or popover). |
| The 20 / 16 / 14 / 9 / 5 radius ladder, "concentric" | **marketing** (20, 16), **app** (9, 5) | The big radii serve the floating-object story. Small radii on controls are just good controls. |

## Glass

| Move | Verdict | Why |
|---|---|---|
| Glass as a material at all (backdrop blur, saturate, translucency) | **marketing** | It costs legibility and rendering to look like a material. Apple added a transparency slider within a year. In an app, the thing over the work should be solid and clearly bounded. |
| The specular sheen, gradient rim "as a lens catches light", inner and outer hairlines | **marketing** | Pure rendering for its own sake: detail you admire on view one and stop seeing by view ten, except as noise around the controls. |
| A 5px lens "so the code reads blurred and tinted through it" (the CD's ask, which I met) | **marketing** | Making the content behind a control visible but unreadable is the definition of visual noise behind text. AA survives only because I measured for it. |
| The dark lens dimming what's behind it (brightness .55) to hold AA | **marketing** (a patch on a marketing move) | It's the right fix for glass, but it's a fix for a problem an app shouldn't have. |
| Menus and popovers as glass | **marketing** | Menus are read quickly, many times a day. They should be solid. |
| Glass turning solid under reduced transparency, more contrast and forced colors | **app** | Correct and necessary, and the solid version is what every user should get. |
| The contrast method: measuring text over the worst content under a surface | **app** | Keep it, for any overlay. |

## The decision dock

| Move | Verdict | Why |
|---|---|---|
| The review decision always reachable, sticky at the top edge as you read a long diff | **app** | Real workflow value: you decide where you finish reading, without scrolling back. GitHub's floating Review changes does the same job. |
| Resting compact in the tabs' row, where GitHub puts Review changes | **app** | Familiar placement, no extra row. |
| Growing on intent (the note and the act appear after choosing) | **app** | Progressive disclosure in a small place. |
| Three choices at equal weight (Approve, Send feedback, Let the agent decide) | **app** | It's substance (round 1's decision), not style. |
| The dock tinted green and edged by state | **marketing**-leaning | One tinted container among neutral ones is fine once. A tinted glass object with a colored rim is an effect. A plain "Your call" label does the work. |
| Choices as keys "etched in the glass" | **marketing** | Low-contrast keys whose affordance depends on rim light. Buttons should look like buttons. |
| The growing animation (`dock-grow`), the glass "settle" overshoot (`--ease-settle`) | **marketing** | Motion as character. Overshoot on a control you use fifty times a day is a tic. |

## Color

| Move | Verdict | Why |
|---|---|---|
| Warm graphite neutrals (h65, low chroma) | **app** | Quiet and readable, and it carries no story. |
| Brass as the accent, "the color of light" | **marketing** (the story), **app** (a non-blue link and focus color that passes AA) | Drop the lamp narrative and keep the color only if it tests well for links and focus in long sessions. |
| The brass "lamp bar" under the current section and tab | **app** | It's an underline on the current tab, the standard indicator. |
| State colors with one meaning each (green, red, plum, orange) | **app** | Needed for scanning lists and checks. |
| Earth-pigment syntax (rust, moss, ochre, slate, plum) at low chroma | **marketing**-leaning | Chosen to match the palette's story, not for token discrimination. Low-chroma syntax helps reading flow but hurts telling tokens apart. Test it against a reading task, not a mood board. |
| Diffs: state in the gutter, a near-white line wash | **app** in intent, **unproven** | A quieter wash is defensible (GitHub's "classic" is loud). But at L.988 the changed lines may stop popping when you scan a long diff. That needs a scanning test. |
| "Ready to merge" strips in the dock's green | **app** | Color for "needs you" in a triage list is functional. |

## Type

| Move | Verdict | Why |
|---|---|---|
| Atkinson Hyperlegible Next for UI text | **app** | Chosen for legibility at 12–14px, which is the app's problem. Its character is in disambiguation (I/l/1, 0/O). |
| Atkinson Hyperlegible Mono for code | **app**, unproven | Disambiguation matters in code. Its density against JetBrains Mono or SF Mono over a 500-line diff is untested. |
| PR title at 1.875rem/700 | **marketing**-leaning | Bigger than a working view needs. GitHub's ~2rem regular is already large; mine was set as a headline. |
| Bricolage Grotesque (pin-up 1, dropped) | **marketing** | A display face with character only at poster sizes. It was rightly dropped, but it was my first instinct, which says where I was looking. |

## Marks

| Move | Verdict | Why |
|---|---|---|
| Agents and people distinguishable at a glance (square vs round, mono name) | **app** | Substance; it helps you scan who did what. |
| Agents as "lamps": a dark tile with a lit brass initial | **marketing** (the metaphor), **app** (a high-contrast square tile) | The tile works. The "emits its own light" story is a pitch. |
| People as "paper": a tinted disc with the initial inked in their hue | **app**-leaning | Distinct from agents, every hue at AA, and calm in lists. The paper story is decoration on a sound mark. |
| The brand mark (two panes and a lamp) | **marketing** | A logo; fine, but it's brand, not app. |

## Wells, rows and density

| Move | Verdict | Why |
|---|---|---|
| Tonal wells instead of bordered boxes (files, checks, merge box) | **app** | Less line noise and clearer grouping. |
| Unboxed comments (a head line, then the words) | **app** | Denser conversations; this is where the field has gone. |
| A thread set into the code under its line, with an edge on its straight side | **app** | Clear attachment to the line. |
| Overview rows as separate rounded tonal strips 4px apart | **marketing**-leaning | Cards by another name. A triage list scans faster as a continuous table with row hover. The gaps and radii cost density and align the eye to blobs, not columns. |
| GitHub's map, density and diff line height kept | **app** | Familiarity is the owner's ask. |
| Baselines of names in running text (`8f07d1b`) | **app** | The owner's complaint, and a craft basic. |

## Chrome

| Move | Verdict | Why |
|---|---|---|
| Header keys (`+`, bell, Code) as glass keys on the dark desk | **marketing** | Effects on the most-used controls. |
| Search as a dark well on the desk | neutral | It's the frame's fault, not the search box's. On a normal header it'd be a normal input. |
| Footer on the desk | **marketing** | Part of the lightbox. |

## Tally and what I'd keep

Most of what makes Material Material is **marketing**: the desk, the sheet, the glass and its rendering, the state edge, the lamp story and the motion character.

What survives as **app**:
- the sticky dock that rests in the tabs' row and grows on intent;
- tonal wells and unboxed comments;
- legible type chosen for small sizes (Atkinson Next);
- agents and people told apart at a glance;
- state colors with one meaning;
- a non-blue link and focus color;
- worst-case contrast measurement for anything that overlays content;
- the baseline rules.

## Where I went wrong

I researched an OS's launch (keynote, newsroom, design-award pages), not apps that people work in for hours, and I took "go bold" to mean "visible at first glance". The next research should start from long sessions in real tools: IDEs, mail clients, spreadsheets, design tools' working canvases, GitHub itself. Ask what survives the fiftieth view.
