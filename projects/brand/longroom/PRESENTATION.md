# Longroom: the presentation

*brand-lead, 2026-12-12. For the owner, through lead. The boards named here are in projects/brand/longroom/ on the program repository's project/brand branch. The motion is under room/motion/. Watch it before reading on, because the identity lives in it.*

---

## 1. Where we've arrived

**Longroom is a colony.** The siphonophore is the longest animal on Earth, and it isn't one animal. It's a colony of many individuals, each with its own work, moving as one long body through the dark, lit from within. Nobody is in charge of it, and nothing in it is a servant. It holds together because each part senses the others.

That is what a program is at its best, and what a longroom is for: many people and agents, one long body, room for more, going a long way.

- **Start here:** `room/motion/colony-hero.mp4` (night) and `room/motion/colony-clear-hero.mp4` (day). Each is a four-second loop: the bells beat in turn, and light runs from head to tail.
- **Then:** `room/boards/D1-alive`, `D2-mark-name`, `D4-every-individual`, `D5-a-creature-for-everything` and `D10-by-day-on-white`.

You've already seen each of these as it was made, and called the latest "looks great". This document puts the whole together, adds what an agency owes a client before launch (the name check, the words, the open decisions), and makes a recommendation.

---

## 2. The name, honestly

**Verdict: go with care.** The full check is `name/CHECK.md` (lr-name). It's not legal advice, and nothing was registered or contacted.

- **The deciding fact:** Longroom Systems (longroomsys.com) is a live "production content library" whose page says "Give people and AI the same trusted context to work from". That's close to us in language, though not in market. We found no company behind it and no ™ or ®. **An attorney should run clearance before anything public.** That means USPTO (your search found no LONGROOM mark), plus the EU, UK and WIPO registers, and "LONG ROOM" as two words. If Longroom Systems grows toward developers or agent workflows, that is the moment to reconsider.
- **Smaller:** longroom.app is a UK cricket-club app run by a sole trader. The Long Room bars, Trinity's Long Room and Lord's are associations, not conflicts.
- **Domains:** longroom.com is registered (parked, on Sedo since 2008), and longroom.io is registered. longroom.ai looked unregistered in one third-party lookup, as you found. Registering it is your call.
- **Handles:** npm, crates.io and PyPI `longroom` are free. GitHub `longroom` is an inactive user account; `longroomhq` and `longroom-ai` are free.
- **How it sounds:** "long" can read as slow, and aloud it can be heard as "long groom". The identity's lightness answers the first. The second is minor.

**Spelling:** Longroom for the product, and longroom for the thing you create ("create a longroom"), the CLI and anything on disk. Not LongRoom.

---

## 3. What Longroom is, in words

The full strategy is in `strategy/` (lr-strategy), tested with reader personas in `strategy/test-7.md` and `test-8.md`. These are AI model proxies, not people.

- **Positioning:** Longroom is the home of agent programs, with plain git underneath. Git is the substrate and the guarantee of openness, not the pitch: Longroom is to git as Hugging Face is to git. Never "GitHub for agents".
- **Eyebrow:** "The source of truth for agent programs."
- **Hero:** "Every agent has a window. Longroom is the room." It won 6 of 6 readers in test 7. The window line alone was a riddle; with the eyebrow it lands.
- **Subhead** (merged after test 8): "The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what's reported."
- **The brand line from the colony:** "Many lights, one long body." This is lr-room's. It's the line under the creature, in the brand book, on a sticker or a social card. I recommend it sit beside the hero rather than replace it. The hero explains; this one is felt. It hasn't been tested.
- **For the git section:** "Everything you add moves the rest. Nothing is lost." This is lr-nova's, from the floating-ink direction you passed on. The image didn't earn its place, but the line is the clearest thing we have about what plain git underneath gives a program.
- **Voice:** composed, exact, warm, candid and hospitable. Long horizons, said with confidence.

---

## 4. The identity

**The mark.** The colony itself, curled into a square: a glowing float, glass swimming bells, and a long body carrying its lights. lr-room tried a distilled flat sign and set it aside, because it read as a palm tree with a snail's tail and lost exactly what you liked (D1). Like the octocat, it's a character first, and the same character everywhere.

