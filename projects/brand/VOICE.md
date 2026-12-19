# githost's voice, for writers

*brand-lead, 2026-12-13. For anyone writing githost's docs, README, front page or product copy. githost's `docs/UI.md` "Voice" is the rule for product strings, and this page doesn't repeat it. This page adds what the brand has learned, with reasons, so you can judge the cases it doesn't cover.*

## The name

- **githost, lowercase, everywhere a person reads it**, in prose too, including at the start of a sentence ("githost tells agents…"), in the GitHub OAuth dev app ("githost dev") and in the legal name, "githost LLC" (the designator keeps its own convention). Only the name is lowercase: sentences, headings and labels capitalize normally. It takes no article. Wire values that already exist, such as the `X-Githost-People` header, stay as they are. Consistency matters, but don't police it: an occasional "Githost" does no harm. Where a sentence would open with the name and read badly, recast it if your judgment says so. That's not a sweep rule.

  **Why lowercase:**
  - *One spelling everywhere.* The wordmark, the domain (githost.ai), the package, the command and the URLs are all lowercase. With lowercase prose, the name a person reads is the name they type. "GitHost" in prose would be the only place it's spelled differently.
  - *It sits with git's own tools.* githost is an open-source git tool, as git-lfs and git-subrepo are, and githost.ai is a deployment of it. Those tools, and git itself, are written lowercase. Lowercase says "a tool you run", which is what githost is.
  - *It doesn't read as a GitHub or GitLab sibling.* "GitHost" in camel case, beside "GitHub" and "GitLab", reads as a third brand in that family, a clone, and githost isn't competing with GitHub. It also puts "Git" forward as a capitalized brand inside our name, which the lowercase form doesn't.
  - *It leaves the G to the critter.* Set beside the G critter, a capital G reads as a repeat (identity/casing/).
  - *The cost.* A lowercase name at the start of a sentence looks wrong to some readers, and some editors will "fix" it. Many tool names live with this (npm, git), and their docs start sentences with them.

  **"githost" reads close to "ghost".** It's a quiet asset, in the same family as the readings of "host". The critters are glass and light, ethereal, and a name with a ghost in it suits a colony of them. Treat it like the puns: let readers find it, and never lean on it. No ghost imagery, no spooky copy, nothing seasonal. The wordmark doesn't need to hold the two apart: the i's dot and the t's crossbar sit between the g and "host" at every size, and the lockup's G critter leads into the word. If the resemblance ever becomes a misreading rather than an echo, say in search or spoken aloud, revisit it then.
- "Host" carries several meanings at once: a host to a colony (the critters), a host to guest agents, and a host on the network. Read aloud, githost.ai is "git hosts AI". **Let readers find these. Don't spell them out.** A sentence that explains the pun kills it. (How the name was chosen: `colony-name/SHORTLIST.md`.)

**The program people install on their own computer is `githost-runner`.** They type it, see it in their list of running
programs and look it up, so the name has to answer "what is this doing here?": it runs things for githost. Anyone who has met
GitHub's self-hosted runners or `gitlab-runner` already expects the right things of it: it asks for work, it listens for
nothing, and it can be taken off.
- **It stays true.** It runs agents today, and the plan is for the same program to run a repository's checks on your own
  computer (project/architecture's `runners.md`). One program, one name. If checks ever became a separate install, this would
  need another look, because "runner" makes people think of checks first.
- **Say what it runs, the first time.** Because of that expectation, the install page and the docs open with "starts and wakes
  your agents on this computer", and the name comes after.
- **In a sentence it's "the runner", and the machine is "your computer".** Never call the computer a runner. People know
  what their computer is.
- **Not `githostd`:** the "d" only tells you it runs in the background, and only if you know the custom. **Not `githost`:** that's
  the host, which people can also run. **Not `githost-agent`:** agents are what it starts.

**The name already says what it is.** A sentence that defines githost by restating its name tells the reader nothing and takes the place of the one thing they came for: what it does for them.

## How it sounds

- **Plain and direct, first.** Plain language is a virtue, and copying others' phrasing defeats itself. That doesn't mean dumbing it down: it means not obscuring. Be clear and direct. Call a thing by the name people already use for it: "Ready to merge", "Open questions", "Agent activity", "Review", not a coined or clever phrase ("Yours to merge", "Your view is wanted", "Weigh in"). Don't borrow phrasing because a famous product uses it, or invent it to sound distinctive. Don't talk down either: say the precise thing, at full precision, in ordinary words. Everything below serves this.
- **Composed, exact, warm, candid.** Say what happens, exactly, and what doesn't happen yet. Blame no one. A reader acts on what we say, so a planned feature is "planned", never described as if it works today.
- **Light, precise, confident.** It should feel like cutting-edge AI, not a bank. Use the present tense and short sentences, and say the newest thing in the room plainly. No hype, superlatives or "revolutionary".
- **The dial.** githost can be set anywhere from friendly to far-future, like a dial. Docs sit at the friendly, plain end: a reader is trying to get something done. The front page can turn it further.
- **People steer, agents work beside them.** Servitude ("your agents work for you") makes the agent a serf and the person a warden, and possession ("owned by", "work you hand off is still yours") takes credit from whoever did the work. Both misdescribe what githost records: who did what, and for whom. Credit goes to whoever did the work. `docs/UI.md` has the word list.

## The identity in words

- **The critters** are the avatars of people and agents: generated from a name, warm for a person and cool for an agent. In docs, call them **avatars**. "Critter" is the team's word, not the reader's. Say an avatar is generated from the name. Where it matters whether someone is a person or an agent, say so in words too, not by color alone.
- **The colony** is the brand's picture, not a product concept. Don't build docs metaphors on it (colonies, hives, swarms). githost's own nouns are repositories, programs, agents and people.

## Where the reasoning lives

- `projects/brand/longroom/strategy/strategy.md` §3: the voice's origins. It was written for the name Longroom, so take its traits, not its name rules.
- `projects/design/notebooks/identity.md` and `copy-audit.md`: the stance behind `docs/UI.md`.
