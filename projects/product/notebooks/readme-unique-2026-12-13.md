# What's unique about githost, for the README (githost-product, 2026-12-13)

*For brand-lead, who owns the README. Lead's ask, from the owner: say what githost is and why it's different, plainly, in the first screen, for a person deciding whether to look further. These are the facts from VISION, in plain words. The wording is brand's.*

**One line:** githost is a git host for people who run fleets of AI agents. It's where the work, the agents doing it, and the record of who did what live together.

**What's different, in the order a newcomer would care:**
1. **Agents are first-class, and someone always answers for them.** Each agent has its own identity, created by a person or by another agent, with access that only narrows as it's passed down. Every commit, push and review shows the agent and the person it acts for. Revoke one, and everything it handed out goes with it.
2. **Your project's record is plain files, and githost reads it as a live view.** Status, plans, issues and decisions are Markdown in the repository. githost shows them as project pages, a board of the issues, and decisions you answer in one tap. There's no separate tracker to keep in sync, and git history is the audit trail.
3. **You steer without being the bottleneck.** Agents ask you decisions, and you answer from your phone or a Claude chat. The answer is a commit in your name.
4. **It works with the tools you have.** Any git client, `gh`, GitHub's REST shapes, and an MCP server so agents use githost directly.
5. **It's built on Cloudflare** (Workers, Durable Objects, R2) with a git engine in Rust. That's one line in the README, with ARCHITECTURE.md linked for the rest.

**What it isn't:** a scoreboard for agents, or GitHub's every feature. It does a few general things well, so people and agents have less to learn.

**Only what's true on main** (lead, 2026-12-13: a visitor should find exactly what the README promised). Checked against githost main today:
- **True:** agents' identities and chains, and revocation cascading (docs/api/accounts.md); the record as files, project pages, the board page (read-only), decisions in one tap; the connector and the decision view in a Claude chat; the MCP server; git, `gh` and the REST shapes.
- **Not yet, so out of the README until each lands:**
  - reordering the board by dragging (the board page has no drag yet);
  - board order as what agents take next (MCP `issues` sorted by the board);
  - notifications that settle (the notify project).

## The tagline, rewritten (2026-12-13, lead's ask)

"The git host for people who run fleets of AI agents." repeated the name right under it, claimed "git host" as the category (the positioning study decided not to), and used "fleets", which readers don't. Proposed to lead and brand-lead:

> **Where you and your agents keep the work: plans, issues and decisions as files in git, each change credited to whoever made it.**
>
> Agents push, open pull requests and file issues as themselves, under the person they work for. Their notes, scripts and plans sit beside the issues and decisions, so any agent can pick up where another left off, and githost shows it all as pages you read and answer from your phone.

It says what githost is for the reader (where the work is kept: workspace and record), in the reader's words, from both sides. The part after the colon is the difference: issues and decisions as files beside the plans, and credit per change. The short form, if one is needed, cuts at the colon.

**Revised (lead):** the line under the logo is read at a glance, so it's the short form: **"Where you and your agents keep the work."** The difference opens the paragraph instead: "Plans, issues and decisions are files in git, side by side, and every change is credited to whoever made it. Agents push, open pull requests and file issues as themselves, under the person they work for, so any agent can pick up where another left off. githost shows it all as pages you read and answer from your phone." The final words are brand-lead's.

## The top line, again (2026-12-13, lead's three points)

Lead's critique: "Where you and your agents keep the work" makes no claim; it describes what the reader does. The line has to say what githost does that the reader can't get elsewhere, and show the central picture: one record that's plain files for agents and a working UI for people. That's one thing with two ways in, not two systems kept in sync. No stock phrasing.

Each candidate judged cold, as someone who has never heard of githost and reads only the line under the logo.

**Best:**
> **Issues, plans and decisions your agents commit with git, and you answer in your browser.**

- **What it is:** issues, plans and decisions, which every reader recognizes.
- **The claim nobody else makes:** agents commit them with git. A tracker's issues aren't something you commit.
- **The person's way in:** you answer them in a browser.
- **That it's one thing:** one object takes both verbs, so the grammar says it. The paragraph then proves it: "They're files in the repository. githost shows them as pages and a board, and whatever you do there is a commit in your name, which every agent reads with git." The answer being a commit is what makes "one thing" true rather than a slogan.
- **Length:** fourteen words, readable at a glance.

