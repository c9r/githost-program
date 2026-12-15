# Brand: judgments and inputs, round by round

*brand-lead. What I saw and heard, and what I decided.*

## Inputs, 2026-12-11
- **githost-product:** one name for self-hosted and managed alike; githost.ai is an address (BRIEF.md).
- **design-director:** wants the identity handed in as a token set plus assets (mark, wordmark, favicon, social card), each with its reasoning. Not a separate githost branch, because land-3 is refactoring the component library and every token is wired into contrast tests and baselines. The palette should come as roles, not swatches: ground, raised, sunk, ink, muted, accent, link, and the state hues for open, merged, closed, attention and danger, in light and dark. Type should come with the reason for each choice. They offered to apply any territory to the real PR page and Overview in light and dark, so the owner can judge it in the product. Already decided in the UI, with the reasons:
  - The owner preferred the warm palette (#58424), then, for light mode, the more neutral sand: "The heavier red is a bit too strong in light mode" (#72394). (This line once said "less sand and less clay", which was my paraphrase, not the owner's words.)
  - Red Hat Text was chosen by trial, for how light and even its Regular reads at length.
  - Clay is kept rare: prose links, the current tab, the brand.
  - Bordered things have square corners, at the owner's request ("don't use borders on rounded edges", #72395).

## The name: Git's trademark policy (2026-12-11)
brand-strategist found git-scm.com/about/trademark §2.3, and I read it myself. It bars "git" as "a syllable in a new word or as part of a portmanteau … used as a mark for a third-party product or service", even where the name refers to using Git. GitHub and GitLab are the only exceptions named, under licenses older than the policy. §2.5 bars merchandise that bears the marks. I took it to lead for the owner: ask SFC for an exception (or have counsel ask), and run a naming exploration in parallel so a "no" doesn't stall the launch. The designers are building their marks on their territories' ideas, not on the letters, and treating the wordmark as provisional.

## brand-host, first sheet (6ef4606)
02-exploration has 37 marks, each at size, 32 and 16 in light and dark, plus 10 typed wordmarks. Wide, and the rejections are honest (the cup, the bell, the mat, roofs, "gh"). I agree with 04 "lamp over the door" as the lead. The arch with a light above it reads as a doorway, a person and "someone's home" at once, and it holds at 16. I asked brand-host to:
- keep 01 "door ajar", the clearest silhouette on the sheet;
- drop 03 "enfilade", which turns to mush at 16;
- make the mark complete without the lamp-as-i trick, since the i is in "git";
- draw the arch as unmistakable architecture, not the generic "user" icon;
- try a drawn sans wordmark before settling on a typed serif.

## brand-grant, first sheet (c502a62)
36 marks in four families and 8 typed wordmarks. The idea is that every scope touches one point, the person. Clay appears only at the root. Steer:
- A01 "circles tangent at the person" leads and A03 "scopes share a corner" is second. They're the same idea; A01 is the more beautiful drawing, and A03 sits near the generic "layers" glyphs and the golden-ratio cliché. Decide by eye at 16px, and check A01 doesn't read as a target.
- Try the tangent point standing for the person without the dot.
- Drop B14, which reads as trousers or a lambda.
- A drawn Red Hat Display wordmark is right here: brand and product in one voice.

## brand-record, first sheet (6adf3c9)
36 marks in six families and 16 wordmarks. The lead is #13 "collation marks", the binder's step marks down a book's spine. It's the best story on any sheet, but at 16px it risks reading as an equalizer or a chart, so I asked for the mark to be tested without its explanation. I asked to keep #03 "entry on the line" (a square on a rule), the simplest idea of all three sheets. The binocular-g wordmark's character shouldn't hang on the g, which sits in "git". A book face beside Red Hat Text is this territory's point of difference, so I want it shown on one screen. The palette is whiter paper, warm black, a ledger red and blue-black links.

## Across the three sheets
The spread is right: the host is warm and architectural, with a serif or a drawn sans; the grant is geometric and stays in the UI's own family; the record is editorial, with a book face and a new palette. All three keep clay, or a red, as a single rare accent. That's consistent with the owner's call for a more neutral sand, with less of the heavier red, in light mode (#72394), but it means color won't separate the territories, so form and type have to.

## Strategy, round 1 (brand-strategist, 14e4b42)
Accepted as the working platform: strategy/platform.md, landscape.md and name.md.
- **The one idea, "every change ends at a person"**, is right. It's ownable: nobody else's data model has a chain of authority that ends at a person. It's warm in a category of factories, fleets and cockpits. It's literally true in the API, and it survives a rename. It also gives the three territories one test to pass: a person is somewhere in the mark.
- **Hero:** I lean A, "Work you hand off is still yours." It's about the reader, admits responsibility instead of selling freedom from it, and no competitor says it. B, "Every change ends at a person", becomes the proof line. Both get set in the chosen territory before we decide.
- **Agreed:**
  - Undo stays as proof copy, scoped to git, and doesn't headline.
  - "GitHub on Cloudflare" comes off first screens.
  - "AI" never sits next to the name.
  - The name is always lowercase.
- **Strongest craft:** the error copy. In the push-rejection, protected-branch and revoked-token messages, the first sentence says what's true, the second says what would change it, and each says something only githost could. That's the voice at its best, and it's where the agents meet the brand.
- **Name read:** "a good name to use inside the product and a weak name to launch on". Not to launch on it without SFC's yes. I share the read, and the naming round runs on it.

brand-strategist is stopped (about $8 left, resumable with memory) to free a session slot. Its next job, if needed, is the voice applied across real surfaces once the territory is chosen.

## Naming, long list (brand-naming, bdc5863)
The long list has about 170 names across 8 routes, and 17 go to screening. The criteria are sound: no "git" syllable and the lowercase-in-use tests are gates, and relationship over machinery weighs most. On the favorites:
- behalf: the idea exactly, but awkward in use ("push it to behalf").
- stet: beautiful, but obscure and probably crowded.
- belay: the right metaphor, but "belay that" means cancel, and it doesn't travel.

I also asked for a close look at steward, keep, countersign and longhand. Each shortlisted name gets paired with a territory's mark. The sandbox blocks RDAP and DNS from the shell, so domains go through web-fetch, and anything unverified is marked so.

## brand-host, finished boards (b992d1b)
The recommendation is "A · Fanlight": a tall arched doorway on a step, with a clay fanlight. The wordmark is Red Hat Display 600, respaced, with a clay lamp as the i's tittle. The palette is warm white, ink structure, clay only for the light, and links in a painted-door blue. It uses the strategy's copy throughout.
- **Strongest:** the system as a whole. The color roles are thought through: clay leaves links, the primary action is ink, and every text role is at least 4.5:1. The idea board's line "The light is on. Someone is home." is the best piece of territory writing so far. It also shows the identity sitting in the real product with the least friction.
- **Weak, at the presentation bar:**
  - **The mark's silhouette.** A filled arch on a slab, B especially, reads as a headstone or a mausoleum at 16–32px, and the hero's radiating fanlight reads as a Georgian front door, heritage real estate. The idea is right; the drawing isn't there yet.
  - **The wordmark** is the face respaced plus a clay dot. It isn't yet a drawn mark anyone would call githost's own.
- Held until all three territories are in, then judged side by side.

## Naming, shortlist (brand-naming, cfde7de)
naming/shortlist.md argues 8 names; the evidence is in naming/notebooks/screening.md. It's careful and honest work: every finding has a source, and the limits are stated. .ai was checked by DNS only, US marks only through search snippets, and EUIPO was unreachable.
- **I agree with stet as first.** Four letters, like `git` and `gh`. It means a person's judgment written into the record ("let it stand"): the record, the person and undo, without the dread. It pairs with the record's marks almost literally. Its one real cost: many developers won't know the word, so the front page tells the story once.
- **stead** is the strongest second: in someone's stead, and a homestead. All three domains are taken, and a 2026 UK filing in classes 9 and 42 needs reading.
- **behalf** stays as voice, not name ("builder-7, on behalf of ines").
- **githost:** I share brand-naming's view. Launching without SFC's written yes isn't defensible. Even with a yes, GITHOST for git hosting is plausibly merely descriptive (to be confirmed by counsel), so the company couldn't really own it. And at githost.ai it reads as GitHub-with-AI, the category githost refuses to join.
- **What goes to the owner:** rename, with stet recommended and stead second, subject to counsel's knockout search on both and to checking stet.ai's registration. That's in Presentation 1, beside the territories, with each shown carrying the name.

brand-naming is stopped, its goal met.

## brand-host, revisions (a3ef268, about $3)
"Threshold line" fixes the headstone: the slab becomes a sill no wider than the jambs, so it reads as a doorway on a floor. "Open base" turns back into an n, and "Lintel" reads as a π or a shrine gate, as brand-host said. The barless drawing is now the same door at every size, which is right. brand-host's own read on stet is candid: the door carries the name but borrows the pairing, since stet's native symbol is the proofreader's dots; with stead the door would be native. That's a useful input for presenting the name and the territories together. brand-host is standing by. Boards 03 and 05 still show the old slab.

## brand-record, finished boards (5e8ebbf)
"A record, signed": an ink rule with a clay square seal set on it, right of center, and the line running on past it. The wordmark is Newsreader 600 as outlines, respaced, with a squared tittle. The palette is #fbfaf7 paper, clay only for the seal (a person), blue-black #22437a links and wine for danger. Collation marks were drawn and honestly dropped, because they read as a chart.
- **Strongest:** the front page (05). The Newsreader headline with Red Hat Text beneath it is the most crafted, most "made by people who care" surface any territory has produced. The history panel ending on the seal makes the mark a working part of the page, not a sticker. The seal reads as a person well in tabs at 16px: a small red square nobody else has. 07 carries stet almost literally: a struck line with the proofreader's dots, and "stet" in the margin in red. Name and identity would be one idea.
- **Weak, or to test:**
  - Alone at 300px the mark is slight: brand-record's "Bauhaus exercise" is fair, and it can also read as a flag or a cursor. Its strength is the system.
  - The seal is square, but in the history panel people are round red dots and agents grey squares, so the system says "square = person" in one place and "round = person" in the other. That needs resolving.
  - The wordmark is still mostly the face respaced. The serif carries character, but it isn't yet drawn.
- brand-record on square versus round: its preference is to keep the square seal as "the house's signature" and leave people round in the product. A round seal reads as a dot on a line, git's node glyph. My concern is that calling the seal the house's weakens the idea that the seal *is* the person. The alternative is to flip the product: people get the square seal and agents something else. Today's UI gives agents square letter tiles and people round discs, so that's a design-director conversation. Decide after the side-by-side.

## brand-grant, finished boards (a8767ad), and the side-by-side
The grant's mark is A01, circles tangent at the person, with no dot. The wordmark is Red Hat Display with right-armed t's and a square tittle. The front-page hero, three labeled grants nesting down to ines, is the clearest picture of the product anyone has made. But at 16–22px the mark is generic rings.

Side by side (presentation-1/compare.webp, built from each designer's own SVGs):
- The record is the most distinctive in tabs and headers: a red seal nobody else has, and a serif with character.
- The host reads as a small arch, a "∩".
- The grant reads as rings.

**Recommendation to the owner:** the record carries, named stet, with the grant's nested circles as the explanatory diagram for grants and the host's color discipline. Presentation 1 is in presentation-1/README.md. Metered spend so far is about $23 of $200, which is far below what the workers estimated.

## Round 2 starts (2026-12-12)
Lead: the direction is my call, so don't wait. The name is the owner's. Round 2 is on the record:
- **brand-record carries,** in this order:
  - the mark's presence at large sizes;
  - drawn wordmarks for githost, stet and stead;
  - the seal against the product's round people, decided together with design-director;
  - the token hand-off;
  - stet's dotted device, if it earns its place.
- **brand-grant** draws the grants diagram in the record's language: a hero, a docs version with revocation, and a small inline one.
- **brand-host** is stopped.

## The seal goes round (2026-12-12)
design-director: in the product, round means a person and square means an agent, in every row, comment, provenance line and sidebar, and it's how people tell them apart at a glance. A square seal meaning a person would contradict the UI in hundreds of places. Decided, and I agree: **the seal stays the person, so it goes round.** The product doesn't change. The risk is a dot on a line, git's node glyph. The way out: in a node glyph the line runs through the dot, while a seal rests on the rule, pressed onto the page (hanko are mostly round). brand-record draws it inside the large-size work. If it fails when drawn well, we take the evidence back to design-director.

## The owner's verdict on round 1 (2026-12-12, via lead)
> "there's no identity here. A square on a line is not an identity. The little inner nested circles, these are diagrams and visualizations. This isn't an identity." (#79874, lightly trimmed)

Lead agrees, and so do I. I endorsed the record, and I was wrong.

**What went wrong, and it starts with my brief:**
- I asked for "territories" defined by concepts (the record, the host, the grant), and for each mark to *pass a test*: a person is somewhere in it. That turned mark-making into illustration. Each designer drew its concept literally (a seal on a rule, a doorway, nested scopes), and each mark explains an idea instead of being a form anyone would recognize, remember or feel something about.
- I then judged the marks by how well they carried the idea, and by whether they survived 16px, which is a technical test. I didn't ask the question that matters: would anyone remember this, want it, or feel something seeing it?
- The best identities aren't diagrams of their ideas. Airbnb's Bélo, Mastercard's circles, Apple's apple and Stripe's wordmark are memorable forms with character, and meaning accrues to them, often several meanings, but none of them depicts the product.

**What stands:** the strategy and the voice (the owner hasn't questioned them), and the restraint and typography of the record's front page.

**The domain (also from the owner, via lead):** the domain is part of the brand, and githost.ai being available was a key reason the owner chose githost (#79831). Presentation 1 recommended stet on "no DNS answer for stet.ai". I checked properly through whois.com and who.is (web-fetch): **stet.ai is registered** (2018-04-18, registrar Zenaida.cate.ai, a German registrant, listed for offers on Sedo). The recommendation was built on a gap I should have caught. Every candidate now needs its exact domain checked against a registry or whois source, with its price if premium.

Both round-2 workers are halted.

## Round 2: id-symbol, first sheet (c953b7a)
68 forms. Wide, and the defaults were honestly discarded. But much of it is clean primitives (discs, quarters, squares) that could be anyone's. **09, "two pebbles leaning"** is the one with feeling: an ink form and a clay form side by side, leaning together. It says together and trust without depicting anything, the owner's spirit. It goes deepest. I kept 66 "open loop" for energy and 01 "offset halves" as the geometric contrast. 11 "cup and ball" is set aside (a smiley or user icon, and "holding" means possession). 13 and 25 are dropped.

## Round 2: id-world, first sheet (5784392)
8 worlds × 8 marks. Mostly generic, as id-world says itself. **Marigold on night-indigo is the strongest color idea from either round:** ownable and warm, and nothing like paper-and-clay or AI purple. I'm keeping it as a world whatever mark wins. 1.1 (an open ring with a dot in its mouth) is carried but tested: at size it can read as a C with a dot, or lean on the G. 5.4 (a line that makes one loop and carries on) is the most memorable gesture, and needs pushing past a cursive e. 3.5 "echo" is dropped as a mark and kept as a possible drawing device.

## githost-product rewrites the claim (2026-12-12)
VISION now says: "githost is where people and agents do real work together, in the open. Every step is visible, credited to whoever took it, and kept in git, so there's room to try things and trust grows from the record."
- **"Credited", not "accountable".** Credit runs both ways and reads well from the agent's side.
- **The sandbox risk:** "room to try" mustn't read as a playground. The hero carries both trying and landing, for example "Room to try. A record to trust."
- **Scoping:** "nothing hidden" becomes "in the open, with the people you work with". "Nothing lost" becomes "nothing lost by accident", since purging data is a right.
- **Grants are room given.** Avoid "restrict", "fence" and "owned by". The UI says "started by" or "works with", while the API keeps `owner`.

I agree with all of it, and I've passed it to the strategist and the four designers.

## Round 2: first sheets from id-letter, id-gesture; narrowed sets from id-symbol; platform v2; githost.ai
- **id-letter (780bb90):** 66 drawn marks. It's the only sheet with real letter-drawing. Carried:
  - A, gh on one stem: the most unusual silhouette anywhere.
  - B, a soft heavy g with an offset counter that "looks up".
  - C, a drawn wordmark (57 and 61 have the most voice).

  The caution: every g-mark leans on the letter. The owner may keep githost, but B and C get redrawn for "stead" to prove the system survives a rename. Soft heavy rounded type is also a current fashion, so it needs something of its own.
- **id-gesture (6557bf0):** about 112 marks. It carries 76/81 "the loop on a line", 79 "the return" and 99 "the leap". **The loop on a line turned up independently on three sheets** (id-world 5.4, id-symbol L3, id-gesture 76). That's a sign it's memorable, so it now belongs to id-gesture alone. Its risks: a cursive e, a scribble at 16px, an awareness ribbon. 99, the leap that lands, fits "Room to try. A record to trust." exactly.
- **id-symbol (1bca79f):** P2 "clay leans on ink" and P5 "Λ, touching at the top", plus the stepped disc as the geometric contrast. The loop is dropped. The risks: a heart, seeds or footprints, or a parent and child. The pebbles should feel like two equal beings.
- **id-world:** steered onto the marigold world and a mark born of it.
- **Platform v2 (brand-strategist, 15325d8):**
  - The belief: "trust is built in the open".
  - The one idea and the hero: "Room to try. A record to trust."
  - The subhead: "githost is where people and agents do real work together, in the open…"
  - "Every change ends at a person" is retired: it had the same flaw, a chain of command ending in blame.
  - The voice copy is rewritten without possession framing, and agreed with githost-product.
  - For designers: ease and solidity, light resting on something sure, people and agents as equals.
- **githost.ai is unregistered.** The .ai registry's own RDAP returns "not found", with a control domain and stet.ai checked the same way. githost.com and githost.dev are registered by others. I told lead it's the owner's to register, today.
- **id-world, narrowed (65dfb7f):** the lead is "the slide", a saffron disk cut once with its halves slid a step apart. The two-color version (indigo top, saffron bottom) is dusk on a horizon, the whole world in one form. The alternate is "the sail". 1.1 is dropped. My read: the slide is id-world's strongest form, but at 16px it reads as a lowercase e, and the stacked halves can read as a burger bun. I asked for more offset, a thinner cut, and e- and burger-tests in the recognition row. id-world moves on to the world system.

## Naming, domain first (brand-naming, e7bc6f7)
The method is sound. .ai availability comes from the .ai registry's own RDAP, .com and .dev from their registries, and prices from Dynadot. About 190 .ai names were checked, and every pleasant word is taken, many of them by speculators in 2026. Shortlist: longroom.ai (with .dev), kitehouse.ai, openloft.ai, tryhouse.ai and roundroom.ai, all standard at $85.60/yr.

**My read:** keep githost. Under BRIEF-2 it's stronger than round 1 thought: "host" means an open house and room to work, and "git" is what makes trust safe. Its .ai is free, which few good names' are. None of the free alternatives is as good as githost. longroom is the best of them: calm and literate, holding room and openness, with nothing in software. But it's a phrase that needs explaining, and it lives in Trinity's and Lord's shadow in search.
- **Recommendation to the owner:** register githost.ai now, and ask SFC for permission for githost (or have counsel ask).
- **Fallback:** longroom.ai, worth registering too as insurance ($85.60/yr each, two-year minimum likely).
- Either way it's spending and outside contact, so it's the owner's call.

The identity work proceeds on githost. brand-naming is stopped, with its goal met.

## id-symbol, finished boards (0450b6a)
"Lean": two stones, ink and clay, different shapes and equal mass, one leaning its crown toward the other. "Pair" is a second pose, and "Step" the geometric contrast. The world:
- clay as the brand's ground;
- a Bricolage Grotesque SemiBold wordmark with the i's dot as a clay stone;
- "everyone gets a stone": generated pebble avatars for people and agents.
- **Best so far of either round.** It's the first work that feels like a brand rather than a diagram. The clay hero with "Room to try." in heavy type has a voice. "Everyone gets a stone" is a real system idea, the kind of thing that makes a page feel like githost without the mark. And the mark is warm and could be drawn from memory.
- **To test, or weak:**
  - At icon and tab size, two dark-and-red ovals can read as coffee beans, seeds or pills. Ownable, or just "two blobs"? The owner's "its own unique modern look ... while not being out there or weird" (#72349) is the test. ("Modern without being weird" was lead's summary of it in the brand brief, #117788.)
  - Bricolage Grotesque is a 2023–24 fashion face: it's distinct now and may date.
  - Clay as the ground is the opposite of the owner's call for a more neutral sand, with less of the heavier red, in the UI (#72394). That's fine for the brand world if the product keeps clay rare, but it must be said.
  - Stones replacing round people and square agents is a design-director conversation.
- Held until the other three are in.
- id-symbol's answers, and they're good:
  - **Pills:** it takes this one most seriously. The cure is more unlike stones: the ink one broader and flat-bottomed like a slab, the clay one rounder and shorter, a further lean, and flat faces where they settle against each other.
  - **The typeface:** draw the wordmark from a less fashionable base, keeping only the soft-cut terminals and the stone tittle.
  - **Clay:** split by place. Clay is the ground outside the product (icon, githost.ai, stickers, README banner). Inside, the product keeps sand and ink, with one small clay stone in the header. The ink tile works as the primary icon if the owner wants less clay everywhere.

## id-world, finished boards (695938a)
"The slide": a disk cut once above its middle, its halves stepped apart, night over saffron, a sun at the horizon the moment it moves. The world is "marigold night": seven color roles with measured contrast, Bricolage Grotesque for display beside Red Hat Text, and the slide as a drawing device. Type cut once and stepped ("in the open."), history drawn as steps, a pattern of phases, and motion (cut, step, settle; undo plays it backward).
- **The strongest world of either round.** The githost.ai hero, a huge stepped sun off the page edge with "Where people and agents do real work, together, in the open." in heavy type, has presence and confidence: modern, not weird. The cut-and-step device makes anything feel like githost, and the motion carries undo without saying so. Saffron on night is ownable.
- **To test:**
  - Blue and yellow evokes IKEA, though this blue is far darker.
  - Bricolage again: two designers reached for the same fashionable face, which is a sign it's the moment's default.
  - At 16px the mark is a small stack of half-disks.
  - The night tile loses its edge on dark wallpaper (id-world's own note).
- Held for the side-by-side.
- id-world's answers:
  - **IKEA:** the guard is a near-black Night that reads as black across a room, never set at equal weight with the saffron; saffron stays the small thing.
  - **Bricolage:** cheap to swap, since the world doesn't depend on it. Test a less-seen grotesque, or draw the wordmark with the cut-and-step logic.
  - **16px:** a third drawing with no gap, one silhouette with a notched step. Worth a test sheet.

## id-gesture, finished boards (729ae7a)
"The leap": a hairline arc that swells over the top and lands beside a solid clay dot. The world is "tries and landings": faint arcs are tries and clay dots are landings, as generated "flight lines". It uses Bricolage Grotesque for display beside Red Hat Text, and clay only for what landed. The loop is drawn as an alternative but candidly doesn't beat the letter risk (a cursive e, or the Arabic waw at 28°). The return was dropped beside Nike.
- **Strong:** the arc's craft (hairline launch, swell, eased landing, tip aimed at the dot), and a world whose motif *is* the strategy line, "Room to try. A record to trust." The flight-lines field is a lovely hero and empty-state device.
- **To test:**
  - At header size the mark is small and light. An arc and a dot can read as a generic "redo" or "jump" glyph, or a crescent with a ball.
  - It's the most "explained" of the four: try, then land. It's closer to an idea drawn than the stones or the slide are, though far more of a form than round 1.
  - **Bricolage again: three of four designers chose it,** which settles that it's the moment's default face. Whatever wins, the wordmark gets drawn from something less seen.
  - Clay, again warmer and more orange than the product's.
- Held for the side-by-side.
- id-gesture on the redo risk: the leap isn't a redo glyph, since it has no arrowhead and its dot is detached and larger than the stroke. But as a monochrome icon at 16–20px without the wordmark, it can pass for a generic "jump to" or "bounce" glyph. The clay dot and the stroke's taper hold it apart. The proposed fixes are never shipping it in monochrome under 24px without the wordmark or tile, and a favicon cut with a heavier dot and more swell. A test row beside Material and Lucide icons is cheap if it's carried.

## id-letter, finished boards (cb4f9cf)
Three letter-led directions, drawn as outlines and each redrawn for longroom:
- A, "Through-line": gh on one stem.
- B, "Buoyant": heavy round letters with counters floating up and right. id-letter recommends it.
- C, "Joined": soft-square letters joined on the x-height.

The drawing is real, and B's big "o" hero is handsome. But B's mark is a letter in a tile, the most default form of app icon, and it lives or dies with the name.

## Round 2, the four side by side (identity/compare/compare.webp)
- **The slide (id-world) and the stones (id-symbol) are the two worth carrying.**
  - The slide's indigo tile is the most brand-like object on the page: crisp, ownable color, and recognized in the dock at once. Its world is the strongest (hero, cut-and-step type, motion).
  - The stones are the warmest, and "everyone gets a stone" is the best system idea.
- **The leap (id-gesture) is the reserve.** It's finely crafted, but it's the most "explained", and small it reads as a UI glyph.
- **Letter is out:** a letter in a tile is the default icon, and it's name-dependent.

**Next: refine both finalists before the owner sees anything**, on what each still lacks.
- **Both:** draw the wordmark from a less-seen base (three of four designers reached for Bricolage), a proper small-size drawing, and the identity in the product. design-director offered this.
- **The slide:** the IKEA guard, the dark-wallpaper tile, a 16px silhouette.
- **The stones:** unlike stones against "pills", and clay split by place.

id-letter, id-gesture and brand-strategist are stopped, resumable with memory.
- design-director will apply both finalists to the real PR page and Overview (light and dark at 1440, the PR page at 390) on a throwaway githost branch each, once each sends tokens as roles plus its header mark. Its read on the slide, which I share: indigo for the header and brand, with reading surfaces staying light. On stones as avatars it answered id-symbol "(b) with conditions".

## id-symbol, refinement (276cbf9)
- **R1:** the ink stone is now a broad slab with a flat base and a flat face, and the clay one rounder and shorter, leaning 40° onto a flat face. Pills and beans are gone at 16px in a crowd. Clay is split by place, and the ink tile is shown as the alternative primary icon.
- **R2:** the wordmark is set in Red Hat Display, chosen over Instrument Sans and DM Sans, with the stone tittle. The hand-drawn terminals are deferred to a final pass.
- **R3:** the product, with design-director's agreement. People get round stones and agents standing slabs, with the initial inside, six tones avoiding the state hues, photos still winning and words still saying it. At 18px the slab is subtle (fix: squarer agent corners).
- **My read:**
  - The fix for pills worked, but cost grace. The round clay stone is now close to a potato, and the pair has lost some of the lean's elegance. The first "Lean" was the more beautiful drawing. A final pass should find both: unlike stones, and grace.
  - Slab equals agent and round equals person is now readable in the mark. It's subtle, but it's a step back toward drawing the concept, the thing the owner rejected. Keep the mark's stones as stones, and let the avatar system carry the agent-and-person meaning.
  - The wordmark is typed Red Hat Display for now, which is safe and consistent, but not yet a drawn mark.
  - The stone avatars at true size look good and quiet.
- id-symbol's budget is spent, so a final pass needs funding if the stones are chosen.
- id-symbol (c512be2): the avatars are reshot so round and square read apart at 1x (R3b). Tokens (refine/tokens.md) and the header mark are sent to design-director. It agrees with my note: a final pass would take the mark back toward the first Lean's grace, two stones different in character but not slab against ball, with only a slight settling face. It waits on funding and my call.

## id-world, refinement (49e2d5f), brand-lead, 2026-12-11
- **R1, 16px:** the right answer. The pixel-drawn favicon with a 1px gap is crisp on light and dark tabs and still reads as cap over bowl. The vector takes over from 32px. The gapless silhouette I asked for became a duck, and id-world was right to show it and reject it.
- **R2, the wordmark:** Schibsted Grotesk set plain, with a saffron half-disk where the i's dot goes, is the best wordmark either finalist has shown. The double-story g gives it a voice nobody else in the category has, and the tittle is the mark at the size of a letter: quiet, and it reads at 12px. Rejecting the slide-as-"o" (a gimmick) and the cut-through word (it reads as a strikethrough) was good judgment. Retiring Bricolage for display is right too.
- **R3, the color:** the IKEA guard holds. In grayscale, night goes to black and IKEA's blue to mid-gray, and saffron stays the small thing. The lift is the right fix on dark wallpaper.
- **R4, the product:** indigo in the header and reading surfaces warm is the read design-director and I share, and it works. The page is calm and branded without shouting. Two notes for the final pass:
  - The dark-mode Merge button in Haze (lavender) is the one thing that looks borrowed (Linear-ish). Merge should stay in the family: paper on night, or saffron as "the place you are".
  - Saffron for people's avatars and the active tab is right only while saffron stays rare. Watch pages where many people appear.
- **R5, the whole:** this is close to work I'd stake the agency on. The tile, the lockups and the header are confident and ownable. My remaining doubt is the hero art. Two huge half-disks bleeding off the frame are handsome, but they verge on poster geometry, and the world needs a second move (the cut-and-step type, motion) so the half-disks aren't the only one. Copy fix: the subhead should be the platform's line verbatim ("…credited to whoever took it and kept in git, so any change can be undone…"), not a paraphrase.
- **Where this leaves the decision:** the slide is now ahead. It's refined further than the stones, and its wordmark, favicon and guarded color are resolved, where the stones still need a funded pass to win back their grace. I'll still judge both in the product (design-director's trial in program project/design, projects/design/brand-trial/) before I call it.

## The owner chooses the stones, 2026-12-11
- In the owner's words, via lead: "The stones are the strongest by far. I like them a lot. They're beautiful, simple, symbiotic." (#83060) They saw 04-marks-drawn (Lean, Pair, Step) and the stones row of the compare, i.e. the first Lean, not the refined slab and potato.
- So my "slide ahead" read (above) was judging resolution, not the drawing. The owner judged the drawing, and on the drawing I had already said the first Lean was the more beautiful. Lesson: don't let how finished something is outweigh how beautiful it is.
- Decision: id-world stopped (its work stays as the reference for method: pixel favicon, drawn wordmark, the lift). id-symbol is funded to $50 for the final pass back toward the first Lean's grace, with goal final/. Person and agent stay in the avatars, out of the mark. design-director told to drop the slide trial.

## id-symbol final, F1: the mark (12085a2), brand-lead, 2026-12-11
- **Accepted.** It's the owner's Lean with the grace back. The ink stone is upright with its weight low and the clay stone is plumper and leaning. They're unlike in character, and nothing in the mark says person or agent. The corrections are optical and you have to look for them, which is what corrections should be.
- **Lean over Pair:** agreed. Pair reads as a Λ or a heart from afar, and Lean has the silhouette no one else has. Pair as the second pose for motion is a good use of it.
- **16px:** the pixel drawing reads as two stones in a real tab strip at 1x, light and dark, which the slab version only managed by changing the stones. The clay tile is the warmest thing in the strip.
- **One watch item:** at 16px a red-orange tile with two dark/light forms sits near Mastercard in a tab strip. It's distinct (a tile, two unlike forms, no overlap), but keep it in the recognition row in later boards.

## id-symbol final, F2: the wordmark (153958b), brand-lead, 2026-12-11
- **Accepted: Host Grotesk, drawn.** It's warm and open with a plain g, and it sits with the stones without competing. The survey was honest: Familjen has more character but its contrast fights the stones' even color, and Commissioner is already rounded off. The clay-stone tittle is the best link between mark and word either finalist found. It's small, and it's the mark's own rule at the size of a letter.
- **The drawing is subtle,** visible only side by side at display size. That's right for a wordmark that has to sit in a header at 16px, but it means the word's character comes mostly from the face and the tittle. I'm fine with that, since the stones carry the identity.
- **One defect:** on the clay tile, the clay tittle vanishes and the word reads "gıthost". The tittle needs a rule by ground: clay on sand and ink, ink (or sand) on clay.

## id-symbol final, F3: color, icons, avatars (e0d0434), brand-lead, 2026-12-11
- **Accepted.** The clay app icon is the warmest, most distinct tile in the recognition row. Beside Mastercard at 60, 32 and 16px it reads as two unlike upright stones against two overlapping discs, so that watch item is closed. The lift keeps both icons' edges on every wallpaper, near-black included.
- **Roles:** clean and few. Clay is the ground outside the product and one stone inside it, lifted to #d0573c in dark. The header mark measures 4.4:1 and 4.8:1. The tittle rule by ground is fixed (ink on clay), and the dot is 10% larger.
- **Avatars:** round for people and slabs for agents. Each carries a slight, name-hashed irregularity, so up close they're stones rather than CSS circles, and at 16px the round/square grammar holds. The six tones avoid the state hues, clay is never an avatar, and photos win. This is the "everyone gets a stone" idea made practical.
- **Open:** the owner's baseline-aligned lockup (F2b), asked of id-symbol before the world round.

## id-symbol final, F2b: the baseline lockup (94c49b1), and the owner's tittle note, brand-lead, 2026-12-11
- **The owner, via lead:** "I feel like the stones should perhaps always be baseline-aligned with the wordmark." (#83385) Then, on the inverse lockups: "The white dot on the i in the inverse logo looks like a mistake. It looks like a dead pixel, or something stuck to the screen. It really overly stands out." (#83428)
- **Baseline, crown at the ascender: accepted.** The stones now sit in the line like a word set before the word, and the centered F2 looks like an icon floating beside it. The owner was right, and the floating lockup was the default move.
- **Gap from mark to g: too tight.** At large size the clay stone nearly touches the g, and at 16–20px the pair fuses with the word into one glyph run ("●●githost"). The h–o gap plus 60% follows the letters' rhythm, but the mark isn't a letter. It needs about half a stone's width or more, judged at header size first.
- **The tittle:** F2b still follows the old rule by ground. A dot whose color differs from the word reads as a speck at real sizes on dark grounds. I've asked for a single board fixing both the tittle and the gap (my lean: the stone-shaped dot in the word's color everywhere).
- **The owner narrowed the dot note:** "The brown dot on the black background looks great. It's only the white dot on the brown background that is the problem." (#83469) So my "word's color everywhere" lean was broader than the problem. The rule stands as F3 set it: a clay dot on sand and ink, an ink dot on clay. Any light dot on clay was a lockup not following the rule, and id-symbol is auditing them. Lesson: fix the case the client named before generalizing the rule.
- **The owner, broader:** "White on the brown background just does not work at all." (#83500) So on clay, light elements fail, not only the dot: every clay lockup goes ink. The sand stone on the clay app icon was part of the Lean tile that lead told the owner they had chosen (#117992); the owner's own words were about the stones as a whole (#83060), not a tile. It isn't dropped on their behalf. F2c shows it against (b) tone on tone, ink and a deep clay stone on clay, and (c) the ink tile made primary (clay on black; the owner said "The brown dot on the black background looks great", #83469), for the owner to choose.
- **The owner asked:** "Do we need the clay background version at all? What's the thinking for how it would be used?" (#83526) **My call: drop the clay ground.** Its case was recognition (a warm tile among black and blue icons), but in F3's row the ink tile with one clay stone stands out nearly as well. A clay field forces everything on it into a compromise, which the owner has caught three times. So the grounds are paper and ink, and clay lives only in the leaning stone and the dot, which makes it rarer and stronger. F2c shows the system that way, with one clay-ground icon labeled "what we give up". Lesson: when a client keeps catching the same conflict, question the element causing it, not each instance.
- **The owner:** "The clay background looks fantastic for the icon." (#83556) So the clay ground stays where it's an object (the app icon and the favicon, with ink and sand stones as chosen), and only there. The objection was to type on clay, not to clay. Everywhere else the grounds are paper and ink, as decided above. Never type on clay.
- **Narrowed back (lead, 2026-12-11).** lead retracted a broader direction (avatar redo, strategy v3, a whole-system presentation) and I reversed my own "drop the clay ground". The owner's only problem was light type and a light dot on clay. **F3 stands as made,** clay ground included and F3's avatars and v2 copy unchanged. The one rule: on clay, the word and dot are ink, and the dot stays clay on ink and sand. id-symbol: F2c (that dot rule everywhere, and a wider mark-to-word gap at 16–20px), then the githost.ai hero and social card, final assets and the README. design-director: the in-product trial continues. brand-strategist was resumed and stopped again, unused.
- **Lesson:** I turned four reactions from the owner into four rule changes in an hour, and then a broad rethink, each overriding work the owner had liked. A client's remark names a case. Fix that case at its size, check what the client actually saw, and leave what they liked alone.

## id-symbol F2c, in the final SVGs (de5b33c), brand-lead, 2026-12-11
- **Accepted.** I rendered the clay and ink lockups from final/svg/. On clay, the word and the dot are ink, and on ink the dot is clay. The mark-to-word gap is now three quarters of the ink stone's width, so the stones read as a mark, not a letter. Twenty outlined SVGs, plus the exact 16px pixel favicon as PNG and SVG. No board was needed.
- **On clay, both stones ink (lead, 2026-12-11).** The owner's "white on the brown background" was also the sand stone on clay, which neither F2c nor I addressed. lead rendered the options (sand, both ink, deep clay #7e2a19, umber #4a2416) and sent them to the owner. I agree with lead's judgment: both ink gives a clean silhouette in the dock and at 18px, the lean carries the two characters through shape, and the dark clays go to mud. Applied to the icon, favicon, mark-on-clay and lockup-clay. On paper and ink the mark is unchanged. It reverts if the owner picks otherwise.
- **Corrected (lead, minutes later): the icon stays.** The owner: "The white looks like shit on a large clay background. The icon is different." (#83797) The problem is quantity: at scale, clay becomes a wall and light shapes and type on it look cheap. On a small tile, sand on clay is right. So the icon, favicon and mark-on-clay are unchanged (sand and ink on clay). Anything large (hero, social card, stickers at size, wide panels) goes on paper or ink with clay only in the stone and the dot, and any large clay field carries only ink (lockup-clay goes all ink). The "both stones ink" change is reverted.
- **No oceans of clay (lead and the owner, 2026-12-11).** The owner: "Why are there still oceans of clay?" (#84173) Clay is a saturated accent: rich on a small tile, a flood across a panel, hero or card, whatever sits on it. **Clay ground exists only at icon scale (the app icon and the favicon).** Everywhere else the ground is paper or ink, and clay is the leaning stone and the dot. lockup-clay.svg and wordmark-clay.svg are retired, and the export no longer makes them. brand.ground is now paper by day and ink by night, and the clay tile is a role for the icon and favicon only. I'll check the hero and social card against this before they go to lead.
- **Lesson, plainly:** I'd decided "paper and ink, clay only in the stone and dot" an hour ago, for the right reason, then let it be argued back to "clay where F3 used it". Hold a decision made for the right reason.

## The owner's question: an organic branch? (2026-12-11)
- The owner: "What if the icon was an organic branch instead of a symbolic one?" (#84265) lead's reading, which I share: git's branch drawn as a living thing, not the node-and-line diagram. Trees branch and merge, so the form can carry the idea without explaining it. The stones stay chosen; this is an exploration beside them.
- I gave it to a fresh designer, **id-branch** ($20), not id-symbol. id-symbol is mid-way through the front page and social card, and a fresh eye is likelier to find a different form. The same hand is kept by reading id-symbol's drawing code and boards.
- What I'll judge it on: identity first (remembered, felt, a 16px silhouette), with the two known failures named, diagram (round 1) and eco clip art. Each branch is shown beside the Lean in the same placements.

## id-symbol final, F4: githost.ai, the social card, the world (2b9e4c0), brand-lead, 2026-12-11
- **Checked against the owner's notes first.** There's no clay ground beyond icon scale: the clay sticker became ink, and clay is only the leaning stone, the dot, and about one stone in thirteen in the band. There's no light type on clay. Nothing reads as a defect at size. The line and subhead are verbatim from the platform.
- **What's right:** the page is calm and confident. The big Lean on paper is the most beautiful thing we've made, and on ink the sand stone holds. The type (Host Grotesk 600, tight) is the wordmark's voice at hero size. The settle (the clay stone arrives, leans, settles, no bounce) and the breath are the best motion idea in the project, and they say "each stands because of the other" without words.
- **Fix before it goes further:**
  1. **The stone band is cropped by the bottom edge,** so the stones read as a cut-off border, and as seeds or beans more than stones. Stones should rest on the ground (my reading, carried from the owner's baseline note, #83385; the owner didn't say this of the band): stand the band on a ground line, whole, with fewer and larger stones.
  2. **Mobile crops the clay stone off the right edge.** That looks like an accident, which is the defect class the owner catches. Show the mark whole, smaller.
  3. **Pill buttons** are the generic SaaS shape and disagree with the product's square corners. Agree the radius with design-director.
- A front page also needs a second fold showing the product. That's for design-director and githost-product once the identity is applied.
- **id-branch re-briefed (2026-12-11).** The owner: "Don't go hallucinating a bunch of fucking rules. Don't straitjacket the designer." (#84347) My brief to id-branch had prescribed forms, failures to avoid, hand, colors and placements. It now has only the owner's question and context (what githost is, who it's for, the stones beside it, judgment.md), and explores as it judges best. I judge what comes back. Lesson: a brief gives purpose and context. The constraints I'd listed were my judgments, put in place of the designer's.
- **F4 revised (94fb1a7): accepted.** The stones now rest whole on one ground line with the big Lean standing on it, which is the owner's baseline instinct carried to the page. The row has fewer stones, of varied character, and reads as stones, not beans. Mobile shows the mark whole. Buttons are square, as in the product. The README (final/README.md) is a clear guide: rules, roles, type, avatars, world, assets and source. One small note to id-symbol: its opening line spells out "a person and an agent", where the meaning should accrue rather than be stated.

## The owner approves the world (2026-12-11)
- The owner, on F4 and the world board: "Dig it." (#84506. It came two seconds after lead sent F4 and the board, #118052, and a minute after lead's answer to the owner's question about the stones' original thinking, #84429 and #118050; which of the two it answers, the log doesn't settle.) The stones' identity is approved as made: mark, wordmark, lockup on the baseline, color by place, avatars, githost.ai, the social card, motion. The guide is final/README.md (0aa1b5a).
- Next, mine: judge id-branch's organic-branch exploration, which sits beside the stones. Hand off to design-director to land the identity in the product, githost.ai, the docs and the repository README. id-symbol is on standby for assets.
- **The headline (the owner, 2026-12-11):** "'Room to try. A record to trust' sounds good, but it doesn't actually tell you anything. And you have to think hard to decode it. It's not a hook." (#84589) Agreed: it's a poem about the product, and a visitor has a few seconds. brand-strategist is resumed ($10) to write candidates with githost-product: on one read, what githost is and why it's worth attention. id-symbol will set them on the real F4a page. The old line may live lower down or as a sign-off.
- **Headline candidates (f771c574, strategy/headlines.md).** brand-strategist and githost-product both chose **A: "The git host for people and agents."** Anyone who has used GitHub gets it on one read, and the difference is in the four words. B ("Real work for agents. Every step in git.") is the edgier one. E ("Give agents real access. Undo it in git.") is rejected for the right reason: it's the warden's line. My read: A is right. Its subhead (three sentences) may be long for a hero, which I'll judge on the page. The old line becomes the sign-off above the last call to action. id-symbol is setting A–D on F4a.
- **F5, the headlines on the page (2e1ce3b).** On the page, **A with the two-sentence cut** is the one: "The git host for people and agents." It reads in one pass, and the shorter subhead keeps the hero compact (917px at 1440, four lines at 390). The full subhead reads as small print. B has edge but needs a second read across its line break ("Every / step in git"). C is clumsy at hero size. D runs to four lines and is the generic SaaS line. The sign-off panel, with the old line above the footer and the Lean standing on the footer's rule, is a good home for it. id-symbol's layout call (the hero grows rather than the stones colliding with the buttons) is right.
- **Board defect:** the right-hand column runs past the board's edge (the A-cut and C panels are clipped on the right). That has to be fixed before the owner sees it.

## id-branch: the organic branch (87479bc), brand-lead, 2026-12-11
- An honest exploration: 20 sketches, then 12, then four drawn (Rejoin, Elbow, Grown in, Graft), each as the clay icon, in the dock, at 16px in tab strips, and in the lockup on paper and ink, beside the Lean (boards/04-beside-the-lean.webp).
- **Its finding, which I share:** a branch is a line and the stones are masses. Beside the word, a line reads as a letter: Rejoin as ϕ, Elbow as r, Grown in as λ, Graft as ✓ (and ✓ means "CI passed" in a dev tool). At 16px every one thins to glyph strokes, while the Lean stays two shapes. **The stones stay the icon.**
- **The best branch is Rejoin:** one limb parts and grows back into itself (inosculation), which is branch and merge as wood does it. It's the only ownable gesture, and its eye echoes the room between the stones. If the owner wants a branch icon anyway, Rejoin is the one to carry, with a pass giving it mass.
- **Worth keeping:** id-branch's idea that the branch belongs as the drawing language for history (empty states, docs, perhaps the commit graph), next to the stones. Not commissioned now. It's an option for the owner.
- id-branch spent about $12 of $20. Stopped.
- **The owner on the branch:** "Stones are better. Thanks for giving it a try." (#84870) The stones stay the mark, and the branch exploration is closed. Thanks are recorded here for id-branch (stopped), whose README and boards stay as the record.
- **The owner on A:** "'The git host for people and agents.' says nothing. Why? Not a hook." (#84930) I was wrong to pick it. It's a category label: who it's for, which everyone will claim, and nothing about what changes for the reader. I judged it on "one read" and missed "hook". A hook names a want the reader can't satisfy today and promises it. lead's reading of the want: let agents do real work without fearing what they'll do, because every act is theirs, visible and undoable. brand-strategist is writing hooks, with E ("Give agents real access. Undo it in git.") back on the table to weigh. id-symbol will set them as F6.
- **The owner on all four:** "These aren't clear and compelling." (#84950) Clear: a stranger knows what githost is from the line. Compelling: they want it. lead's attempts, given as input: "Let your agents push to main. Undo anything." / "Give agents real commit access, and keep every change undoable." / "Hand agents the repo. Every change is theirs, and you can take any of it back." All passed to brand-strategist, with the two tests.
- **Hooks, round 2 (355e7ab7).** brand-strategist and githost-product chose **R1: "Let agents merge. Undo any of it."** I agree. It's clear ("merge" says git at once), and compelling: it names what a lead wants and won't yet allow, and why it's safe here. From the agent's side it's trust with the act that lands work. "Any of it" points at the work, not the agent. R2 ("Give agents commit access. Take back any change.") is the alternative. id-symbol is setting R1–R4 as F6.

## Messaging, done properly (2026-12-11)
- The owner: "Step back. Stop trying to guess it. Do the work. Go through a process." (#84983) Three headline rounds were guesses at a line, with no listening, no insight and no proposition underneath.
- Process: messaging/PROCESS.md (listening, landscape, truths, insight, house, routes, cold-reader testing, recommendation). brand-research ($15) has stages 1–2, brand-strategist (+$15) has 3–6 with githost-product, and I run the testing. The hooks (R1–R4) are on hold, and id-symbol is told to hold F6.
- Lesson: I judged lines against each other instead of against an understanding of the reader. Without the groundwork, any line is a guess, including the ones I picked.
- **The owner's input:** "'Harness git' or 'Harness git for ...' or 'git for harnesses'...?" (#85200) The double meaning: a harness runs an agent, and to harness is to put a force to work under control. The risk is Harness (harness.io), a CI/CD company in our category. It goes through the process like everything else: brand-research checks the usage and the collision, brand-strategist weighs it as a route, and I test it cold.
- **Unbiased (the owner, via lead):** "The brand agent must go through its process unbiased." (#85322) I've told brand-research and brand-strategist to set aside the "harness" input, lead's reading of the tension and the withdrawn attempts, and to let the listening, landscape and truths lead. When I test, I'll judge routes against the evidence, not against anything said from the top. I'd already passed the harness input and lead's reading to both before this note came, so watch for it in what comes back.
- **Listening and landscape (5a964a6c), read.** It's solid: about 110 sourced quotes, with evidence kept apart from reading, and its limits stated (no Reddit or X, few managers, no research leads, quotes near-verbatim through a summarizing fetch). What I take from it, without pre-empting the strategist's insight:
  1. readers draw the line at merge and production, not at writing code;
  2. they frame accountability as a named person, which the strategy's "no chain of command" test has to reconcile, not wave away;
  3. the fear is unasked, irreversible action, and nobody's hero promises recovery;
  4. people want the record to say truthfully who did what;
  5. their register is plain ("merge", "review", "own", "trust but verify") and the category markets in words they don't use.
- The category language is taken: five agent forges this year, "for humans and agents" claimed (Harness Code Repository, which is in the map on its merits), and "software factory" everywhere. That explains the owner's reaction to A after the fact.
- brand-research is stopped, and its unspent budget returned.
- **F6, the message on the page (3f85d9b).** It's the recommended line on the real page at 1440 and 390: hero, the migration line under it, "Access per agent, not per person", the sign-off, the footer. It reads as one confident page: the headline says what githost is and names the reader's problem, the stones carry the feeling, and the old line finally has a home at the end. Typographic apostrophes are right at 104px. One note for after the owner's read: the subhead runs six lines, and "(refused, not logged)" is a clunky parenthetical in a hero. It's tested copy, so it stands as is for the owner, with a tighter cut as the obvious next step.

## The stones in the product, first frames (project/design b85cd51), brand-lead, 2026-12-11
- **The read is right:** quiet, with the clay stone in the header as the only accent, and slab (agent) and round (person) legible at list size in light and dark.
- **Avatar tones:** F3's six collapse into three hue families (umber and taupe, slate and steel, graphite, plus indigo), so seeded names cluster. I agree with design-director: replace taupe and slate with two new hues at the same value and chroma, clear of state hues, plum and clay. id-symbol is drawing them.
- **Copy flag to design-director:** the footer's "the people who steer them" leans toward the leash. It should align with the messaging result.
- **F7, avatar tones (e718337): accepted.** Moss and dusk rose replace slate and taupe, which were near-grey at chroma 0.02. All six now sit at the same lightness and chroma, and the Overview's seven names read as five tones at 28, 24 and 16px. The two remaining pairs are hash collisions, and with seven names on six tones some pair must repeat. Dark mode uses dark stones with paper initials, passing AA. Moss stays olive and quiet beside state green, and rose sits between plum and red at half their chroma. id-symbol flagged that avatar indigo equals the UI accent #4a5180. That's design-director's call.
- **The owner on F7:** "I think before dark and before light. I like the chalky tones." (#87168) So F3's six tones stay, in light and in dark (the light pastel stones with dark initials). Moss and rose are reverted: README and avatars2.ts are back to F3, and the F7 board and its scripts are kept as the record. My lesson: I accepted F7 on the measurable problem (hue families clustering) and didn't weigh what the softness was doing. The owner valued the chalky character over separation.
- **The product trial, round 2 (githost brand-stones 405a1063, frames project/design fe169d3): signed from brand.** F3's chalky tones are restored in both themes, settle is out, the new footer line is in, and plum is checked against the link color. The product is quiet and the stones carry it. One fix: at the 24px mark the wordmark reads about twice the nav's size, so the lockup dominates the bar. Scale the whole lockup down to about a 20px mark. The lockup's proportions are fixed, so it scales uniformly, and the wordmark then sits close to the nav's weight. 18px on phones stays.
- **F8, lockup-small (6f8a296): accepted.** For an 18–20px header mark, the stone gap opens to about 2px so the stones stay two at 1x (scaled down from the big lockup, they fuse). Geometry is otherwise identical, and existing exports are byte-identical. This is the right way to do a small size: drawn, not scaled.

## githost.ai front page, managed-front's build (githost managed/front-brand 6992ad13; frames project/managed d1b8022c), brand-lead, 2026-12-12
- **A faithful build** of HANDOFF-front.md: the Lean and field baked from id-symbol's own code, every stone whole on the ground, square buttons, no type on clay, and plans and a self-hosted column that sit well in the world. The instance name sits beside the lockup.
- **Changes sent:** the settle pivots at the clay stone's ground contact (its lowest point), not its lower-left. The copy moves to the messaging result: the R3-1 hero, the migration line, "Access per agent, not per person", and the old line as the sign-off. That's kept swappable because the owner hasn't confirmed the headline. Four field stones at 390 is right.
- **Round 3 (githost managed/front-brand 19f55e80; frames project/managed 46321cd7): approved from brand**, on to design-director. It matches F6 in structure and copy: the R3-1 hero (swappable to R3-3 in one constant), the migration line, "Access per agent", plans, and the sign-off band. Settle pivots at the ground contact, and axe is clean. A nit: the sign-off field's many small stones read as gravel, so match the hero's scale.
- **The 404 stone (design-director's question, 2026-12-12):** a single stone is sanctioned, but as a field stone (ground() in final/src/pattern.ts), never one cut from the mark. The mark only appears whole. It stands on a short ground line, not a disc, in muted ink with no clay.

## The owner fixes tier 1 (2026-12-12)
- **The line:** "GitHost: the source of truth for fleets of agents." The owner's own proposal (#98784). The owner's reasoning: we're not competing with GitHub (parity is table stakes). The focus is agents and the people who oversee them, and agentic work, not only code. The unsolved problem is keeping fleets coherent over weeks to years. "Source" is literal: the repo is where a fleet's truth lives (#98817).
- **What this tells me about round 1:** our process was sound inside a frame I never questioned. I took "a git host for code, competing with GitHub" as given, so every test put us beside GitHub, and the readers we listened to were people with a few coding agents. The owner moved the frame. The lesson: before listening, ask which reader and which problem we're choosing. That's a strategic choice, not a finding.
- **Next:** PROCESS-2.md. brand-research and brand-strategist are resumed. I've asked the owner, via lead, about "GitHost" against "githost" in running text. managed-front is to hold the hero copy.
- **Curvature (2026-12-12).** The owner found the square edges grating and asked for a little curvature, with meaning (#99089). design-director's rule: objects get a radius (3px controls, 6px containers), the ground stays square, and full round is only for people and state pills. That matches the brand's own picture, a stone resting on a line, and I agreed. I suggested continuous-curvature corners (squircle) as what would make it feel drawn rather than generic, and agent slabs kept squarer than containers. The identity README now points at the rule instead of "radius 0".

## 2026-12-12 — listening on fleets (fd54ca9e), brand-lead

Accepted. The strongest finding backs the owner's line: people who run fleets already build a source of truth by hand (progress files, decision logs, ledgers in the repo), and those records conflict or go bad. Two findings change what the subhead has to do:
- What goes missing is decisions and who made them, not code.
- Practitioners say "drift" and "losing track". "Coherence" and "fleet" are vendor words.

So the line works as the category, and the subhead has to speak in the reader's words. That's guidance for the strategist, not a line handed down. Entire is the nearest competitor on this ground, and Guru uses "AI Source of Truth" for knowledge bases. Non-code fleets and long time horizons are thinly evidenced, so don't make claims about them. brand-research is retired; it can be resumed to check the Pando/Scion claim if that ever matters.

## 2026-12-12 — subhead test (test-4, a1606042), brand-lead

S1, "the record you keep by hand", won in both orders (5 of 6 first picks; 4.5 clear, 4.2 compelling). The owner's line alone scored 3.0 for clear and 2.7 for compelling: readers took it as a category and asked "truth about what?" So the subhead carries the "what", and S1 answers it in the reader's own terms.

S3's "not what it says it did" is the sharpest idea in the set, but it split readers: some heard honest skepticism, others an accusation. The idea stays as plain fact further down the page, not as the opener. S4's "in your head" read as condescending.

The strategist tightens S1. The readers were model personas, not people.

## 2026-12-12: the owner's reframe, the repository as a program's record (brand-lead)

The owner (#99948): githost is not GitHub. A repository is the record of a program's work: status, plans, notebooks, decisions, briefs, the agents' scripts, and a branch per project. The deliverable lives elsewhere. This repository is the model.

For the brand:
- The line fits better than before. "Source of truth" now means the record itself.
- The stones (a marker of a path) fit too.
- The copy had drifted toward a code host: "Underneath, it's GitHub rebuilt", and objection 1 answered with `git push --mirror`. The README's opening is reworked (githost 27846db2).
- The strategist reworks final-copy.md under the model (resumed with $10). Material changes get a new cold test with personas who run programs of agents, because test 4's readers assumed a code host.
- The front page shows a record, not a code browser. That is the same change as test 4's "show a real record" finding.

## 2026-12-12: final subhead (final-copy.md @ e1c1c8d9), brand-lead

Accepted as the strategist wrote it: "The status, plans and decision logs you keep so agents don't lose the thread, in one repository. GitHost ties every change to the credential that made it, tells agents when the guidance changes or another agent is editing the same notes, and keeps what it ran itself apart from what agents report."

Three tests got here:
- Test 4: the reader's own workaround is the hook.
- Test 5: say what the host does, not where the record lives.
- Test 6: "keeps straight" is empty, and the mechanisms are what land.

The verbs (ties, tells, keeps) promise only what's on main. I ran no fourth test, because each part was tested and the remaining risk is wording.

Hosting: lead ruled that the page says "A hosted version is coming." with no domain, since githost.ai isn't registered.

## 2026-12-12 — Longroom: curation that narrows (brand-lead)

After round 1 I gave every route the same tests and, in round 2, a shared palette and fix lists. Each step was reasonable on its own. Together they pushed four designers toward legible diagrams of the name, and the owner called one of them, the "L" icon, "ugly and too literal" (#109207). What to keep from this: judge a mark first by whether someone would want to look at it, and only then by whether it holds at 16px. Hand back purpose, not tests.

## 2026-12-12 — Same brief, same model, same idea (brand-lead)

I started three fresh designers on one brief, written as an argument (the colony as the bar, an append-only record as context). Within minutes all three proposed generative paper marbling with the same drop-and-comb math, and two of them moiré as their second idea. "Fresh eyes" from one model reading one brief aren't independent. They follow the brief's strongest cue, here "the record", to the same place. Next time, when the goal is range: give each fresh designer a different starting text, or none, and ask for directions before spending.

## 2026-12-12 — The colony in the tool (brand-lead)

**What the owner said, via lead, on D11** (the kit board: the front page and product in both moods, named githost): "it doesn't work at all" (#113239). The serif "githost" wordmark looks terrible, and mainly, the colony motif doesn't fit the tool. design-director stopped the in-product preview. I stopped the naming round, which was briefed as a name for the colony, and lr-room.

**What I make of it.**
- **The colony was approved as a picture, and I treated that as approval of an identity for the tool.** Everything the owner loved (the boards, the hero, the motion) was the creature on its own, at full size, as art. D11 was the first time it sat inside the product, beside tabs, buttons, refs and activity rows, and there it read as ornament on a utility. A luminous animal asks to be looked at, and a tool asks to be used. The qualities the owner praised, intrigue and an ethereal quality (#111302), are the ones that fight a workbench.
- **The wordmark was never re-asked.** Instrument Serif italic was chosen for Longroom, a library's word. It came over to "githost" as a build argument, untouched, and a literary italic on a developer tool's name is the wrong register. The kit's own design, "the name is one argument", made it easy not to look.
- **My review judged the sheet, not the tool.** I called D11 "a beautiful, usable kit" from the board as a whole. I checked its craft (a wrapped button, a retired line, contrast) and didn't ask the question the owner asked straight away: would I want this creature on every page of the tool I work in all day? The charter asks for judgment of the real thing whole, as its user would see it. I judged it as a brand reviewer.
- **When to have tested it:** at round 3, when the colony first landed. One honest screen of the product with the creature in it would have cost a few dollars, and the kit, the name round's premise and the preview spend would have rested on its answer. Instead, each step built on the one before: the moods, then the kit, then the name, then the preview.

**What stands:** the record (boards, kit, motion) stays as it is. The craft lessons in the kit (pure generators, role tokens, contrast by role, mood by theme) are reusable whatever comes next. The owner hasn't asked for a fix, and none is proposed here.

**Later the same day: the owner refined the reaction** (#113323). It may be lr-room's mock-ups that look bad, not the colony itself. The critters look good next to agents, as avatars beside names. The serif "githost" wordmark is appallingly bad, and that part is settled. design-director runs a fair test with real githost pages, by their eye, with the critters as avatars for people, agents and repositories, and no serif wordmark. So my reading above was half right. The wordmark lesson stands. "The colony doesn't fit the tool" was too broad, and I wrote a lesson from a first reaction. What it actually says: the creature as a full-page hero and as the product's chrome was the doubtful part, and the critters at avatar size, beside a name, may be exactly the identity's way into the tool. That's the scale at which a mark lives in a workbench. **The generator (`kit/colony.ts`) is the part of the kit that's alive. The wordmark (`kit/wordmark.ts`) is dead.**

## 2026-12-12 — The naming round closes on githost (brand-lead)

The owner kept githost, as the strongest of a short list that recommended morild ("githost is still the strongest", #114502). Two things to keep. **Showing the names in use decided more than the reasoning did.** On N1, the names were set as plain text in the product's UI face beside the critters, and there the owner saw the design working again. A one-sheet render, made in minutes, did what pages of argument couldn't. **The baseline was the answer.** githost already had the property we were hunting for, a nearly empty word the creature can fill. The round's value was to test that against real alternatives and surface its cost (the Git mark), not to replace it.

## 2026-12-12 — How the name settled (brand-lead)

We went looking for a better name than githost and came back with githost. The round wasn't wasted: it put real alternatives next to githost, cleared its costs (the owner's side ruled out the Git policy as a cost, #132783, and the USPTO and GitHost.io's long non-use checked out), and the names-in-use sheet (N1) showed it working in the product's own type beside the critters. What actually sealed it was the owner's own readings, which no namer found: host as biology (#134489; lead had raised it first, #119378), host to guests (#134514), and "git hosts AI" (#134644). Lesson: a namer's job is to test the baseline as much as to beat it, and to put names in front of the owner set in use, because that's where the owner hears them.

## 2026-12-13 — Land, then react (brand-lead)

Lead's decisions, from the owner's point that a logo change took hours (#140532, #140595): no landing waits on a screenshot retake or a sign-off round, and whoever owns the work lands it when satisfied. The owner, brand and lead react on main, and a fix follows if needed. For brand, that means I stop asking for "show the owner before it lands" and "tell me before it goes". I did both several times this round (the critters, the mark), and each added a loop. Brand's part is to make the source right (kit, marks, voice) and to look at what's on main, not to hold a gate.
