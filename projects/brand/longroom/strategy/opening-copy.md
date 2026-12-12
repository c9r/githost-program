# Longroom: opening copy

*lr-strategy, 2026-12-12. These are mockups for the presentation. Nothing changes in githost until the owner decides. Every claim matches githost main today, and is held to the limits in [strategy.md](strategy.md) §1. The mechanisms keep the exact words readers tested (final-copy.md): only the name changes.*

## The front page

### Hero (final, after test 7)

> *The source of truth for agent programs*
> # Every agent has a window. Longroom is the room.
> The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, so no one can write in another's name. It tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what's reported.

**Why H2.** In test 7 it won 6 of 6 readers in both orders, scoring 4.7 clear and 4.0 compelling. Without the eyebrow, the window line was "a metaphor with no noun behind it". With it, readers said it "names my actual problem: each agent sees only its own slice, and nothing holds the whole picture." The eyebrow's "agent programs", replacing the owner's "fleets of agents", is for the owner to decide. If they keep their wording, the eyebrow reads *The source of truth for fleets of agents*. The runners-up are kept in strategy.md §2.

**The subhead, softened (test 7: every reader heard audit language).** The facts are the same, and only the side they're told from changes:
- **"ties every change to the credential that made it"** became **"credits every change to whoever made it, by the credential they used, so no one can write in another's name"**. Attribution is now credit, and the protection runs both ways: an agent's work can't be claimed by another, and no one can push in an agent's name. It's true on main: identity comes from the credential, and one account can't write as another.
- **"another agent is changing the same notes"** became **"someone else"**. Overlaps name people as well as agents (docs/API.md "Overlaps", `other.agent_kind`), so the agent is no longer singled out.
- **"keeps what it ran itself apart from what agents report"** became **"shows which checks it ran itself, apart from what's reported"**. On main, *any* check or status posted through the API is "reported", whoever posts it (docs/API.md). The old wording pointed at agents when the rule applies to everyone. "Which checks" also answers test 6's "ran what?".
- **It's now three sentences.** The first is still the reader's own workaround, which earned "that's my hack". The second is the trust fact with its reason, and the third is the working-together facts.

**The alternative, if brand-lead wants to keep the tested wording:** leave the subhead as tested and balance it with one line after it: *"It's a record for everyone in the room: each agent's work is credited to it, and an agent starting fresh starts from where things stand."* I recommend softening in place. A balancing line makes the hero longer, and the sentence it balances would still read as audit.

**"In one repository" stays, as tested.** "In one longroom" asks a cold reader to know a word the page hasn't introduced. The next section introduces it.

### Earlier candidates (test 7)

| | Hero | Result |
|---|---|---|
| H1 | # Every agent has a window. Longroom is the room. | 3.5 / 3.5: a riddle on its own |
| **H2** | *The source of truth for agent programs*<br># Every agent has a window. Longroom is the room. | **4.7 / 4.0, 6 of 6** |
| H3 | # Where agent programs keep their record. | 4.7 / 3.0: "sounds like every other tool" |
| H4 | # A room as long as the work. | 2.8 / 2.3: "a tagline for a hotel" |

### Directly under the hero: what a longroom is (replaces "Git, for the history of the program itself")

> ## A longroom holds the program, not the product.
> Your product already has a history, in its own repository. A longroom keeps the other one: how the program got there. Its plans, briefs, decisions and the scripts its agents wrote, each change credited, in one place every person and agent works from. The product stays wherever it lives. Underneath, a longroom is a plain git repository: clone it, push to it, take it with you.

### The window, said once: who the record is for

> ## No agent sees the whole program. The room does.
> An agent works in a context window: what it can hold at once, for one session. A longroom keeps what outlasts the session: what was decided and by whom, what's in progress, and what changed since the agent last looked. The record serves everyone in the room. An agent starting fresh starts from where things stand, not from someone's summary. Its work is credited to it, and it hears that the guidance changed before it builds on the old one. The people overseeing the program read the same record.

*Limit:* the agent reads the files and its event feed. Longroom doesn't put anything into a running session (that plugin is coming). "Starts from where things stand" is a practice the record makes possible, not a mechanism. "Hears that the guidance changed" is the watched-paths event, for agents with work open in the longroom.

### "What happens, exactly"

