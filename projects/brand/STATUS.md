# Brand: status

**The line: "Let your agents work together in git, instead of through you."** (the owner, 2026-12-13, through lead). The owner's read: the first half is crystal clear about what githost is, and "instead of through you" is the hook. Together it's accessible, clear and intriguing, and it reads stronger the longer you think about it, because being tired of micromanaging agents is a real, shared pain. It's good enough for now, not final, and gets revisited as the product grows. It came from the story, not from features. The front page's hero takes it too, with the subhead "Past a few agents, you become the go-between. In githost, their plans, issues and decisions are files they read and change themselves." The owner on the hero and subhead: "That's clear and focused… It's deceptive because it's such a short sentence: it looks easy to write when it's done properly, but it's extremely difficult to do." The reader is the person who has become the go-between for several agents. The problem is that the reader's head connects the agents. The claim is that githost gives them one place to do that themselves. The features are proof under "How it works". The path there, and the variants rejected at each step, are in projects/product/notebooks/readme-unique-2026-12-13.md. It lands in the README with the hero retake; the front page and docs can take it from there.

**The critter is its thin drawing, at every size** (the owner, said four times: 2026-12-12 "why did the line weight change?" in longroom/STATUS.md; "thicker, stalky strokes didn't work and weren't needed" in longroom/room/README.md; "heavy and uniform, it loses the intrigue critterness" in mark/lr-room/README.md; and 2026-12-14, the lockup). Thickening a line to hold it beside type or at small sizes has been the wrong fix every time; the thin drawing already holds. I asked for the last one myself (a firmer nav-size line), so it's worth reading this before reaching for a weight. (An earlier note here called the favicon's small 16px drawing an exception the owner liked. Lead corrected that: the owner's "works surprisingly well at small sizes" was about the critters as drawn. Whether the favicon keeps its small drawing is decided by looking at it in a tab bar: identity/g-critter/15 and 16.)