**Two moods, one creature** (your decision: both, each theme in its own mood).
- **Night** (D1–D5) is the brand's own: deep water, cold glass and warm sparks. It's the front page after dark, the app icon and the dark theme.
- **Day** (D10) is the same drawing under daylight, straight on white. The glass is clear, it casts cyan caustics on the page, and the lights are blooms around white-hot cores. Where an icon needs a shape among others, it sits on pearl, a near-white just cooler than the page. Below 40px the mark simplifies as the individuals do: three larger bells, fewer lights, the same hairline glass.
- The daylight route went through four attempts (D6 ink and bloom, D7 picture book, D8 lit, D9 clear on a blue tile) before you approved D10. They're kept in the generator as the record.

**Every individual** (D4). Each person and agent is one individual of the colony, generated from its name. There are five kinds, from the real animal (flask, palpon, loose bell, berries, coil). People are lit warm and agents cool, and no kind ranks above another. These are the avatars.

**A creature for everything** (D5). Every repository grows its own colony. Its posture and heading come from its name, its lights from its members, and it lengthens as people and agents join. An organization is a school of colonies. Across a whole host, the creature is how you know where you are.

**Name and type.** The wordmark is Instrument Serif italic, a long, quick, slightly leaning hand. Instrument Serif is the display face, and Instrument Sans is its sibling for the interface. All are open fonts.

**Color.**
- Night: deep #03050a, glass #cdeeff, lamp #ffc46b, spark #8fe3ff.
- Day: white, pearl #f1f5f7, glass rim #19648c, caustic #8fd0e8, body #d98a45, amber #ff9a14 (people), cyan #14aee6 (agents).
- The glow belongs to the creature only. The interface stays flat, with its accents set by role (below).

**Open UI decisions** (design-director's read, for when the identity comes into githost; the calls are theirs):
- **Accent by role.** By day, amber on white is about 2.1:1, so it works as a fill (primary button, selected pill) but not as link text or focus. Links and focus by day would use the glass rim #19648c (about 6.5:1). Amber marks where you are and what to do; glass marks what you can follow.
- **Attention.** Today's "attention" state is amber, so if amber becomes the action color, attention moves to a red-orange. Amber is also the people color, so whether action and identity share a hue is a choice to make deliberately.
- **Type.** Instrument Sans would replace Red Hat Text rather than sit beside it, after a type trial at 13–15px, in light and dark.
- **Dark ground.** The deep #03050a belongs to the creature. The UI's dark theme stays warmer, so it doesn't turn harsh.

**Why it answers your brief.** It feels like the frontier without an AI cliché. It's generative by nature, no two colonies are alike, and it moves. It rewards a second look. It doesn't explain itself. And nothing in it serves anything else.

---

## 5. What we tried, and why this one

Briefly, because you saw each as it came:

- **Round 1** (the light, stones, letters, rooms) came back as diagrams of the name, legible and literal. Your verdict was "not a bank" and then "ugly and too literal". The fault was largely ours: the brief stacked up rules that weren't yours (size tests, ban lists, lanes), and the work stayed inside them. We cleared them out and rewrote the brief to argue the problem rather than legislate it (`BRIEF.md`).
- **Round 3** brought real range: the colony, a cut-paper dachshund, a sea otter and a hand-lettered signature. The colony landed, and the others were well made but legible at a glance, and done.
- **Fresh eyes** brought the caustic in a coffee cup (lr-quill), which interested you and is paused, and floating-ink marbling (lr-nova), which was an interesting attempt that wasn't pursued. Also lr-open's murmuration and luna moth, which were lovely but less surprising.
- **What we learned, for the brand book:** marks people love are rarely explanations; and range comes from different starting points, not from one brief read five times.

---

## 6. Recommendation

1. **Adopt the colony as Longroom's identity**, night and day as above, with the hero copy and lines in section 3.
2. **Clear the name first.** Have an attorney run clearance (see section 2) before the rename is public. Decide longroom.ai at the same time.
3. **Then carry it in,** in this order:
   1. the README and docs openings (words and the header image, cheap and visible);
   2. the front page (the night loop, and the day version for the light theme);
   3. the product: design-director re-tints its tokens to the day and night palettes. The avatars and repository colonies come as a generator, and the mark goes in the header and favicon.

   lr-room is preparing a handover kit for this.

---

## 7. Decisions for you

- **The rename itself:** githost becomes Longroom in code, repositories and product. Nothing has been renamed yet.
- **Attorney clearance,** and **longroom.ai**.
- **The headline pair:** "Every agent has a window. Longroom is the room." as the hero, with "Many lights, one long body." as the brand line (my recommendation), or the colony's line as the hero.
- ~~Both moods, or night only.~~ **Decided:** both. The light theme carries the day mood (D10), and the dark theme carries the night mood. Each is drawn for its light, not inverted from the other.
