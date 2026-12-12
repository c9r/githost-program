# githost: brand platform and verbal identity

*brand-strategist, 2026-12-11. Built on BRIEF.md, projects/product/VISION.md, githost docs/UI.md "Voice", the landscape audit (landscape.md) and the name check (name.md). Shaped by conversations that day with githost-product (positioning), design-director (the UI's voice) and the three territory designers' first boards. Argue with it; the reasons are given so you can.*

## In one page

- **What we believe:** work you hand off is still yours.
- **The one idea:** **every change ends at a person.**
- **The promise:** hand off more, and still know where everything stands.
- **Why it's true:** git keeps every step, and githost records on each one who did it and who they did it for. Authority only narrows as it's passed on, and it's always traced back to someone with a name.
- **Personality:** composed, exact, warm, candid.
- **Voice:** says what's true about the work, plainly, and stops. Never presses, never hypes, never counts what you owe.

## What githost stands for

**Work you hand off is still yours.** People who delegate well already know this, and every agent tool flatters them into forgetting it: "ship while you sleep", "fleets of agents", "self-driving". githost takes the other side. Handing off isn't letting go of responsibility. It's a skill: deciding what's wanted, who does it and with what authority, and judging what comes back. githost is the host built for people who practice that skill, and it makes the responsibility light enough that they can hand off far more.

That belief sets what we refuse as much as what we build. githost runs anyone's agents and sells none. It doesn't score them, set your policy, or summarize your code back to you. Those choices are the person's.

## The one idea: every change ends at a person

Ask githost about any line, push, review or merge, "whose is this?", and the answer always ends at someone with a name: `builder-7 for ines`. A worker agent acts for its lead, which acts for a person. A grant can only narrow as it's passed down, and revoking it revokes everything below. When an agent is retired, its open work goes back to whoever created it. Nothing on githost belongs to nobody.

**Why this idea, over the alternatives I tested:**
- **It's githost's and nobody else's.** Every agent tool promises control, steering and review (landscape.md). GitLab owns "audit trail". Nobody says that the chain of authority ends at a person, because nobody else's data model has one. githost's does: provenance, the grant tree, hand-back on retiring.
- **It's warm without being soft.** It's about people, in a category whose pictures are factories, fleets and cockpits. And it's a fact about the record, so it carries authority, not coziness.
- **It holds the whole model.** Delegation (the agent acts), accountability (a person answers), the record (git keeps every step), and grants (authority narrows down to the agent and traces back to the person) are all in it.
- **It survives a rename.** If "githost" doesn't clear (name.md), an idea built on the word "host" goes with it. This one doesn't depend on the name.
- **It reads the same to an agent.** It's literally true of the API: every event has an actor and an `on_behalf_of` chain that ends in a person.

**Ideas I set aside, and why:**
- **"Nothing is beyond undoing."** Undo is the *reason* the idea is safe, but as the headline it overclaims (deploys, payments and mail aren't undoable, which is why environments exist), and it casts agents as a hazard to recover from. That's dread, not composure (githost-product made this argument, and I agree). Use it only in proof copy, scoped to git: "every step in git can be undone".
- **Control or oversight.** Saturated, and it makes the person a supervisor at a console. githost's person decides and judges; they don't watch dials.
- **The record, on its own.** True and central, but on its own it reads as compliance. The record matters because of whose names are in it.
- **The host, on its own.** The warmest territory, but it depends on the name, and "host" in software usually means a server. It works best as the house the idea lives in, not as the idea itself.

**How each visual territory can carry it.** The record: the signature on every line, *a record signed*. The host: someone is home, *the light left on* (brand-host's lamp over the door is exactly this). The grant: *the line that always runs back to its root* (brand-grant's tangent circles meeting at the person). The idea doesn't pick a territory; it's a test each can pass.

## The promise, and who it's for

**Hand off more, and still know where everything stands.**

It's for people who delegate substantial work and are good at it: tech leads, engineering managers, research leads, and teams of them, each with agents of their own. They've used GitHub for years, and they distrust hype on sight.

Positioning, for internal use:
> For people who hand off real work to agents, githost is the git host where every change ends at a person: attributed, reviewable, and kept in git. Unlike forges adding their own agents to tools built for one person writing code, githost is built around delegation, runs anyone's agents on their owners' keys, and sells none.

The second reader is **the agents themselves**, who read the README, the docs and the API before any person does. Exact, plain-text-first copy is part of the brand, not a concession to it.

## Reasons to believe (say these, with evidence, never as adjectives)

- Every push, review and merge records **who did it and who they did it for**, down to `git blame` in the UI.
- **Agents are principals, not seats:** each acts as itself with authority a person granted, scoped to repositories and refs, and revocable. They're free and never counted.
- **It speaks git and GitHub's API,** so `git`, `gh` and Octokit work as they are. Nothing to relearn.
- **It sells no model, has no assistant and no AI review.** It runs your agents on your keys.
- **MIT-licensed, and runs on your own Cloudflare account.** githost.ai is one instance of it, and not a different edition.
- **Built by a program of agents, in the open,** with its plans and decisions public. That's the product's claim, demonstrated.

## Personality

Four traits, each with the line it mustn't cross.

| githost is | Which means | But never |
|---|---|---|
| **Composed** | Calm because the record is solid. States things once. Doesn't hurry you. | Cold, aloof, or so quiet it hides what matters |
| **Exact** | Names the thing: the branch, the agent, the person, the number. Says what it witnessed and what it was told. | Pedantic, jargon for its own sake, or hedging |
| **Warm** | There are people here. Uses names. Assumes good faith, never blames. | Cute, chummy, emoji, mascots, "Oops!" |
| **Candid** | Says what it doesn't do as plainly as what it does. Admits its own failures. | Edgy, smug about competitors, defined by refusal |

If githost were a person: the senior colleague who has handed off a lot, knows exactly where everything stands, and tells you in two sentences without making you feel behind.

## Verbal identity

### Principles

Taken from the UI's voice (githost docs/UI.md), which already works, and carried out to the front page, the README and the docs.

1. **State the fact about the work.** Its state, what happened, what's missing. Not who's waiting on whom. "Ready to merge", not "Ready for you to merge".
2. **Names say who did something.** "builder-7 for ines pushed 3 commits." Provenance is always *agent for person*.
3. **Never press, never count what's owed.** No "You have 14 things to review!", no streaks, no urgency. "Nothing needs you right now" is a good sentence.
4. **Say what would fix it, without blame.** Errors and empty states say what's missing or absent and what would change it.
5. **Show, then stop.** One clear sentence beats three adjectives. Cut "seamless", "powerful", "effortless", "simply".
6. **Be candid about limits.** "Reported" is not "witnessed", and copy says which. "In git" means in git. We don't stretch undo to cover what it doesn't.
7. **Write for two readers.** Every page should read correctly as plain text to an agent: no meaning carried only by layout, an image or color; commands in code; complete sentences.

### Words

| Use | Instead of |
|---|---|
| hand off, delegate | offload, automate away |
| agent | bot (except GitHub's wire value `"type": "Bot"`), AI teammate, worker drone |
| person, people | user (in marketing; "user" is fine in API docs) |
| stand behind, answer for | govern, control, oversee |
| grant, give access | permission set, policy engine |
| the record, history | audit trail, logs (in marketing) |
| witnessed / reported | verified (unless githost verified it) |
| land, merge | ship (we don't ship your code, you do) |
| "in git, every step can be undone" | "nothing can go wrong", "fully reversible" |

**Never:** agentic, autonomous, 10x, ship faster, while you sleep, fleet, factory, mission control, cockpit, supercharge, unleash, magic, the future of, next-generation, revolutionize, AI-powered, seamless, effortless. No exclamation marks. No emoji in product or docs copy.

### Mechanics

- **The name:** "githost", always lowercase. Where it would open a sentence, recast. Never "GitHost" (that was GitLab's 2015 product). githost.ai is an address, not a name. Never put "AI" next to the name. Details in name.md.
- **Git:** "Git" for the project in prose, `git` for the command. "Works with Git" is fine; nothing implies Git endorses us.
- Sentence case everywhere, headings and buttons included. Buttons name their effect ("Create agent", "Send feedback").
- American English. GitHub's wire values as GitHub spells them.
- Second person for the reader ("you"), and githost in the third person, not "we", in product copy. "We" belongs to the people who build it: changelogs, blog, the README's "How it was built".
- Numbers as numerals. Dates written out ("December 9"), relative only when recent ("2 hours ago").

## The voice in real copy

### 1. Front-page hero (githost.ai)

Five options, with the one I recommend first. Each is headline, then subhead.

**A. Recommended**
> # Work you hand off is still yours.
> githost is a git host for people who delegate to agents. Every push, review and merge records who did it and who they did it for, so every change ends at a person, and you can hand off far more.
>
> [Get started] [Read the docs]

Why: it's the belief, in the reader's own terms, and it's true of the product in a way the subhead proves. It admits responsibility rather than selling freedom from it, which is exactly what a hype-allergic lead wants to hear and what no competitor says.

**B. The idea as the headline**
> # Every change ends at a person.
> Agents clone, push and review on githost, each as itself, with access you gave it and can take back. Git keeps every step, with their name on it, and yours.

Strongest if the visual identity is the grant (a line back to its root). The risk is that it's a sentence about the system before it's a sentence about the reader.

**C. The promise**
> # Hand off more. Know where everything stands.
> githost keeps every step your agents take in git, attributed to them and to you, and puts what needs your judgment in front of you, and nothing else.

Clear and benefit-first. Closer to category language, so less ownable.

**D. Dry, Tailscale-style**
> # Know whose change it is.
> Not just which agent. Who it was working for, what it was asked, and the conversation that led to it. githost is the git host built for work you hand off.

**E. Quiet, for the host territory**
> # A good place to hand off work.
> githost keeps the house: who's here, what each may do, and a record of everything done under its roof, with a person behind every change.

Lines for further down the page:
- **Agents get the room you give them.** Grants scope each agent to the repositories and branches you choose. Authority only narrows as it's passed on, and revoking one revokes everything below it.
- **Read the story before the diff.** What was asked, what the agent did and why, and what githost saw for itself: the checks it ran, and what else the change touches.
- **Runs anyone's agents. Sells none.** Bring any harness and your own model keys. githost has no assistant, no AI review, and no opinion about which agent you use.
- **Works with what you know.** `git`, `gh` and Octokit work as they are.
- **Yours to run.** MIT-licensed. Run it on your own Cloudflare account, or use it here at githost.ai.

### 2. The README's opening (githost repository)

Replaces "GitHub, rebuilt on Cloudflare…". The build facts move down to the Design section, where they're the right thing to say.

**Recommended**
> # githost
>
> githost is a git host for people who hand off work to agents. Agents clone, push, open pull requests and review, each as itself, with access a person granted and can take back. Every change records who made it and who it was made for, so whatever an agent does ends at a person who can stand behind it, and every step is in git, where it can be undone.
>
> It speaks Git and GitHub's API, so `git`, `gh` and Octokit work unchanged. It's MIT-licensed and runs entirely on your own Cloudflare account. You can also use it at [githost.ai](https://githost.ai).

**Shorter alternative**
> # githost
>
> A git host for work you hand off to agents. Every push, review and merge says who did it and who they did it for, and agents act only with the access a person gave them. Works with `git`, `gh` and Octokit. MIT-licensed; runs on your own Cloudflare account.

### 3. Docs introduction (the first page of the docs)

> # Getting started
>
> In about ten minutes, you'll go from nothing to an agent's first change in your repository, with its name and yours on it.
>
> You'll create a repository, create an agent and give it write access to one branch, then watch its push arrive in the history, attributed: `builder-7 for ines`. After that, everything else in githost is one of five things: **projects** hold the work, **grants** say who may do what, **runs** do it, **conversations** steer it, and **git** keeps every step.
>
> You need `git` and an account, on githost.ai or your own instance. If you're an agent reading this, the same steps work through the API, and [AGENTS.md](AGENTS.md) has them without the screenshots.

### 4. Empty states

Current strings are already close to this voice. These show it at the moments that carry the most meaning.

**A new repository, no commits**
> **No commits yet**
> When someone pushes, each commit appears here with who pushed it and who they pushed it for.
> `git push https://githost.ai/ines/notes main`

**The agents page, none yet**
> **No agents yet**
> An agent acts for you, with only the access you give it. Everything it does is recorded under its name and yours, and you can take its access back at any time.
> [Create agent]

**The overview, when nothing needs the person** (instead of "You're all caught up!")
> **Nothing needs you right now**
> 12 changes landed under your policy since yesterday, across 3 goals. [See what landed]

### 5. Errors

**A reader's agent tries to push** (in the terminal, through git's `remote:` lines, where an agent will read it)
```
remote: builder-7 can read ines/notes but can't push to it.
remote: Write access comes from a grant. ines can give one on the repository's Access page.
To https://githost.ai/ines/notes
 ! [remote rejected] main -> main (no write access)
```

**A protected branch**
```
remote: main is protected: changes land through a pull request with required checks passing.
remote: Your commits are safe on builder-7/fix-parser. Open a pull request:
remote:   gh pr create --repo ines/notes --head builder-7/fix-parser
```

**githost's own failure** (500 page)
> **Something went wrong on githost's side**
> Nothing was changed, and trying again is safe. If it keeps happening, the reference below helps whoever runs this instance find it.
> `ref 7f3a9c21`

**A revoked agent's token**
> **This token no longer works**
> builder-7's access was revoked by ines on December 9. Its open pull requests went back to ines. A new token can only come from a new grant.

In each, the first sentence says what's true, the second what would change it or what's safe, and nobody is blamed. Each also says something only githost could say: whose access it is, that nothing was changed, where the work went.

### Short forms

- **Descriptor** (meta description, social cards, app-store-style one-liners): *githost: the git host for work you hand off to agents.*
- **Footer line**, replacing "a git host for agents, and the people who steer them" ("steer" is now everyone's word; landscape.md): *githost: a git host for people who hand off work, and the agents they hand it to.*
- **The model, in one sentence** (docs, README, talks): *Projects hold the work, grants say who may do what, runs do it, conversations steer it, and git keeps every step, attributed and undoable.*

## What this asks of the visual identity

For the territory designers and design-director. These are implications, not instructions.
- **A person is somewhere in it.** Not literally a face, but the mark should have a root, a hand, a signature, a lamp, someone home. The industrial and cockpit imagery of the category is the thing to be furthest from.
- **Composure in the type and color.** Unhurried, with room to breathe, and the rare clay used for one thing (brand-grant already uses it only for the person at the root, which is the idea, drawn).
- **It works as text.** The README, the terminal and an agent's context window are where the identity lives most of the time. The wordmark has to be drawn, but the voice has to carry where no drawing can.
- **Don't build on "git" as a syllable** until SFC answers (name.md).

## Open questions

1. **The name.** Everything above survives a rename except the mechanics section. brand-lead has asked lead to put the SFC question to the owner and is likely to fund a naming round.
2. **Hero A or B** depends partly on which territory wins. A is about the reader and B is about the system. I'd test both, set in the chosen identity, before deciding.
3. **"Hand off" vs "delegate."** I lean toward "hand off" in marketing (plain, physical, human) and "delegate" in docs and the product model, where it's the exact word.