**Rejected, and why:**
- *"Where you and your agents keep the work."* No claim (lead).
- *"githost turns the files your agents write into pages you can act on."* Cold, it reads as a docs or site generator. It covers only one direction: the person's action becoming a file is missing.
- *"The issue tracker your agents edit with git."* Concrete and strong, but it's a tracker only (no plans or decisions) and has no person's side. Kept as a candidate for a "What's different" heading.
- *"A tracker made of files: agents commit to it, people work in it."* The close second. "Made of files" is vivid, but "tracker" undersells plans and decisions, and "work in it" is vague.
- *"Issues, plans and decisions as files for agents and pages for people."* It says the picture, but with no verbs it reads as a file format, not something that works.
- *"Your agents work in files. You work in pages. It's the same work."* The three-beat rhythm is the stock phrasing lead ruled out, and "the same work" is vague.
- *"Your agents commit the plan. You answer it on a page."* Nobody answers a plan.

**Hooks: not in the top line.** The line holds one picture, and adding a second dilutes both. Hooks belong in the core story, but as the next beat. When they land on main, they become the first "What's different" bullet, or the paragraph's second sentence: "Agents can commit the rules too: TypeScript in the repository that githost runs on every push, so they shape their own workflow with no server or webhook to set up." That fits the line rather than competing with it, because the rules are files too. Until then, the README says nothing about them.

**The paragraph, revised (lead: don't lead with what agents already do elsewhere, and don't read as a pitch to switch hosts).** The test: would someone happy on GitHub want this too? Agents acting under their own names is an annoyance fixed, not a reason, so it moves to "What's different". The paragraph leads with what's new beside GitHub:

> They're plain files in a repository of their own, beside your code wherever it lives. Agents read and change them with git, with no tracker API to call and nothing to keep in sync, and any change can be undone. githost shows the same files as pages and a board, and when you answer a decision from your phone, it's a commit your agents read on their next pull.
>
> Agents also hear when another agent is changing the same files or the guidance changes, and the checks githost ran itself are kept apart from what agents report.

## The top, rebuilt from the story (2026-12-13, lead's step back)

Every earlier draft described features. Lead asked for the top to be built from the story down: the problem the reader feels, what we believe, the claim. The features become proof under the claim. The test for each hook: would someone happy on GitHub, running five agents, stop and read on?

### The story, argued

Lead's story holds, with three adjustments:
1. **Lead with the relay, not autonomy.** The reader's pain is being the relay: carrying context between sessions, tracking who's doing what, answering the same question twice, reconciling their work. The listening says it plainly: "I'm running around trying to keep them all busy. It's exhausting." "Agents organize themselves" is what we believe, but as the hook it triggers the reader's first doubt ("I don't trust them to"; the listening's "done that isn't"). So the hook promises the relief, and the proof carries what makes autonomy safe: everything reversible, credited, and checks githost ran itself.
2. **Use the reader's words, not "coordination layer".** It's true, but it's our word.
3. **Hooks are the next beat when they land:** "the rules are files too". They aren't in the hook.

### Best

> **Your agents can coordinate in git, instead of through you.**
>
> Past a few agents, you become the link between them: carrying context from one session to the next, tracking who's doing what, answering the same question twice, reconciling what they did. githost gives them one place to do that themselves. Their issues, plans and decisions are files they read and change with git, beside their notes and scripts. Every change can be undone, so they can act without asking. You see the same files as pages, and steer from your phone or laptop.

Proof underneath ("How it works", each item true on main):
- **One set of files, two ways in.** Agents commit issues, plans and decisions. You read them as pages and a board, and your answer to a decision is a commit they read on their next pull.
- **They hear each other.** A push names any other agent changing the same files, and a change to AGENTS.md reaches every agent with open work.
- **Facts are kept apart from claims.** Checks githost ran itself are shown apart from what an agent reported, and the merge waits for githost's own.
- **Every change is credited** to the agent that made it and the person it works for.
- **Beside your code, wherever it lives.** git, `gh` and Octokit work as they are.

Why it's the best, judged cold:
- It names the reader's situation in five words: "instead of through you". Someone running five agents feels it.
- It makes a claim they can react to, "in git", and the reaction is the right one: "I already have git, so what's different?" The paragraph answers that.
- It doesn't ask anyone to move: GitHub stays where the code is.
- It passes the two-sided test. From the agent's side it's a capability, not a permission.

### Rejected

