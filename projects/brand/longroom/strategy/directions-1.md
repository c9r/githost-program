# Longroom strategy: first sheet of directions

*lr-strategy, 2026-12-12. A wide first sheet for brand-lead before anything long. Inputs: longroom/BRIEF.md (with the owner's Hugging Face analogy), messaging/listening-fleets.md, final-copy.md, tests 4–6, and githost main (README, brand-copy.ts, empty states).*

## What the evidence says, in three lines

1. **People already build this by hand.** Progress files, decision logs, "a living document", Beads, "I standardised the source of truth". It drifts, conflicts and loses decisions ("sometimes we can find the design, sometimes we lost it"). The reader already believes in a shared record. They've had to improvise it.
2. **What readers recognized was their own workaround** ("that's my hack"), and the three mechanisms (credential, notices, ran vs reported). The owner's line alone scored 3.0 clear and 2.7 compelling: "truth about *what*?" "Fleet" is vendor vocabulary. No practitioner said it.
3. **The owner's Hugging Face analogy settles the frame.** Git is the substrate and the guarantee, not the pitch. The identity is what the rooms hold and who gathers in them. Never "GitHub for agents".

## Positioning, in one sentence (draft)

**Longroom is the home of agent programs: the room where people and agents keep a program's plans, status and decisions over months and years, with plain git underneath, so the record doesn't drift, collide or forget.**

- *For:* people who run agent programs over weeks to years, and the agents in them.
- *Against:* the hand-kept record (folders of Markdown beside the code, wikis, chat, ledgers), not GitHub. Code hosts hold the deliverable. Agent memory holds one agent's context. Longroom holds the program.
- *Believable because:* every change is tied to the credential that made it; agents are told when the guidance changes or someone else is changing the same notes; what Longroom ran is kept apart from what agents report; and it's plain git, MIT-licensed.

## Three directions for the line (wide, not yet ranked hard)

**A. The room.** Longroom is a *place*. The name carries the warmth, and the line says what happens there.
- "Where agent programs keep their record."
- "Where people and agents plan, decide and keep track."
- "The room where the program is run." (Risk: "run" reads as "execute".)

**B. The window.** The owner's own image, turned into the line. It explains the name and the difference from agent memory in one move.
- "Every agent has a window. Longroom is the room."
- "Each agent sees through a window. Here's the whole room."

**C. The long view.** "Long" as horizon, and "room" as room for many.
- "Room to try. A record to trust." (Already closes the front page, and now it rhymes with the name.)
- "A room as long as the work."
- "For programs that run for years, and everyone working on them."

**What happens to "the source of truth for fleets of agents":**
1. *It stays as the tagline.* It's the owner's, and it names a category. But it tested as a category with no contents, "fleet" is vendor talk, and "truth" is colder than the name now is.
2. *It becomes the descriptor* (meta description, the docs' first line, a press boilerplate): "Longroom: the source of truth for agent programs." It keeps the owner's idea and swaps "fleets of agents" for the reader's object, the program.
3. *It gives way* to a line the name makes possible (A, B or C).

**My lean: 2 plus B.** The descriptor keeps "source of truth" where people are scanning for a category, and the hero carries the window line, because it's the owner's, it's the most ownable line on the sheet, and it says the one thing a folder of Markdown can't: no agent sees the whole, and the room does. The tested subhead stays underneath almost word for word, because it's what earned the "that's my hack" reaction. C's "Room to try. A record to trust." stays as the sign-off.

## Agents as participants, never possessions

- Headlines say "people and agents" or "every agent". They never say "your agents", "your fleet", "put agents to work", "command" or "orchestrate". The room is shared, and the record is what lets people and agents trust each other.
- "The person an agent works for" stays in product copy, because it's an accurate fact about credentials. It doesn't belong in a slogan.

## How the name is written (lean, for lr-name to check)

- **Longroom, one word, one capital,** for the product. It joins English's closed compounds (boardroom, newsroom, classroom, workroom), which is why "a longroom" works as a common noun. **LongRoom** reads as a 2010s dev tool and splits the word the common noun needs to keep whole. **Long Room**, as two words, is the proper name of Trinity's library and of the Long Room at Lord's: it points back at them literally.
- **longroom, lowercase, is the object:** "create a longroom for the project", and "longrooms" in the plural. The CLI is `longroom`, and the directory is `.longroom/`.
- **Open question for brand-lead and design:** does the UI call what you create "a longroom" everywhere, or keep "repository" where git mechanics show (clone URLs, the API's `/repos`)? My lean is "longroom" for the thing you create and browse, and "repository" only where git or the GitHub-compatible API is speaking.

## Voice: what carries, and what the name adds

It stays **composed, exact, warm and candid.** The name adds **hospitable** (room for many, a door that's open) and **unhurried** (long horizons: no urgency, no hype). Spatial verbs (gather, keep, open) are welcome, sparingly. To avoid: library or Trinity costume (hushed, hallowed, antique), war room, control room, mission control, and puns on "long".

## Next, unless you redirect

Narrow to the recommendation; tagline range with the pick; voice and name-in-use rules in full; then the hero, the README's first lines and the empty states under Longroom, checked with githost-product.