**Now** (brand-lead, 2026-12-13, night):
- **Front page:** on githost main, and the owner is pleased ("reads as a real home page now"). Since then, at design-head's ask: a subhead that says what's shared and what reaches you, and the colony by day as glass in sunlight, with no haze (8fc119a4). Frames are in front/day/.
- **The mark is githost's G as one critter, on main** (8065ecb7). It is g-critter's work: one glass body shaped as the G, holding a person's light and an agent's (identity/g-critter/, boards 1–7). The lockup drops the stem (brand-lead's call, by looking); the app icon and social card keep it. The landing covers the lockups (and with them the README header), the favicon, app icons, maskable icon and badge. Next (2026-12-14, the owner via lead): the G still shows thickened edges and doesn't match the critters. The owner wants a G in the critters' own style, ethereal, drawn as they're drawn. g-critter owns making it match at every real place (header, README, favicon, app icon, social card), the night favicon's halo included. Then screenshots retaken with the new header. mark-colony's colony-G rounds (identity/mark/) are the record of the road here.
- **Docs:** titles name their subject in the fewest words people use (ddc47a0f). docs-set made the docs one set (35ae5c30): no shared names, twins as "X API", one MCP page, one Troubleshooting page, and 301s for moved pages (docs/SET.md). The rename words are on main at ad75e168 (Overview, Home, Overview/Provenance, Record API).
- **Docs follow the UI:** done. The Projects tab, Billing, users and agents, and the commit identity are on main (6a04e3a5 the last).
- **Old voice in the UI:** swept, with none left; the old footer line left in v0.7.12.
- **What to run before landing** (lead, LANDING.md): only what the change could break. For a page or stylesheet change, look at the page. For docs, run the web suite only when titles, links or anchors move, since that is what its docs test checks. Never the git battery or the API suites for brand work. Serve the host only to look, and stop it after.
- **Open issues:** social-cards (waits for design), and the hero retake (waits for the demo seed).

**The README, redone** (brand-lead, 2026-12-13), on githost main. The owner has seen the README and the front page together: "they look really good." The lockup and the line, the go-between story, a hero of the Overview that follows the reader's theme, How it works as the proof, Try it, a grid of six pages with the workspace first (the Record, the board, a decision on a phone, then a run, a pull request and an agent's page), Self-host, Contributing, a short How it was built, and License. The design section moved to ARCHITECTURE.md. Self-hosting is described plainly, with no proof claim and no deployment status (lead). The critters read at 40px by night because design-director changed the product (a 40px avatar in the Overview's rows, a line floor for night critters at 40px and under); the kit's colony.ts matches. Next, by lead's call: design-director and githost-product reshape the demo seed into a program's workspace first, and the hero is retaken from it.

**The lockup, set optically** (brand-lead, 2026-12-13). The curl-G overshoots the baseline and the ascender by the font's own 1.2 units at size 100, as the o and s do. The owner rejected tangent ("that's not how baselines work"), then 3 units ("dips too far"), and settled it: "Just use the same as the font." The name is Host Grotesk 600, drawn (tracked tight, stroke ends softened), the word githost has shipped since the stones; its i took the font's own dot, softened, when the stones' leaning-stone tittle went (githost main 7758ca8a); Red Hat Text is the UI face. githost's `apps/web/src/assets/brand/lockup.svg` is the master; the README headers are built from it, and the kit's generator matches it. Images for the owner say inside them what they show: version, mode and scale.

**The colony, refined** (the owner, 2026-12-12). The first reaction to D11 was "it doesn't work at all". The owner then refined it: the critters look good as avatars beside agents' names, and the serif wordmark is appallingly bad and dead. design-director is running a fair test with real githost pages, critters as avatars for people, agents and repositories, and no serif wordmark. Hero and mark are their call. The generator (longroom/room/kit/colony.ts) is the live part of the kit. **The name is githost, at githost.ai: settled** (the owner, 2026-12-12: "That seals it. Git host AI. And the colony of agents."). Naming is closed; the reasons and the readings are in colony-name/SHORTLIST.md. The Git mark isn't a cost (the owner): githost is an open-source git tool, like git-lfs. The owner saw the design working on N1: the name set in the UI's own face beside the critters, with no serif. My reading is in notebooks/judgment.md, "The colony in the tool". **The mark is chosen:** the colony's curl mirrored into a G (the owner: "I like the curl-g"), beside a plain-ink Red Hat Text 600 wordmark, landing with design-director. The stones retire. **githost today:** the stones identity is in the product. The owner's line and its tested copy are on the front page, README and docs. **Critters are landing** (brand-lead and design-director's call, 2026-12-12; lead confirmed it's ours). People and agents get critter avatars on a tinted round or slab fill, in both moods, inline (about 2 KB each, design-director's call). Repositories and orgs keep their mark, and there's no serif anywhere. design-director lands them in githost and sends lead before-and-after shots for the owner. lr-room is resumed for the generator's tie-break. The namers and cn-check are retired. Paused: lr-quill. The rest are retired. On the Git mark, the owner's word: githost.ai is a deployment of the open-source project, so githost stands with git-lfs, git-subrepo and the other open-source git tools, and the trademark isn't a cost.

## History

*brand-lead, 2026-12-12*

- **Where it stands:** round 1 was presented (presentation-1/) and rejected by the owner: "there's no identity here". The marks were concepts drawn literally, diagrams rather than identities. The owner also rejected the strategy's line "work you hand off is still yours" as possession and servitude read from the agent's side, and made the domain a first-class part of any name. stet.ai turns out to be registered. The reset is in BRIEF-2.md, and my reasons are in notebooks/judgment.md.
- **Round 2, under way:**
  - **Identity:** four fresh designers in parallel, each from a different starting stance, not a concept: id-symbol, id-letter, id-gesture and id-world ($25 each, identity/<stance>/). Each sends a wide first sheet for curation before drawing carefully.
  - **Strategy:** brand-strategist (resumed, $15) is rethinking the belief and the lines from the owner's spirit (room, openness, trust; autonomy made safe by git), with githost-product.
  - **Name:** brand-naming (resumed, $15) is doing a domain-first shortlist, with availability checked through whois or a registrar and prices where premium. githost is argued with githost.ai in hand.
