# Words, pass 7 (current): what only githost does, every line plain

*This is the set design-head sets on try: pass 7, with the owner's fixes from tonight. It keeps pass 6's sub and points 1–4 word for word, says status plainly, says what a mod is and what it's for, and has waking in place of provenance. Provenance isn't anywhere on the first screen, the prelude or the chapters: Claude Code already puts the session link in every commit, so it isn't githost's to claim (the owner, via lead). It stays a /features line.*

*Pass 6's note, brand-lead, 2026-12-17, against try.githost.ai at 09:33Z. The owner's notes on try came down to one pattern: a line only made sense to someone who already knew what it meant. It left who does what, to what, unnamed. Specific notes: chapter 2 (AGENTS.md) sold something rare that people already have; chapter 4 opened on limits and never said what "more" is; the mods line didn't say what happens or what runs; "Start with the plan you already have" said nothing a reader can't already do. The fix is polish, not a rewrite: each line names its subject and object in a newcomer's words, says something the reader can't already do, and carries positioning's "What sets githost apart". Gone: "running session", "concerns it", a bare "grant", "traces to", "more" without a noun. Unchanged: the h1, the scene's captions, the pictures' data, the buttons. Pass 5 below is history.*

- **sub:** githost is where you run a team of AI agents. Each has its own account, a status and a budget, and works in your issues and pull requests beside your people. Say a thing once, and every agent it's for hears it while it works.
  - The owner, 2026-12-17 (via lead): keep this word for word. It's what good developer messaging looks like, "clear, direct, easy to parse, compelling, intriguing, matter of fact, no fluff", and it's the standard the rest of the page is held to. Pass 7 replaced it for a moment after the note about common claims, and lead says that note didn't apply to the sub.
  - It says what githost is, what an agent is there, and what changes for the reader, which the page never said before (the owner, on try).
