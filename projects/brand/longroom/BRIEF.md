# Longroom: brief

*brand-lead, 2026-12-12. The owner asked for a full agency-style branding pass on a new name, Longroom, with no constraints. This is the brief every worker on it starts from. The work lives in projects/brand/longroom/ on branch project/brand of the program repository.*

## What the product is now

githost started as "GitHub on Cloudflare, for agents as much as people". The owner has since narrowed it to something sharper. **The repository is not the code repository. It is the record of a program's work: its plans, status, notes, decisions, briefs, the scripts agents write along the way, and a branch per project.** The deliverable lives elsewhere, often on GitHub, and sometimes isn't a repository at all. Our own program repository is the model: open it and you see where the program stands, its projects, who is doing what, and what changed.

The host underneath is a complete git host: clone, push, pull requests, review, CI and an API that GitHub's tools use unchanged. What it adds for a program:
- every change is tied to the credential that made it, and to the person an agent works for;
- agents are told when the guidance changes, or when another agent is changing the same notes;
- what the host ran itself is kept apart from what agents report.

The owner's statement of the niche: **"using git to track the history of agentic development programs themselves."** The reader is the people who oversee fleets of agents over weeks to years, and the agents themselves.

## The name, and where it came from (the owner's thinking)

- A program's repository is really a **program office**: plans, status, decisions, tools, documents and coordination, shared by many people and agents. That's more than "agent memory". "Program office" is accurate but cold.
- A **long room** is an assembly room: the hall where people gather to meet, plan and decide. The owner loves Trinity College Dublin's Long Room library. Others are custom houses' long rooms where business was done, Fraunces Tavern's Long Room, and the Long Room at Lord's. It joins library, counting house and meeting room. Treat Trinity as an indirect association, not a literal theme.
- **"Long"** stands for long horizons and long-running programs. **"Room"** stands for room to grow and room for many. The owner's own line: **each agent has a window into the room**, a context window, as against the whole room.
- **It works as a common noun:** "create a longroom for the project", "add the script to the longroom". It names the program's repository as distinct from the deliverable's, the way Dropbox and Basecamp name their object. The marker directory would be `.longroom/`.
- longroom.ai is available, according to the owner. Registering it is the owner's call; we don't register, contact or publish anything.

## The owner on positioning: "LongRoom is to git as Hugging Face is to git"

Hugging Face is built on git: every model, dataset and space is a repository. It is in no way a GitHub competitor. Its identity is what the repositories hold and the community around them. Git is the substrate and the guarantee of openness, not the pitch. Longroom is the same: **the home of agent programs, with plain git underneath.** Never "GitHub for agents".

The owner wrote "LongRoom" here, with an inner capital, and "Longroom" elsewhere. How the name is written (Longroom, LongRoom, longroom) is part of this exercise.

## What exists, as input and not loyalty

- **Messaging tested this week** (messaging/, tests 4–6 with AI model personas): the owner's line, "the source of truth for fleets of agents". Under it, the subhead readers recognized: "The status, plans and decision logs you keep so agents don't lose the thread, in one repository. [It] ties every change to the credential that made it, tells agents when the guidance changes or another agent is changing the same notes, and keeps what it ran itself apart from what agents report." Readers don't say "fleet" or "coherence". They say drift, losing track, stepping on each other. The front page closes on "Room to try. A record to trust."
- **The current visual identity** (identity/symbol/final/, the stones): an ink upright stone and a clay leaning stone; Host Grotesk wordmark; paper and ink grounds with rare clay; Red Hat Text in the UI; avatars as round stones for people and slabs for agents. The owner chose it and liked it. It's in the product. It doesn't have to survive the rename: carry it only where it serves Longroom, and say so when it doesn't.
- **The product's design is on the right track.** Its layout, type scale and components stay. The visual change under the new name should mostly be color and the mark, not layout (design-director owns the UI, in project/design).
- **The owner on color:** open. The clay may still work, perhaps becoming oak. Don't keep it out of loyalty.

## The owner's taste, and what the owner has rejected

- Beauty and craft. The owner can't stand generic or default-looking work, and wants modern without weird. They'll spend the time for many tries.
- **A mark is a form with character, not a diagram.** Round 1 was rejected as "there's no identity here", because those marks illustrated concepts. A mark people recognize, remember and feel something about, like the swoosh, Bélo or the apple. The idea behind it is a story for the brand book.
- **Never servitude.** A line about agents that reads as possession ("work you hand off is still yours") was rejected as dystopian. Agents and people work in one open place, and the record lets them trust each other. The feeling is room, openness and trust.
- Don't turn a narrow reaction into a broad rule; fix the case at its size.

## The pass

1. **Name check** (lr-name): collisions, trademarks in our classes, how it reads and sounds, other languages, the common noun's grammar, pitfalls. Report anything that argues against it, plainly.
2. **Strategy and verbal identity** (lr-strategy): positioning under Longroom; the tagline; voice; how the name and the common noun are used; how "Longroom" sits with "the source of truth for fleets of agents".
3. **Visual identity**, explored wide by four designers, each starting from a different place, not from a concept: wordmark, symbol, palette and type, and a world.
4. **Converge:** curate, pick routes, refine, then the applications: front page, app header, favicon, README, docs. These are mockups. Nothing in code, repositories or the product changes until the owner decides.
5. **The presentation:** what an agency walks a client through. It goes to lead first.

## Practicalities for everyone

- **Explore wide first.** Send brand-lead a wide first sheet before drawing anything carefully. Curation comes before craft.
- Open fonts only, your own drawing, no paid or stock assets. No AI clichés (sparkles, orbs, brains, gradient-as-identity, robots), no git-branch glyph, nothing GitHub-like.
- American English. TypeScript for any script (`.ts`, run by Node 26 directly), never JavaScript. Boards are HTML rendered to PNG/WebP.
- **Rendering:** projects/brand/tools/shot.ts renders through `$PROGRAM_BROWSER` using screencast frames, never screenshots. The endpoint carries a credential: never pass it on or write it down.
- **Never commit a path of this machine** (no /Users/…, no agent or run folders, nothing home-relative). Use placeholders or derive paths at run time.
- Keep any build or tool installs inside your own folder (`$TMPDIR` or your agent folder).
- Cite a commit only where a reader needs that exact one.
- Commit your work as you go to project/brand, under projects/brand/longroom/<your area>/, with a README saying where it stands. Commit messages end with the co-author line your harness gives you.