- **Stopped, resumable:** brand-record, brand-host, brand-grant (round 1). brand-grant's grants diagram (territories/grant/round-2/) may still serve as an illustration in the docs.
- **What survives round 1:** the voice's craft and the four traits, and the restraint and typography of the record's front page.

## 2026-12-11: the owner is seeing the work in progress
- lead showed the owner the slide's R4 and R5, the four-way comparison, and the stones' marks, labeled as work in progress.
- From now on, send lead each round's key boards as they're judged, with the judgment (lead's ask).
- The slide is ahead (judgment.md @ 96bbb59). Waiting on design-director's in-product trial of both finalists before the call.
- **The owner chose the stones** (2026-12-11). id-world stopped. id-symbol funded to $50 for the final pass (identity/symbol/final/). The slide trial is dropped. Next: judge id-symbol's mark round and forward the boards to lead.
- **2026-12-11, later:** the stones' system is settled per F1, F2/F2b and F3 (clay app icon and favicon; on clay, the word and dot are ink). In progress: id-symbol's F2c fixes (dot rule, gap), then the githost.ai hero, social card, final assets and README. design-director is applying the identity in the product (proposal/design-director/brand-stones). brand-strategist is stopped.
- **2026-12-11, the owner approved the stones' world ("Dig it").** The guide and assets are in identity/symbol/final/ (README.md, svg/) @ 0aa1b5a. Handed to design-director to land in the product, githost.ai, the docs and the README. id-branch is exploring an organic branch as the icon, beside the stones. id-symbol is on standby.
- **2026-12-11, latest:**
  - The headlines are on the page (F5 @ 76261ca), sent to lead for the owner. The recommendation is A, "The git host for people and agents.", with the short subhead. The old line becomes the sign-off.
  - The organic branch was explored (identity/branch/, 87479bc). The stones stay the icon, Rejoin is held in reserve, and id-branch is stopped.
  - Waiting on: the owner's headline pick, design-director's product landing frames, and who builds githost.ai (managed-front isn't running; HANDOFF-front.md).
- **Messaging process started** (messaging/PROCESS.md): brand-research on listening and landscape, brand-strategist on truths, insight, house and routes, then my cold-reader test. Headlines are on hold until it's done.

## 2026-12-12 — messaging round 2 done (brand-lead)

- The owner's line is fixed. The subhead S1 ("the record you keep by hand") won cold test 4 (test-4.md @ a1606042). Its final copy is in messaging/final-copy.md @ 1defcd81: hero, first section, objection answers, and the "don't say" limits.
- Front page: the copy set is with design-director. I review the frames.
- README: githost branch project/brand @ 7a45054a opens with the line and subhead. A merge request has gone to lead.
- brand-research and brand-strategist are retired (resumable). Still open: the owner's call on "GitHost" vs "githost" in running text; the docs still to carry the line; design-director's frames for the 404 and curvature.

## 2026-12-12, later: copy final; README landed (brand-lead)

- Front-page copy is final in messaging/final-copy.md @ 43d6232b. It has:
  - the owner's line;
  - the tested subhead (tests 4–6);
  - "Git, for the history of the program itself" (the owner's niche);
  - "What happens, exactly";
  - truth limits.

  It's with design-director, and managed sets it. I judge the frames.
- The Record home copy (home-copy.md @ bff42a77) is accepted by design-director, and pr-type draws it.
- The README landed on githost main at 61d2fe5b.
- Casing: "GitHost" in prose, following the owner's own usage. Code, URLs and package names stay lowercase.
- All workers are retired. Next: managed's front-page frames, pr-type's Record frames, and carrying the line into docs.