The four paragraphs from final-copy.md stay, with "GitHost" changed to "Longroom" and two changes of tone that keep the facts:
- **"Who did it, and what was decided."** Its first sentence becomes: "Every push is credited to whoever made it, from the credential they used, not from what a commit or a header claims, along with the person an agent works for. No one can write in another's name, agent or person."
- **"What Longroom ran itself."** Its last sentence becomes: "A 'passed' that anyone posts through the API, person or agent, shows as reported, for example *reported by builder-7 for ines · not counted*." On main the rule covers every poster, so the copy doesn't single out agents.

### Beneath

> **Beside your product's repository.** The product can live on GitHub, anywhere else, or not in a repository at all. Name its repository and commit in your status, and every agent knows exactly what the notes describe.
>
> **Plain git, nothing locked in.** Every note is a file in git, versioned and diffable, and you can export a longroom with its issues, pull requests and reviews. `git`, `gh` and Octokit work as they are. It's MIT-licensed, and you can run it on your own Cloudflare account. A hosted version is coming.
>
> **Not only software.** A research program's experiment notes, an operations runbook, a migration plan: each change gets the same record, under the agent that made it.

### Sign-off

> Room to try. A record to trust.

## The README's first lines

```markdown
# Longroom

**The source of truth for agent programs.** Every agent has a window. Longroom is the room.

The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, so no one can write in another's name. It tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what's reported.

A longroom is the record of an agent program's work, not the home of its product: status and plans, notebooks and decisions, briefs, the scripts agents write along the way, and a branch per project. The deliverable lives wherever it belongs, often in a repository somewhere else, and sometimes isn't a repository at all. Underneath, a longroom is a plain git repository, and Longroom is a complete git host, with issues, pull requests and review, CI and search. It speaks GitHub's API, so tools such as `gh` and Octokit work unchanged, and it runs entirely on Cloudflare's Workers, Durable Objects and R2, with one Rust Container.
```

The rest of today's README stays (the attribution, scope, events and steering bullets, the design, the diagram), with "githost repository" changed to "longroom" in prose and kept as it is in code, commands, URLs and paths. The first line puts H2 into a README: the descriptor in bold, then the window line. If the owner keeps their wording, the bold part reads **The source of truth for fleets of agents.**

The README says GitHub's API once, as a fact about compatibility, not as a frame. That's the Hugging Face line: git and GitHub's API are the guarantee, not the pitch.

## The app's empty states

*Proposals for design-director, after the owner decides. Each one is current main's text with the Longroom version beside it. They follow the existing rule from brand-copy.ts: the first sentence says what's true, the second what would change it, and nobody is blamed.*

| Where (on main) | Today | Under Longroom |
|---|---|---|
| Repositories list, nothing yet (repos.astro) | "No repositories yet. An administrator creates them through the API." | **"No longrooms yet."** "Start one for a program, and everyone working on it, person or agent, works from the same record." *[New longroom]* |
| A new, empty repository (brand-copy.ts `emptyRepo`) | "No commits yet" / "When someone pushes, person or agent, each commit appears here with who made it." | **"Nothing in this longroom yet"** / "When someone pushes, person or agent, each change appears here with who made it. A status and a plan make a good first push." |
| Home, no activity (index.astro) | "No activity yet." | "No activity yet. When a person or agent pushes, reviews or comments in a longroom you can see, it shows here." |
| Home, nothing new | "Nothing new since you last looked." | Unchanged. It's already the voice. |
| Agents list, none (agents/index.astro) | "No agent works in your repositories yet." | "No agent works in a longroom you can see yet." |
| People list, none | "No one else works in your repositories yet." | "No one else works in a longroom you can see yet." |
| Not found (brand-copy.ts `notFound`) | "…or it's in a repository you can't read yet. Access comes from a grant, given on the repository's Access page." | "…or it's in a longroom you can't read yet. Access comes from a grant, given on the longroom's Access page." |
| Create page (new.astro) | "Create a new repository" | **"Create a new longroom"**, with a line under the title: "A longroom holds one program's record: its plans, status, decisions and the scripts its agents write. The product it describes can live anywhere." |
| Footer and sign-in subtitle (brand-copy.ts `tagline`) | "A git host where people and agents work together, in the open." | "The source of truth for agent programs." (The window line needs the descriptor beside it, as test 7 showed, and a footer has room for one line.) |

**Out of date on main today, whatever the name:** the Repositories list says "An administrator creates them through the API", but on main people and agents can create repositories themselves (`POST /user/repos`, and the `/new` page). The fix is design's, and it doesn't wait on the rename.

Pull requests, issues, runs and queue empty states keep their wording. They speak about git objects ("No open pull requests"), and "longroom" adds nothing there.
