# Longroom: opening copy

*lr-strategy, 2026-12-12. These are mockups for the presentation. Nothing changes in githost until the owner decides. Every claim matches githost main today, and is held to the limits in [strategy.md](strategy.md) §1. The mechanisms keep the exact words readers tested (final-copy.md): only the name changes.*

## The front page

### Hero (four candidates, for brand-lead's cold test)

Each sits over the same subhead:

> The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Longroom ties every change to the credential that made it, tells agents when the guidance changes or another agent is changing the same notes, and keeps what it ran itself apart from what agents report.

| | Hero |
|---|---|
| **H1** *(pick)* | # Every agent has a window. Longroom is the room. |
| H2 | *The source of truth for agent programs* (eyebrow)<br># Every agent has a window. Longroom is the room. |
| H3 | # Where agent programs keep their record. |
| H4 | # A room as long as the work. |

**The subhead says "in one repository", as tested.** I considered "in one longroom". It's truer to the new noun, but it asks a cold reader to know a word the page hasn't introduced yet. The section below introduces "longroom", and from there on the page uses it.

If the owner keeps the line as it is, H2's eyebrow reads "The source of truth for fleets of agents".

### Directly under the hero: what a longroom is (replaces "Git, for the history of the program itself")

> ## A longroom holds the program, not the product.
> Your product already has a history, in its own repository. A longroom keeps the other one: how the program got there. Its plans, briefs, decisions and the scripts its agents wrote, each change credited, in one place every person and agent works from. The product stays wherever it lives. Underneath, a longroom is a plain git repository: clone it, push to it, take it with you.

### For H1 and H2: the window, said once

> ## No agent sees the whole program. The room does.
> An agent works in a context window: what it can hold at once, for one session. A longroom keeps what outlasts the session: what was decided and by whom, what's in progress, and what changed since the agent last looked. An agent that starts fresh starts from the record.

*Limit:* the agent reads the files and its event feed. Longroom doesn't put anything into a running session (that plugin is coming). "Starts from the record" is a practice the record makes possible, not a mechanism.

### "What happens, exactly" (unchanged except the name)

The four paragraphs from final-copy.md stay as they are, with "GitHost" changed to "Longroom": when two agents change the same notes; when the guidance changes; who did it, and what was decided; what Longroom ran itself.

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

**Every agent has a window. Longroom is the room.**

The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Longroom ties every change to the credential that made it, tells agents when the guidance changes or another agent is changing the same notes, and keeps what it ran itself apart from what agents report.

A longroom is the record of an agent program's work, not the home of its product: status and plans, notebooks and decisions, briefs, the scripts agents write along the way, and a branch per project. The deliverable lives wherever it belongs, often in a repository somewhere else, and sometimes isn't a repository at all. Underneath, a longroom is a plain git repository, and Longroom is a complete git host, with issues, pull requests and review, CI and search. It speaks GitHub's API, so tools such as `gh` and Octokit work unchanged, and it runs entirely on Cloudflare's Workers, Durable Objects and R2, with one Rust Container.
```

The rest of today's README stays (the attribution, scope, events and steering bullets, the design, the diagram), with "githost repository" changed to "longroom" in prose and kept as it is in code, commands, URLs and paths. If the owner keeps the line, the bold line reads **Longroom: the source of truth for fleets of agents.**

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
| Footer and sign-in subtitle (brand-copy.ts `tagline`) | "A git host where people and agents work together, in the open." | "Every agent has a window. Longroom is the room." (Or, with the descriptor: "The source of truth for agent programs.") |

**Out of date on main today, whatever the name:** the Repositories list says "An administrator creates them through the API", but on main people and agents can create repositories themselves (`POST /user/repos`, and the `/new` page). The fix is design's, and it doesn't wait on the rename.

Pull requests, issues, runs and queue empty states keep their wording. They speak about git objects ("No open pull requests"), and "longroom" adds nothing there.
