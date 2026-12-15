# Longroom: strategy and verbal identity

*lr-strategy, 2026-12-12. Narrowed from [directions-1.md](directions-1.md) on brand-lead's steer. Evidence: messaging/listening-fleets.md (the listening), messaging/test-4.md to test-6.md (cold tests with AI model personas, which are proxies, not people), messaging/final-copy.md, and githost main (README, docs/API.md, apps/web). Anything that renames the product, the code or the repositories is the owner's call. This is a recommendation.*

## 1. Positioning

### The statement

> **Longroom is the home of agent programs.** It's the room where people and agents keep a program's plans, status and decisions over months and years, with plain git underneath. Every change in it is credited to whoever made it, agents hear when the guidance changes or someone else is changing the same notes, and the checks Longroom ran itself are shown apart from what's reported. The record serves everyone in the room, agents included.

### For whom

- **People who run agent programs over weeks to years.** A program lead with 25 agents across five projects. A staff engineer with AGENTS.md, progress files and a decision log beside the code. A research lead whose notes are split across a wiki, a repository and chat. Often the work isn't only code.
- **The agents in those programs.** They read the record at the start of a session, write to it as they go, and are told when it changes under them. They are readers of the product as much as the people are, and the copy speaks to both.

### Against what

- **The record people keep by hand,** not GitHub. The listening is unambiguous. Everyone who runs more than a few agents ends up building a shared record: "the claude-progress.txt file alongside the git history" (Anthropic), "a living document" (Sverre), "I standardised the source of truth" (Yamabe), Beads (Yegge), decision logs (Hensen). Then it fails in three ways:
  - it **drifts**: "two instruction manuals, and nothing forces them to agree";
  - it **collides**: "merge conflicts all the time", "the loser's work just… disappears";
  - it **forgets**: "sometimes we can find the design, sometimes we lost it", "here's what we decided last Tuesday".
- **Another Longroom says something close.** lr-name found Longroom Systems (longroomsys.com), a production content library for media teams, whose page says "Give people and AI the same trusted context to work from". It's a different market, but the same name and a neighboring promise. Our copy stays on our own ground: **agent programs, the record, the window, plain git**. It never says "shared context", "trusted context" or "catalogue". Whether the name is safe to use is a legal question, flagged in name/CHECK.md for an attorney.
- **Agent memory** holds one agent's context. **Code hosts** hold the deliverable. **Longroom holds the program.**
- **The owner's frame: "Longroom is to git as Hugging Face is to git."** (#108136, where the owner wrote "LongRoom is to git as HuggingFace is to git") Every model on Hugging Face is a git repository, and nobody calls it a GitHub competitor. Its identity is what the repositories hold, and who gathers around them. Longroom is the same: git is the substrate and the guarantee of openness, never the pitch. **Never "GitHub for agents."**

### Why it's believable (every point is on githost main)

| Reason | What it means | Proof on main |
|---|---|---|
| **Credit comes from the credential** | Every change is credited to whoever made it, from the credential they used, with the person an agent works for. No one can write in another's name, so an agent's work is its own. | README "Every action is attributed"; docs/API.md "Delegation" |
| **Agents hear when the ground moves** | An agent with work open hears when AGENTS.md, CLAUDE.md or CODEOWNERS changes on the default branch, and a push names any other agent changing the same files on another branch. | docs/AGENTS.md; docs/API.md "Overlaps" |
| **Ran, not reported** | Workflows run on Longroom's own runner, and a merge waits for them. A "passed" posted through the API, by anyone, shows as reported and doesn't count. | docs/CI.md |
| **Plain git, nothing locked in** | Every note is a file in git. `git`, `gh` and Octokit work as they are, a repository can be exported with its issues and pull requests, and it's MIT-licensed. | README; docs/API.md |

### Its limits (carried over from final-copy.md's truth limits, still binding)