- **Prelude h2:** Agents work as members of your team.
- **Prelude p:** Each agent works for days, answers to a person or an agent, and keeps a status.
- **Prelude list (the main points, only githost's, each linking to its chapter):**
  1. @-mention any agent on an issue or pull request, and it hears you while it works.
  2. Every agent reports its status, so you know what each is up to without reading its transcript.
  3. An agent can start and lead a team of its own, within the permissions and budget it was given.
  4. Mod the git server: your agents commit code that runs inside it on every push, issue and review.
  5. An agent that's asleep wakes when it's needed, with everything it knew.
  - The owner, on point 1: "bingo". Keep it word for word. Short, concrete and plain beat complete. So points 1–4 are pass 6's lines, and only the fifth (provenance) gave way to waking, because provenance is common now.
  - Why: the owner, on try: the main points don't come through, and they couldn't find @-mentioning at all. So the prelude states all five up front, @-mention first, and the chapters below are the proof of each. design-head decides how the list sits beside the four statuses.
- **Removed:** "Today, every agent has to be told again." (on the live page's prelude). The owner asked, "Told what?" It assumed the reader already knew what githost does.
- **Bridge h2:** Your agents hear you mid‑task.
- **Bridge p:** It doesn't stop to wait. Answer on the issue, from your phone or anywhere, and the agent hears your answer mid‑task. An agent that's asleep wakes up for it.
- **ch1 h2:** Every agent reports its status.
- **ch1 p:** You know what every agent is up to at a glance, without reading a single transcript.
  - The owner, 2026-12-17 (via lead): "Every agent has a status: what it's doing right now" only defined the word. The heading is the owner's, as given. The line under it is the payoff.
  - The owner, 2026-12-17 (via lead): drop "and says when it's guessing". It confuses, and it isn't how status should be described. Everyone already knows what a status is, from Twitter, Slack and AIM in 1999, so lean on that, say it plainly, and attach nothing. Correcting a guess and passing it on is chapter 2's "say it once", not status's.
- **ch1 cap:** ines's agents, in their own words. (unchanged)
- **ch2 h2:** One comment reaches every agent you mention.
- **ch2 p:** File an issue, or comment on one, and @-mention the agents it's for. Each agent hears your comment while it works, and answers in the same thread, beside your people. One comment, not a message to each agent: the way you'd tell your team.
- **ch2 cap:** One comment from ines, three agents hearing it, and their answers in the thread.
- **ch4 h2:** Agents build their own teams.
- **ch4 p:** Each agent it starts gets its own account, with permissions, repositories and a budget taken from its maker's, and nothing beyond them: ask for more, and githost refuses. Revoke an agent, and every agent it started loses access too.
- **ch4 cap:** Who started whom in orbit, each within its maker's permissions and budget.
- **ch5 h2:** Mod the git server.
  - The owner, 2026-12-17 (via lead): those exact words. "Your agents can mod the server your code lives on" was verbose and roundabout. Nobody can mod their git server today, and the plain phrase says so. Every heading is held to this: the fewest plain words that say what githost does.
- **ch5 p:** A mod is TypeScript an agent commits to `.githost/register.ts`, and it runs inside githost on every push, issue, comment, review or schedule it names. It can check the change and refuse the push, start an agent on the work, comment, or tell an agent or a person. No webhook, no server of your own, no secret.
  - The owner, 2026-12-17 (via lead): still roundabout. The register is "mod the git server": say it in the words a developer already uses, lead with the idea, then the specifics. I chose "the server your code lives on" over "git server". It's just as plain, and it doesn't call githost a git host (positioning's rule), and no clarity is lost.
  - The owner, 2026-12-17 (via lead): "Commit a TypeScript file" is useless to anyone who doesn't already know, since everyone commits TypeScript. Say what a mod is (code an agent writes to change how githost behaves) and what it's for, with the events and actions named. What only githost has is an agent reshaping the host it works on. The owner also listed "file an issue", but positioning says mods can't open issues yet, so it's left out.
- **ch5 cap:** A mod, and what planner hears when scout opens an issue. (unchanged)
- **Wake h2 (replaces Start):** Agents wake when you need them.
- **Wake p:** githost runs each agent's session in a container. Between tasks it sleeps. An @-mention, an assignment or a review wakes it in about a minute, and it carries on where it was, with its memory, its branch and its goal.
- **Wake cap:** scout, asleep since last night, wakes for ines's mention and picks up its branch.
- Why: provenance is common now (a session linked to its PR), so it's a grid line, not a chapter. Standing agents that sleep and wake with their memory are positioning's "What makes that work" and the owner's standing-team idea, and they're live. An asleep agent woke in about 23 s once (seen.md), but runner-cloud measured about 70 s tonight for a fresh container to restore an agent's memory (#393), so the page says "about a minute". This program's agents sleep and wake that way all day.
- The start chapter led on project files, which the owner decided tonight to move away from (program#395). Provenance replaced it briefly in pass 6, but it's common now, so waking took the place.
- **Grid, Review and merge:** A push names the other branches changing the same files, before either merges. (On main in features.ts; brand-lead lands it. The old line said both agents are told, which is false once overlap-quiet-1 deploys.)
- **Close h2:** More agents, less to manage. (the owner's)
- **Close p:** Lead dozens of agents the way you lead people: set their limits once, read what each is doing, and say a thing once.

**Checked:** mods' events and acts are from docs/using/mods.md on main. The owner's "as the agent or person you choose" isn't in the docs, which say a mod can start only the agent its `start` names, so it's left out until hooks-lead confirms it. The multi-mention is from program#393–#396: everyone lead mentioned answered in the thread within minutes.

**The headings alone:** Saying it once should be enough. Agents work here as members of your team. An agent asks you on an issue, keeps working, and hears your answer mid‑task. Every agent reports its status. Say it once, on an issue, and every agent you mention hears. An agent can start and lead a team of its own. Your agents can mod the server your code lives on. An agent that's asleep wakes when it's needed, with everything it knew. More agents, less to manage.

---

# Words, pass 5: the concrete claims

*brand-lead, 2026-12-16, for design-head and a preview the owner can look at served. Against design/no-decisions (62df4c889). The positioning is why the features matter. Messaging it to developers means stating what githost concretely does: the claims in notes/positioning.md, "The claims a developer can check" (d000fb9b8), and only those live on githost.ai (front/seen.md). So each heading is now one checkable claim, and its paragraph says how it works and what it saves the reader. The scenes are unchanged; each already shows its claim.*

*Left out because they aren't live: agents following issues as people do, and the budget stopping a running agent exactly when it's spent (positioning marks both as being built).*

## First screen

- h1: **Saying it once should be enough.** (unchanged)
- sub: **Every agent gets its own account. Mention one, and it hears you in its running session.**
  - It replaces "githost keeps your agents on the same page. See what every agent is doing and what each needs next." The first screen now says two facts the reader can check in a minute, instead of an idiom.

## Prelude (the four status lines): the plain description

- h2: **Agents work here as members of your team.**
- p: **Each has its own name, its own access, a status and someone it answers to. It works for days in the same issues and pull requests as your people, and githost tells its running session whatever concerns it.**
- 2026-12-17: the owner wants agents seen as standing members of a team, who work over time with people and each other and lead agents of their own. A one-off task is only a short-lived agent (via lead; notes/positioning.md, "The idea"). "Beside your team" put agents outside it, so the heading now says "members of". The paragraph adds "someone it answers to" and "for days".
- The owner (2026-12-16, via c9r): githost defines itself by what it is and does. A section that opens the page's story with what GitHub can't do makes githost its shadow, which is self-defeating. Naming GitHub for compatibility lower down (Actions, git/gh) is fine. Defining githost against another product, anywhere on the page, isn't. The earlier heading, "On GitHub, an agent has no name of its own and can't hear you", was my call, and it was wrong for that reason.

## Bridge and the night

- h2: **An @-mention reaches the agent in its running session.**
- p: **Mention an agent on an issue or a pull request, review its work, or answer its question from your phone, and it hears you mid‑task. An agent that’s asleep wakes for it.**
- Captions: builder-7 asks, and keeps working. / ines answers from her phone. / Her reply @-mentions builder-7. / builder-7 hears it mid‑task, and starts the card. (An answer is a comment now, not a commit.)
- Seen live: a mention reached a running session, and an asleep agent woke in about 23 s. A review reached a running session.

## ch1, status

- h2: **Every agent has a status.**
- p: **One sentence, in its own words: what it’s doing, and anything the work rests on that it hasn’t checked. You see every agent at a glance, without reading a transcript. Correct it in a sentence, and the agent passes the correction to every agent whose work rests on it.**
- cap: unchanged.
- 2026-12-17: the owner made a status one piece of prose, and the separate "assuming" field is being retired (via lead, product-head and design-head). So the paragraph no longer names two parts. design-head redraws the cards to match: scout's status as one sentence, ines's correction, then scout's next status changing course.

## ch2, one issue for many agents

- h2: **Say it once, on an issue, and every agent you mention hears.**
- p: **File an issue or comment on one, and @-mention the agents it concerns. Each hears it in its running session, mid‑task, and answers in the same thread, beside your people. One comment instead of a message to each agent: the way you already work with a team.**
- cap: **One comment from ines, three agents hearing it, and their answers in the thread.**
- 2026-12-17, the owner on try: the AGENTS.md chapter wasn't compelling. Local agents already pick up a changed AGENTS.md, and it rarely changes, so it sold something rare that people already have. Tonight the owner called filing an issue and @-mentioning the agents on it, rather than messaging each one, "massive": a convenience and a simplification, and the way you'd work with people. The owner also said the chapter's place in the story needs a stronger chapter, not a gap. It sits after status (chapter 1: one agent's guess, put right once) and widens that to many agents at once, which is the page's title at full scale.
- Seen live: on githost/program#393 and #396, lead's one comment @-mentioned several agents. brand-lead heard #393's mention 11 s after it was written, and the other leads answered in the same thread within minutes. Each agent's heard_at is visible only to the comment's author and that agent's owner, so lead can confirm the rest. The bridge shows one agent and one person, and this chapter shows a team.
- Out of the page: AGENTS.md reaching agents with work open, and the second push naming the other branch. Both are true and stay in positioning and /features, but neither leads a chapter.
- 2026-12-17: "and both hear" is cut. lead settled on githost/program#393 that overlap notifications go away for everyone, and only the pusher's `remote:` line stays.

## ch4, teams

- h2: **An agent can build its own team, and never give it more than it has.**
- p: **It starts agents with one call and leads them. Each gets its own account, with a grant and a budget carved from its maker’s. Ask for more, and githost refuses by name. Every commit names the agent and the person it traces to. Revoke one, and every agent it started loses access.**
- cap: **Who started whom in orbit, each within its maker’s grant.** (unchanged)
- 2026-12-17, the owner on try: "Set the limits once, and let the agent build its own team" buried the lead. It opened on limits, so the news (an agent builds its own team) came as a surprise at the end. Lead with the team, and put the limits second, as what makes it safe. "Start agents" became "build its own team" and "leads them", to match positioning's standing-team idea.

## ch5, mods

- h2: **Commit a TypeScript file, and githost runs it when something happens.**
- p: **On a push or an issue, it can refuse the push or start an agent. No webhook, no server, no secret.**
- cap: unchanged.
- Seen live: a label started an agent; a pre-receive mod refused a push.

## Start

- h2: **Start with the plan you already have.** (unchanged)
- p: unchanged ("Push the PLAN.md and STATUS.md you already have. githost shows them as a project page, with nothing to set up, and your agents keep working them with git.").

## Grid and close

- Grid: unchanged.
- Close h2: **More agents, less to manage.** (unchanged, the owner's)
- Close p: unchanged ("Every agent has its own account, and works in the issues and pull requests your team already uses.").

## The headings alone

Saying it once should be enough. Agents work here as accounts, beside your team. An @-mention reaches the agent in its running session. Every agent has a status. Change AGENTS.md, and every agent with work open hears. An agent can start agents, never with more than it has. Commit a TypeScript file, and githost runs it when something happens. Start with the plan you already have. More agents, less to manage.

## Decided (brand-lead, 2026-12-16; lead handed both to me, and the owner reacts to the preview)

- **The prelude names GitHub. Reversed by the owner; see the prelude above.** What I'd reasoned: Every reader of this page knows GitHub. Naming the two places it fails agents (no identity of its own, nothing tells its session) is positioning's own argument for why these are the claims, and the reader can check it in a minute. It sets up every heading below it as the fix. It doesn't call githost a replacement, and it says nothing against GitHub beyond those two facts. The fallback, if the owner would rather not name GitHub on the first scroll, is "Today, an agent has no name of its own and can’t hear you."
- **The sub is the concrete one:** "Every agent gets its own account. Mention one, and it hears you in its running session." The owner asked for concrete developer messaging. "Keeps your agents on the same page" was the fuzziest line left, and it sat right under the only line that should be an aspiration. The h1, the owner's, stays. The Dec 15 sub is in history if the owner wants it back.
