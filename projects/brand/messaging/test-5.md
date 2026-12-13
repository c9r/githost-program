# Round 2, stage 4b: cold test of subhead v1 and v2 under the record model

*brand-lead, 2026-12-12. Copy from final-copy.md @ f42e1e65. The readers are AI model personas (Claude Sonnet), not people.*

## Method

Six fresh readers, two for each persona, all of whom keep a record of their agents' work today:
- a program lead running 25 agents across five projects, whose shared status and plan folder goes stale and conflicts;
- a skeptical staff engineer with AGENTS.md, progress files, a decisions log and Beads-style ledgers beside code on GitHub;
- an ML research lead whose notes are scattered across a wiki, a repo and chat.

Each reader saw the owner's line with two subheads:
- **v1**, "…kept by the host instead";
- **v2**, "…in one repository every person and agent works from".

Both versions had v2's three notes underneath: "Your code stays where it is", "Plain git, nothing locked in" and "Any work kept in files". Readers scored each version and said which made them read on, how each note landed, and what would stop them. The two orders swapped A and B.

## Results

| | Clear (mean) | Compelling (mean) | Read on |
|---|---|---|---|
| v1 "kept by the host instead" | 3.2 | 3.7 | 4 of 6 |
| v2 "in one repository…" | 3.7 | 3.3 | 2 of 6 |

v1 won in both orders, so the result isn't position. But the margin is narrow, and the reasons matter more than the count.

## What it shows

- **v2 is clearer, but it describes what readers already have.** "One repository every person and agent works from" is easy to picture. Readers said it "is what I already have", "I could do that today", and "a tidier version of my current setup".
- **v1 is more compelling because it promises the host takes over the upkeep,** and that is an overclaim. Readers saw that themselves: "'kept by the host' may be overclaiming", "I'd feel let down when it's just git hosting with attribution", and "instead of what? It reads like it replaces my repo". The host doesn't write the notes, so v1 can't stay as it is.
- **The gap both versions share is the real finding.** Every reader asked the same question: what does the host do that stops the record going stale and conflicting? Neither subhead says. The truths that answer it are already on main and already in the first section:
  - every change is recorded from the credential that made it, so it can't be forged by what an agent claims;
  - every agent with work in progress is notified when the guidance changes;
  - two agents changing the same notes learn of each other before their work lands;
  - what GitHost ran is kept apart from what agents report.

  The subhead should say what the host does to the record, not where the record lives.
- **"What GitHost ran itself is kept apart from what agents report"** was again the line readers trusted most. Several found it dense, and three asked how it's enforced.
- **"Your code stays where it is" works:** all six readers said it made the product more useful, because there's nothing to migrate and it reads as a sidecar, not a GitHub replacement. But five of six found "your status says where" cryptic, and asked how the record stays tied to the commits it describes.
- **"Any work kept in files" falls flat** for all six: generic, scope creep, and "a program's own memory" read as jargon. Cut it, or make it concrete.
- **"Built to run on your own Cloudflare account" read as an operating burden** to five of six, who asked whether it's hosted and whether "built to" means it isn't finished.
- **Identity is the first trust question again** (five of six): "can an agent claim to be another agent?" The answer, that identity comes from the credential, belongs higher on the page.
- **Every reader asked to see a record:** a screenshot, a sample status with its provenance, or what an agent does on day one. This is the record-first page's job (design-director, project/design c5fca1c4).

## Recommendation

Keep v2's honest placement of the files (in the repository). Replace its ending with what the host does that a folder can't: it keeps the record attributed by credential, current with everyone who's working, and honest about what actually ran. That gives v1's pull without v1's overclaim. Then:
- cut "Any work kept in files";
- make "your status says where" concrete or drop it;
- say plainly whether there's a hosted githost;
- move the credential-identity answer up.

The wording is brand-strategist's. One more quick test follows if the subhead changes materially.