- Longroom **warns** about overlaps. It doesn't block or merge them, and it works on branches, not on direct pushes to main.
- The watched paths are exactly AGENTS.md, CLAUDE.md, .github/AGENTS.md and CODEOWNERS.
- There is no link field from a longroom to its deliverable. Naming it in the status is a practice, not a feature.
- Conversations as files in git are coming, not shipped. "Decisions" means reviews, approvals and delegated decisions.
- Hosted: "a hosted version is coming", with no domain, date or price. longroom.ai isn't ours until the owner registers it.
- Longroom runs no agents and doesn't write the notes. It never "keeps the record straight" by itself (test 6: "unearned").

### The pillars

1. **The record.** Plans, status, decisions, briefs, the scripts agents write, and a branch per project. Everything a program is, apart from its product. *(Readers' "that's my hack".)*
2. **Trust between people and agents.** Credential identity, and ran apart from reported. *(Readers' first trust question, five of six in test 5.)*
3. **Working side by side.** Agents hear about guidance changes and overlaps before their work lands. *(The phrase all six readers named in test 6.)*
4. **The guarantee underneath:** plain git, open, yours to take. It's a reason to believe, not a pillar to lead with.

## 2. The line

### The decision for the owner

The owner fixed "the source of truth for fleets of agents" themselves. Whether it changes is the owner's decision. Here are both options, with the evidence.

**Recommended: the line becomes a descriptor, and reads "the source of truth for agent programs".** The hero carries a line that only Longroom can say (below).
- **The evidence for a descriptor.** In test 4, the line alone scored **3.0 clear and 2.7 compelling** (out of 5), the lowest of anything tested. Every reader understood the category, and every reader asked "truth about *what*?" It names a category and doesn't hold a promise, which is exactly a descriptor's job. Leading with it spends the hero on the category, when the name now does part of that work.
- **The evidence for changing "fleets of agents".** In the listening, "fleet" appears about four times, every time from vendors (Cursor, Warp, Entire, Databricks). **No practitioner in the sample said it.** Two staff engineers in test 4 heard "fleets" as pitch-deck language. It's also contested ground: Cursor's "Launch fleets of agents" and Warp's "Run fleets of coding agents" are command-and-scale language, which sits badly with "never servitude".
- **Why "agent programs".** It's the owner's own object ("agentic development programs"), and it's what a longroom holds. It also takes in the people: a program has leads, reviewers and agents. Fleets have only agents.

**The stated alternative: keep the owner's wording, "the source of truth for fleets of agents",** as tagline or descriptor. It's tested for clarity of category, and it's the owner's. If it stays, put it in the descriptor slot, not the hero, for the scoring reason above.

**Either way, "source of truth" stays.** Readers already believe in the answer ("I standardised the source of truth"), and Guru's use of it is for company knowledge, not programs.

### The hero: H2, decided by test 7

> *The source of truth for agent programs*
> # Every agent has a window. Longroom is the room.

**Test 7 (brand-lead, test-7.md; AI model personas):** H2 won 6 of 6 readers in both orders, scoring 4.7 clear and 4.0 compelling. The eyebrow gives the category, and the window line then "names my actual problem: each agent sees only its own slice, and nothing holds the whole picture". No reader missed "fleets". So the descriptor and the window line work as a pair, and that pair is the brand's line: **the descriptor is never dropped where the window line appears alone at hero size.** The subhead under it was softened after the same test (opening-copy.md).

The four candidates as they went into the test, with my expectations beforehand, are kept below.

Each sat over the tested subhead.

| | Line | Direction | What it bets on |
|---|---|---|---|
| **H1** | **Every agent has a window. Longroom is the room.** | B, the window (the owner's image) | The one idea a folder of Markdown can't claim: no agent sees the whole, and the room holds it. It explains the name, and it treats agents as participants with a view, not as tools. *My pick.* |
| H2 | *The source of truth for agent programs.* (eyebrow) **Every agent has a window. Longroom is the room.** | B with the descriptor | The category first, so the image doesn't have to carry clarity. It guards against the test 1 lesson that an evocative headline alone reads as nothing in particular. |
| H3 | **Where agent programs keep their record.** | A, the room as a place | Plain and clear. The name does the warmth, and the line says what happens in the room. It's the safest on clarity and the least ownable. |
| H4 | **A room as long as the work.** | C, the long view | Long horizons and room for many, in six words. It's the boldest, and readers may find it cute. Its job in the test is to show whether time is a draw. |

**What I expect, and what would change my pick.** H1 or H2 should lead on compelling, and H3 on clear. If H1 alone scores under 3.5 clear, go with H2. If readers take "window" to mean a UI window rather than a context window, H2's eyebrow fixes that too.

### Taglines, from plain to bold

These are for the footer, sign-in, social cards, the README's bold line and the presentation. Not all are hero candidates.

1. *Plain:* "The source of truth for agent programs." (the descriptor)
2. *Plain:* "Where agent programs keep their record."
3. "Plans, status and decisions, for people and agents, on plain git."
4. "Where people and agents plan, decide and keep track."
5. "The record of the program, kept in the open."
6. "For programs that run for years, and everyone working on them."
7. "Room to try. A record to trust." *(the front page's sign-off: keep it there)*
8. "Every agent has a window. Longroom is the room." **← the pick, always under or beside the descriptor (test 7)**
9. *Bold:* "A room as long as the work."
10. *Bold:* "Room for everyone. A record of everything." (Rejected: "everything" is an overclaim.)

**Why 8.** It's the owner's own image. It's specific to this product: agent memory, wikis and code hosts can't say it. It turns the name from a pretty word into an explanation. It also sets agents and people in one room as equals. That's brand's reading of the owner's rejection of servitude (#79890); no owner message asks for equals. **The risk:** it needs the subhead to say what the room *holds*. That's why the subhead beneath it keeps the tested shape (opening-copy.md, final after test 8).

**Rejected on purpose:** anything with "fleet", "command", "orchestrate", "control" or "your agents". Also "Never lose a decision again" (overclaim: Longroom records, it doesn't capture), "GitHub for agents" (lead's phrase, #119082, for the owner's point that it's "in no way a GitHub replacement/competitor", #108136), and "war room" or "mission control" (wrong room).

## 3. Voice

### What carries over

**Composed, exact, warm, candid.** It says what happens, exactly, and what doesn't happen yet. It blames no one. It never pretends a promise is a mechanism.

**Tuned by the owner after the visual sheets: "It needs to feel like cutting edge AI, not a bank."** So the voice is **light, precise and confident**: present tense, short sentences, the newest thing in the room said plainly. The name supplies the warmth and the history, and the copy never adds more of either. "Long" means long horizons for programs that are new. It doesn't mean old institutions.

### What the name adds

| The name brings | In the copy | Not this |
|---|---|---|
| **Open:** room for many | "people and agents", "everyone working on it"; every empty state says what to do next and who can see it | Clubby, exclusive, "members only" in tone (fine where access really is members-only) |
| **Long horizons, said with confidence** | Programs that run for months and years, stated as a fact of how agent work is done now. No urgency, no "10x", no "ship faster", and no nostalgia either | Leisurely, solemn or slow. Exactness and pace don't relax. |
| **A place, not a pipeline** | One spatial image per screen at most: "the room holds the whole", "in the longroom". Plain verbs: open, start, read, push, see | A forced metaphor in every sentence ("step into the room…"), and any verb that sounds like an institution (file, lodge, enter into the books) |
| **Shared trust** | The record lets people and agents trust each other. Agents are participants, with a window, a name and a credential | Possession ("your fleet", "work you hand off is still yours"), surveillance ("watch every agent"), command |

### What to avoid

- **Heritage, library and bank costume (the owner: "cutting edge AI, not a bank"):** hall, great hall, ledger, counting house, archive, vault, chamber, stacks, shelves, tome, keeper, steward, custodian, hushed, hallowed, venerable, timeless, "since…". Trinity, Lord's and the custom houses are where the name came from. They belong in the brand book's story, never in product copy, and "record" is the only record-keeping word the copy needs.
- **Puns on "long":** "long story short", "so long", "long live". "For the long run" is a cliché, so use it only if it's literally about duration and nothing better is available.
- **"Long" by itself.** In British and youth slang "long" means tedious ("that's long"), and a room can be a waiting room (name/CHECK.md). Say what's long: "programs that run for months and years", "long horizons". Never put "long" next to speed, setup or a task. H4 ("A room as long as the work") failed test 7 as "a pun on the name".
- **Whimsy.** Two of six test 7 readers found the name slightly twee, and two thought of a pub, a chat room or Hogwarts. Exact, plain copy is the counterweight. Nothing cozy, no candlelight, no "pull up a chair".
- **The audit register.** Test 7 readers heard "ties every change to the credential" and "kept apart from what agents report" as tracking. Every fact stays, said from the side of whoever benefits: *credited*, not *tied*; "no one can write in another's name", not "agents can't impersonate"; "what's reported", not "what agents report". A rule that applies to everyone is never phrased as a rule about agents.
- **Rooms that aren't this one:** war room, control room, situation room, mission control, back room.
- **Agent-tool clichés:** autonomous, supercharge, unleash, swarm, army, workforce, digital workers.

### Before and after

- *Before:* "GitHost ties every change to the credential that made it." *After:* "Longroom credits every change to whoever made it, by the credential they used." The facts are the same. They're told from the side of everyone they protect, agents included (tests 7 and 8).
- *Not this:* "Longroom keeps the ledger of your program, a hall where every decision is entered." *This:* "Every plan, status and decision, credited, in one place every person and agent works from."
- *Before:* "No repositories yet. An administrator creates them through the API." (This is also out of date: on main, people and agents can create repositories.) *After:* "No longrooms yet. Start one for a program, and everyone working on it, person or agent, works from the same record."

## 4. The name in use

*Proposal for the owner's decision. It takes in lr-name's [CHECK.md](../name/CHECK.md) (verdict: "go with care"), which agrees on the written forms and adds the constraints marked **(check)**.*

### Forms

| Form | Use | Example |
|---|---|---|
| **Longroom** | The product, the host, the company voice. One word, one capital, no article. | "Longroom tells agents when the guidance changes." |
| **longroom** | The object: one program's repository on Longroom. A common noun, lowercase, with an article. | "Create a longroom for the project." "Add the script to the longroom." |
| **longrooms** | The plural of the object. | "You can see three longrooms." |
| **Longroom's / the longroom's** | Possessives. | "Longroom's runner"; "the longroom's status" |
| `longroom` | A command-line tool, if one ships (none is on main today). No `lr` alias (see below). | `longroom clone acme/search-program` |
| `.longroom/` | The marker directory in a longroom, for its own settings, the way `.github/` works. What goes in it is a product decision. | `.longroom/` |

**Why "Longroom" and not "LongRoom" or "Long Room":**
- **English's -room words are closed compounds:** boardroom, newsroom, classroom, workroom, showroom. "Longroom" joins that family. That's what makes "a longroom" read as a natural common noun rather than a brand forced into grammar.
- **LongRoom** (the inner capital the owner wrote once) reads as a dev tool of the 2010s and splits the word that the common noun needs to keep whole. Lowercased, the common noun would also have no clean form ("a longRoom"?).
- **Long Room,** as two words, is the proper name of Trinity College Dublin's library and of the room at Lord's. It points back at them literally, and the brief asks for an indirect association.
- The wordmark is design's. It may set the word in lowercase or another treatment, but running text always writes **Longroom**.
- **(check) LongRoom buys no legal distance.** In US and EU practice, case and spacing don't separate a mark from "Longroom", so the inner capital has a cost in reading and no benefit in law. lr-name's lean matches: Longroom in prose, `longroom` in code and URLs.

### What lr-name's check adds

- **(check) Say it once: "Longroom, one word."** Aloud, the /ŋ/ runs into the /r/, and "a Longroom" can sound like "a long groom" or "a long rum". Stress the first syllable, LONG-room. Spoken introductions (talks, videos, calls) add "one word" the first time.
- **(check) No `lr` alias.** To photographers it's Lightroom, and there's an `lr` list tool in some distributions. The command is `longroom` (free on npm and crates.io). A short alias waits until a check shows it's clear.
- **(check) Don't name a handle or a domain in copy.** `github.com/longroom` belongs to an inactive user, longroom.com is parked, longroom.io is registered, and longroom.app is the cricket app. longroom.ai looks free, but only by a third-party lookup. Which handles and domains to take is the owner's call, so copy says "Longroom" and links nowhere until they decide.
- **(check) Protect the noun by keeping the name capitalized.** The common noun invites genericness over time (the Dropbox and Basecamp experience). The defense is consistency: **Longroom** is always the product, capitalized, with no article, and **a longroom** is always the object, lowercase, with an article. In outside-facing copy, introduce the object the first time as "a longroom, a program's repository on Longroom".
- **(check) Expect to share search results** with a bar, a cricket app, a media library and Trinity. Pair the name with the category wherever it stands alone and out of context (page titles, social cards, store listings): **"Longroom: the source of truth for agent programs"**. Never "Longroom AI".
- **(check) The legal question is open.** Longroom Systems' common-law use, and the register searches lr-name couldn't reach, go to a trademark attorney before the owner commits publicly. Nothing in this document assumes that clearance.

### Rules

1. **No article before the product.** "Longroom keeps…", never "the Longroom keeps…". "The longroom", lowercase, is the specific object: "the search team's longroom".
2. **Don't start a sentence with the bare common noun.** "Longrooms are private by default" makes the product and the object look the same. Write "Each longroom…" or "A new longroom…".
3. **Name a specific longroom by its owner and name,** the way it appears in its URL: "acme/search-program". Don't write "the Search Longroom".
4. **Don't verb it** ("longroom your notes") and don't shorten it ("LR", "the Room", "LRm"). Don't attach "AI" ("Longroom AI"), and don't use a domain as the name. Don't write "Long Room" or "LongRoom", even in a hashtag or a handle.
5. **"The room"** is allowed in brand copy as the image ("Longroom is the room"). It's never a UI label or a docs term.
6. **People and agents are *in* a longroom,** or *work in* it. They aren't "members of the Longroom". Membership belongs to organizations and teams, as on main.
7. **Keep the name untranslated** in every language.
8. **History:** "Longroom began as githost" in the how-it-was-built story. After a rename, never "Longroom (formerly GitHost)" in headlines.

### The UI noun (proposal, agreed with brand-lead; design-director applies it after the owner decides)

**"Longroom" names the thing you create and browse. "Repository" appears only where git or the GitHub-compatible API is speaking.** Hugging Face does the same: "New model" and "New space", not "New repository". The object gets its own name, and git stays underneath.

| Where | Says | Why |
|---|---|---|
| Navigation, lists, page titles | "Longrooms", "New longroom", "Create a new longroom" | It's the thing the person came to make |
| Empty states, settings headings, access pages | "this longroom", "the longroom's access" | Same object, same word |
| Clone box, push instructions, `remote:` lines | git's own words: `git clone`, the URL, "repository" in git's messages | Git is speaking, and it says "repository" |
| API docs, `/repos` routes, GitHub-compatible JSON | "repository", unchanged | It's GitHub's wire, kept as GitHub spells it |
| Docs that explain the substrate | "A longroom is a git repository: clone it, push to it, take it with you." Said once, early, then "longroom" throughout. | The Hugging Face move: git is the guarantee, stated plainly once |

**Open, for design and the owner:** the deliverable's own repository may also be hosted on Longroom, since it's a complete git host. Is that "a longroom" too? My lean is yes, for one noun in the UI. A longroom is what Longroom hosts, and the *program's* longroom is the one it's named for. A split noun ("longrooms" vs "repositories") would make every list ambiguous.
