# Critter preview: notes

*critter-preview, 2026-12-12. For design-director, then lead and the owner.*

**The question:** the owner thinks the critters look good as avatars beside names. Would they work as githost's avatars, on the real pages, if nothing else changed?

**The answer, in short:** for **people and agents**, mostly yes. They are charming and they hold at every size we use. At night they are better than the stones. By day they are pale, and many agents look alike. For **repositories and organizations**, no. Under 24px they turn to mush, and they are 10 to 40 times heavier than a person's creature.

## Where things are

- **Code:** githost branch `proposal/design-director/critter-preview`. It is a preview and is not for landing. Its base is design-system's /8 with a clean merge of `proposal/design-director/record`, which brings the Record home and seeds `orbit`. Neither /8 nor main has them.
- **`pairs/`:** before | after, side by side, at 1440 (the top 1300px), light and dark, for all seven pages. Start here.
- **`frames/before/` and `frames/after/`:** the whole pages, at 1440 and 390, light and dark (WebP).
  - The pages: the PR page (the seed's #11, `pull-branch`), the Overview (`needs-you`), the Record home (`record`, orbit), the repository list (`repos`), the agents list (`agents`), an agent's page (`agent-busy`, builder-7), and People (`people`, atlas).
- **`crops/`:** 2x crops, each a before row stacked over its after row, light and dark. They show the feed (the Overview's agent rows, `lately`) and the timeline's comment heads (`comment-head`).
- **`webkit/`:** the PR page and the Record home in WebKit, in both moods, before and after. These are screencast frames (JPEG); there are no screenshots anywhere.
- **`checks.json`:** the axe results for every page, both passes and both moods. It also has each mark's position against its name, in Chrome and in WebKit.

### What "before" means here

"Before" is /8's stones, not main's. It is the same build and the same seed, with the old marks brought back by a preview-only cookie (`preview_avatars=stones`). So the only thing that differs between a pair is the avatars.

Two frames come from later shoots on new seeds:
- the PR page "after", reshot after the gutter fix below;
- the repository list "after", reshot after its gutter fix.

On those two, times and commit ids differ from their "before". Nothing else does.

The repository list's pass-2 "after" still shows the crowded 20px gutter. The fix is in the code, and the kit pass shows it.

## Decisions

- **The test is avatars only.** People, agents and orgs everywhere (`IdentityMark` and the feed island). Repositories in the repository list, the repository header and search results, where an octicon stood. The rest of the interface is untouched: no hero, no glow, no kit colors, today's lockup.
- **Person versus agent, without color.** The creature has no ground of its own. It sits on its tile:
  - a round for a person, a slab for an agent;
  - softer corners for repositories (22%) and orgs (20%);
  - the tile is a breath of fill and a hairline outline.

  I added one option to the vendored generator, `corner`, so an agent's creature clips to its slab rather than the kit's round. The kit's warm and cool lights add a second cue, by color.
- **Both moods are drawn, and CSS shows one.** Day creatures by day, night ones by night, by `prefers-color-scheme`, and by `[data-scheme]` for /-/ui's specimen panes. The creature draws on the page's own surface (`ground: 'none'`), as brand-lead asked: white-ish sheets by day, the UI's surface by night.
- **Baselines.** A critter has no letter, so the mark keeps its letter, invisible, as its baseline. Every mark in a line therefore keeps exactly the stones' geometry, its middle on the name's capitals. `checks.json` shows the same offsets before and after, in Chrome and in WebKit.
- **Deterministic, with no fetches.** The generator is pure. The same name gives the same bytes on the server and in the island, and a page adds no subrequests.
- **A repository's creature comes from its name alone.** The kit can grow a repository from its roster. But an avatar that changes when a writer is added stops being the repository's face, and most pages don't have the roster. So every repository is drawn with the same fixed roster.
- **Ids are per instance.** No creature can borrow a clip or blur from a hidden copy of itself. In the island they come from `useId`, so hydration matches.

## What the port needed

1. **The generator,** vendored as `apps/web/src/lib/critters/colony.ts`, plus `corner`. For brand to take upstream if this goes ahead.
2. **A wrapper,** `critter(name, shape, size)` in `lib/critters/index.ts`. It maps githost kinds to the kit: human/User is a person; agent, Bot and admin are agents; Organization and Repository map to their own kinds.
3. **`IdentityMark` and the `ActivityFeed` island.** The island is the one place that drew its own marks.
4. **CSS:** the tile, and which mood shows (`components.css`, `.mark.critter`).
   - The tile's edge is an **outline**, not a box-shadow. The timeline gutter rings marks with a page-colored box-shadow, which erased the edge, and with it the round/slab cue, on the PR page. Fixed, and that page reshot.
5. **Two gutters,** in the repository list and search hits, went from 1.25rem to 2rem. A repository's creature is a 32px avatar there, where the octicon was 16px. Fixed, and that page reshot.
6. **Tools, kept on the branch:** `ui-shots.mjs --passes` (one serve and seed, a pass per cookie) and `--then` (a script run against the same host: axe and WebKit here). There is also a `comment-head` row target.

## Measured

- **axe** (WCAG 2.0/2.1/2.2 A and AA): **0 violations** on all seven pages, light and dark, before and after. The critters are `aria-hidden` beside visible names, as the stones were.
- **Geometry:** a mark's middle against its name is identical before and after, at 16 and 20px, in Chrome and WebKit.
- **WebKit:** renders the creatures, their blur and their multiply blend as Chrome does.
- **Weight, inline, both moods** (the page carries both):

  | creature | at 16–24px | at 32px | at 40px and over |
  |---|---|---|---|
  | person or agent | ~1.8 KB | ~2.2–2.8 KB | ~2.2–2.8 KB |
  | repository | ~17 KB | ~17 KB | ~31 KB |
  | organization | ~38 KB | ~38 KB | ~92 KB |

  A repository list of 15 rows carries about 250 KB of repository creatures before gzip.

## Verdict, as someone opening githost for the first time

- **People and agents at 32–40px** (the timeline gutter, People, the Overview's agent rows): they give every identity a face. builder-7's blue flask and rhea's amber palpon become things you remember, where a letter on a stone was a label. The round/slab tile reads at a glance once its edge is drawn.
- **By night they are the strongest thing in this preview.** Each one is a small lantern on the dark surface, warm for people and cool for agents. That is the owner's "they look good next to the agents", and it holds on real pages.
- **By day they are pale.** They are hairline drawings with one bright dot, on near-white sheets. They sit quietly in the paper UI, which is right, but they carry less weight than the stones did. In a dense list your eye finds the names, not the faces.
- **They are less distinct than they look on a board.** The kit has five forms (bell, palpon, flask, berries, coil) and five lights per kind. On atlas's People page, four of nine identities are tall thin palpons with blue dots: auditor, intern-bot, license-scanner and planner. rhea-scout, on the Overview, is a fifth. At 16–20px you can't tell them apart. The stones told them apart by letter and tone. If this goes ahead, brand would need more variation among small agents: more forms, or the light's position or count.
- **At 16–20px, in meta lines and the feed,** people and agents hold. They don't turn to mush, thanks to the kit's simplified small forms. But they read as "a figure with a light" more than as a particular someone: a cue for kind (warm or cool, round or slab), not a face.
- **Repositories and organizations: they fail as avatars.**
  - Under 24px they are mush. The 24px repository in the repository header is a smudge on both moods.
  - At 32px, in the repository list, a repository is a spidery scribble that doesn't say "repository" and is hard to tell from the next one.
  - An org's school of colonies at 16–32px is noise.
  - My recommendation: keep the octicon for repositories and orgs in rows and headers. A repository's creature could appear only at 64px or more, where it is beautiful (a repository's home or an org's page), if the owner wants it at all.
- **If it lands:** creatures shouldn't be inlined per row. Each one would be served as a static SVG, immutable for its seed and size, cached by the browser. A person's creature at ~2 KB is affordable inline. A repository's at 17 KB, or an org's at 40 KB, is not.

**Overall:** critters for people and agents, yes, with more variety among small agents, and the night mood is a pleasure. For repositories and orgs, no, except perhaps large on their own pages. The day mood needs the owner's eye: quiet and right for the paper, or too faint to be a face.

## Do these pages carry N1's warm-and-cool split? (the owner's reading, via design-director)

**Only inside the creatures, not in the interface.** On N1, githost's own palette carried the split: people warm, agents cool, the PERSON and AGENT labels in those hues, and refs in blue. These pages keep /8's interface exactly, as briefed:
- the "agent" chip and the "person" and "agent" words on People and the agents list are neutral gray;
- refs are neutral mono chips;
- links and the current tab are /8's indigo.

So the split shows only as each creature's light: amber for people, blue to teal for agents. That light is a dot of a few pixels at 16–20px. It is a bright point by night, and a small saturated dot on a pale drawing by day.

The frames are therefore a fair test of the creatures alone, and not of N1's look. If the owner liked N1's colors, the next step is for design-system to give the interface the same warm and cool roles. That would mean the kind labels in person and agent ink, and perhaps refs in blue. Then this preview could be reshot on that palette with no change to the critter code: only the token values change.

## Pass 3: critters with the kit palette, and the new small faces (critter-preview, later the same day)

**What changed since passes 1 and 2:**
- **The owner, via design-director: no outline.** The tile became a fill tinted by kind.
- **The faces:** lr-room's D12 small faces, vendored unchanged. Agents now vary in form, light count and placement, and girth.
- **The tile is the kit's own:** `shape` for round or slab, and `tint` for the fill by kind, in both moods. My CSS tile and `corner` are gone.

**Where things are:**
- **`pairs-kit/`:** stones | critters with the kit palette, all seven pages, 1440, light and dark.
- **`pairs-new-faces/`:** stones | the new faces on today's indigo palette, for the Overview, the agents list and People.
- **`frames/kit/` and `frames/new-faces-indigo/`:** the whole pages at 1440 and 390.
- **`crops/*.kit.2x.webp`:** the 2x crops.
- **`checks-kit.json`:** axe, **0 violations** on all seven pages in both moods.

**The kit palette, as token overrides behind `preview_palette=kit`:**
- links, refs, focus and the current tab's line in accent-follow: glass `#19648c` by day, spark `#8fe3ff` by night;
- the primary button filled with accent-action amber, with on-accent-action text;
- attention in the kit's attention token;
- written kinds ("agent", "person", the profile's kind label) in agent-ink and person-ink.

Amber is never a state's sole cue: by day the current tab's line is follow, not amber.

**The new faces:**
- planner is a bell with two lights, auditor and rhea-scout are berries, and intern-bot and license-scanner are wider tubes with their lights in different places.
- At 16–24px, neighbors now differ in silhouette and not only in tint.
- One look-alike pair is left: auditor and rhea-scout are both berries. lr-room is adding a tie-break for it.
- The tinted fill gives the day mood the weight the outline lacked. Round versus slab reads in both moods, without the line the owner disliked.

**Indigo or the kit palette: my read.**
- **The kit palette ties the text to the avatars.** On the PR page, "agent" in cyan and "person" in amber in the sidebar echo the creatures' lights. Person versus agent then reads at a glance across a whole page, in the avatar, the tile and the word. That is N1's quality, and it's real.
- **It costs calm and the difference between links and refs.**
  - Links, refs and the current tab are all one blue. A ref chip now looks like a link and isn't one.
  - With cyan agent labels beside them, a dense page (the PR timeline, the Overview) carries a lot of blue.
  - Indigo was one quiet accent; the kit palette has three working colors.
- **What I would take:**
  - person-ink and agent-ink for written kinds;
  - follow (glass) for links, focus and the current tab, replacing indigo. It is calmer than it sounds by day: a deep blue-teal that sits well on the warm paper.
  - Refs keep their neutral chip, so a ref doesn't pass for a link.
  - The amber primary is fine as a fill. Pages have few primaries, and it reads as "do this" rather than as a state.
- **By night, the kit palette is the better of the two.** Spark links and amber and cyan labels on the warm charcoal look as if they belong to the creatures. Indigo by night is grayer.

## Neutrals: warm against cool, under the kit palette and the new faces (critter-preview)

**What this is:**
- **`neutrals/`:** the Overview (`needs-you`), the PR page, People and the Record home at 1440, top 1100px. Each pair is warm on the left (today's neutrals) and cool on the right, one image per page per mood.
- **`checks-neutrals-*.json`:** axe, **0 violations** for both sets in both moods.
- **The code:** on the preview branch behind `preview_neutrals=cool`, as token overrides (tokens.css, the last block).

**The cool set:**
- **Day** comes from the kit's tokens.json: canvas and overlay white, subtle `#f8fafb` (between white and the kit's surface `#f6f8f9`), borders from its line `#e3e8ec` (`#dce2e7` default, `#e9edf0` muted), ink `#1b2a3a`.
  - Muted text is `#4f5a67`, one step darker than the kit's ink-muted `#5a6472`, because githost uses muted for whole lines of meta.
  - Tuned by eye: the page `#f3f5f7`, header `#eceff2`, chrome `#e3e7eb`, hover, selected, active and neutral fills (`#eff2f5` to `#dee3e8`), control border `#7d8894`.
- **Night** is a cool charcoal stepped like today's warm one: page `#121519`, canvas `#1b2026`, subtle `#1d2228`, overlay `#222830`, inset and header `#0e1114`, borders `#353d46` and `#252b32`, ink `#e6ebf0`, muted `#b9c2cc`, subtle `#929dab`.
- **Contrast:** muted text is ≥ 5.4:1 on every surface by day and ≥ 6.2:1 by night. The subtle step is ≥ 4.5:1 on page, canvas, subtle and inset. It falls to 4.3 and 4.0 on the selected and neutral fills, as today's warm set does (4.32 and 4.01).

**My read, per mood:**
- **Day: cool.** Under the kit palette, the warm paper fights the accents. Glass-blue links and refs and cyan agent labels on a yellowed sheet read a little muddy, as if two identities were laid over each other. On the cool set, the critters' glass, the follow blue and the navy ink are one family, and the amber of people and the primary becomes the warm accent rather than the whole page's cast. That is N1.
  - **Against "harsh":** the cool day is not GitHub's white. The sheets sit one step above a `#f3f5f7` page, borders are soft blue-grays rather than gray, and the ink is navy `#1b2a3a` rather than black. The softness comes from the step and the ink, not from warmth.
  - The one place it reads colder is the gray header band. If the owner finds it harsh, the header and chrome steps are what to warm first.
- **Night: warm.** The cool charcoal is clean, but it makes githost look like any dark IDE theme. The night creatures are cool lanterns, and on cool charcoal they lose their contrast of temperature. On today's warm charcoal, the cyan agents and spark links glow against it, and the amber people feel at home. The kit sets night on warm charcoal (`#201d1a`) for the same reason.

So: **cool day, warm night**, which is the kit's own pairing and the board the owner liked. The night ladder stays as it is, and the day ladder becomes the cool set above.

## Cleanup

The serves are stopped. My Rust target, the test instance (the shots' seed directories are removed on exit) and the shot cache are deleted after this commit. The frames here are the copies to keep.