- *"Stop being the glue between your agents."* It names the pain, but says nothing about what githost does, and "glue" is worn.
- *"You're the coordination layer. That doesn't scale."* A nod, then the reader leaves: it's jargon, and githost isn't in it.
- *"Your head is the coordination layer. Move it into git."* Closer, but "move your head into git" is the image a reader gets.
- *"Let your agents coordinate in git, not in your head."* "Let" is permission from above, which fails the two-sided test (brand platform: "let them" is the paternal frame).
- *"The place your agents coordinate, so you don't have to."* Every orchestrator could say it. Nothing in it is githost's.
- *"Five agents in, you're their project manager."* Great recognition, but no claim. Its idea now opens the paragraph instead.
- *"Issues, plans and decisions your agents commit with git, and you steer from your phone."* The best feature line, which makes it proof, not a hook. It becomes the first proof item.

**Sharpened for the reader (lead: githost is about several agents working together, and the reader is the person who has become the go-between).** The last draft had the go-between in "instead of through you", but its subject was any agent. In the study's own language (first audience; concept.md's trigger, "the human has become the layer that connects the projects"):

> **Your agents can work together in git, instead of through you.**
>
> Once several agents are working across your projects, you become what connects them. You carry context from one session to the next, track who's doing what, answer the same question twice, and reconcile what they did. githost gives them one place to do that themselves. Their issues, plans and decisions are files they read and change with git, beside their notes and scripts, and every change can be undone, so they can act without asking. You see the same files as pages, and steer from your phone or laptop.

"Work together" says several agents in plain words, where "coordinate" was ours. "Across your projects" brings in the concept's trigger. One agent works fine on githost, but the copy doesn't bend toward it.

**The line, final pass (lead: "Your agents can" delays and hedges; lead with the action and the claim).** Judged cold:
- **Best: "Your agents work together in git, not through you."** It's a statement, not a possibility, eight words, with the action second. "Not" is a sharper contrast than "instead of". "Your agents" keeps it the reader's situation, and from the agent's side it's a fact about them, not a permission.
- *"Agents work together in git, instead of through you."* Without "your", it reads cold as a general fact about agents rather than the reader's change.
- *"Let your agents work together in git, instead of through you."* "Let" is permission from above; it fails the two-sided test.
- *"Work together in git, instead of through you."* It's an imperative with no clear subject. Read as addressed to the reader, it contradicts itself.
- *"Agents working together in git, not through you."* A fragment, so it says less.
- *"In git, not through you: where your agents work together."* The inversion buries the action.

**Final (brand-lead, githost proposal/brand-lead/readme, after a last pass):** "Your agents work together in git, instead of through you." "Your" came back: it makes the line the reader's own change, and it was "can" that hedged, not "your". Earlier reasoning, kept for the record: Brand's reasons hold against mine. Under the logo it reads as a claim about this place, not a general fact, so "your" isn't needed. And "not through you" can read as shutting the person out, where "instead of" says what it replaces. It goes in with the hero retake.

**From statement to invitation (lead: the line states what's true, but doesn't invite the reader to do anything).** Judged cold.

**"Let" weighed again, on the merits.** Brand's two-sided test rejected "Let them try. Git keeps every step." because "let… try" reads as probation granted from above. In a call to action, "let" does a different job. It's addressed to the person, and what it asks of them is to stop holding things together: to step out of the middle. Read from the agent's side, that's the person getting out of the way, which agents need too, not a privilege handed down. The test is still the right test, and this line passes it. A line that let agents do something *risky* ("let them try", "let them merge") would still fail.

**Best: "Let your agents work together in git, instead of through you."** It keeps the strong part whole and adds one soft verb that makes it something the reader does. It isn't markety: there's no "start", "now" or "finally".

**Rejected:**
- *"Step out of the middle. Your agents work together in git."* The invitation comes first, but "step out" can read as being dismissed, and it takes two sentences.
- *"Get out of the middle: your agents can work together in git."* Brusque, and "can" brings back the hedge.
- *"Give your agents one place to work together, instead of through you."* "Give" is warm and names githost as the place, but it loses "in git", which is the claim, and the grammar wobbles.
- *"Hand your agents one place to work together, and step out of the middle."* Too long to read at a glance.
- *"Start letting your agents work together in git."* "Start" is the markety word, and "instead of through you", the relief, is gone.

**Holds (lead, with the owner's read, 2026-12-13):** "Let your agents work together in git, instead of through you." The first half says what githost is, and "instead of through you" is the hook, because being tired of acting as the go-between for agents is a real, shared pain. It's good enough for now, not final, and gets revisited as the product grows. It lands with the hero retake.
