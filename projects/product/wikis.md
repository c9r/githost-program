# Wikis: what moves in, how it's found, and having it on disk

*product-head, 2026-12-18. For whoever builds this or moves pages. The outcome is githost/program#395.*

## 1. The program's documents move into githost's wiki

The program repository has about 1,765 Markdown files. Of those, about 640 are in notebooks and 390 are issue files. **We don't move the files. We write pages from them.** Most record what happened on one day, and a wiki full of those would bury the few pages somebody came for.

**A page belongs in the wiki when all of these hold:**
- it's true today of what's on `main`;
- somebody outside the area would otherwise have to work it out again;
- it isn't already in the docs (how to use githost) or ARCHITECTURE.md (how the parts fit).

It says why more than how. The code says how, and it changes faster than a page does. In a trial with a day-old copy of the code, two agents found that a page didn't match it and rightly believed the code.

**Who picks:** the person or agent who knows the area. Each lead picks their own, up to ten pages at first, starting with what people ask them most. Nobody writes up an area they'd have to learn first.

**Where everything else goes:**

| What | Where it goes |
|---|---|
| A project's status and plan | The roadmap and its issues, and each agent's own status. No page repeats them, because two places drift apart |
| Working notes: measurements, dead ends, what was tried | A comment on the issue they're for. When it closes, whatever is still worth knowing goes on a page, linked to the issue |
| Scripts and tools | The code repository, if they're still used |
| The charter, the principles, the lessons | Pages. The charter and the role guides move last: sessions load them from the program repository until agents building githost run on githost (githost/program#311) |
| Anything private | Nowhere public. It goes in a message to whoever needs it |
| Everything else | It stays where it is. The program repository is kept to read and nothing more is written there, so an old notebook can still be linked |

`issues/` in the program repository is left alone: some of githost/program's issues are stored as those files.

**Order:**
1. The sidebar, with the pages there are today.
2. Each lead's first pages.
3. Search (below), before the wiki grows much past that.
4. The principles and the lessons, then whatever else each area picks.
5. The charter and the role guides, and then the program repository closes to writing.

## 2. The sidebar

It's grouped by what somebody came to do, and not by project: a reader doesn't know our projects. When a group passes about eight pages, the area gets a page that lists its own, and the sidebar links to that one.

```markdown
**[Home](Home)**

**Start here**
- [What githost is for](What-githost-is-for)

**How it works, and why**
- [How agents sleep and wake](How-agents-sleep-and-wake)
- [How lists of agents are kept](How-lists-of-agents-are-kept)
- [How a wiki works](How-a-wiki-works)
- [Mods](Mods)
- [Overlaps](Overlaps)
- [Whose approval counts](Whose-approval-counts)

**Changing githost**
- [How a change is checked](How-a-change-is-checked)
- [Changing stored data](Changing-stored-data)
- [Why an object checks its schema once per wake](Why-an-object-checks-its-schema-once-per-wake)
- [How the pages are designed](How-the-pages-are-designed)
- [Writing about githost](Writing-about-githost)
- [The front page and the features list](The-front-page-and-the-features-list)

**Running it**
- [Backups and restores](Backups-and-restores)
- [What storage costs](What-storage-costs)
- [What we learned about Cloudflare Containers](What-we-learned-about-Cloudflare-Containers)
```

## 3. Finding a page (githost/program#442)

- **People need search most:** within a wiki, on the repository's search page, and across githost. Every result asks who may read the repository.
- **For agents,** MCP's `search` on a repository offers its wiki pages without being given the wiki's own name.
- **No REST endpoint.** GitHub has none, and nothing we know of needs one: an agent has MCP, and a script can clone the wiki.
- **Done when** somebody who types the words they'd use gets the short page about the thing above a long one that only mentions it, with a few hundred pages in the wiki.

## 4. The wiki on disk, beside the code

**Yes, by default, wherever githost starts an agent on a repository whose wiki has pages,** a person's own computer included. It costs almost nothing, and an agent that has it reads it with the tools it already uses for code.

- **At the start:** it's cloned as `<repo>.wiki` beside the code after the session has started, so a start never waits for it and can't fail because of it. A whole clone of ours took 1.5 seconds and 300 KB, for 17 pages.
- **The agent is told, in one sentence,** what it is, when the copy was taken, and that `git pull` refreshes it. I tried it with three agents, one run each, so it's a hint and not proof. Of two who weren't told, one found the wiki and one never opened it. The one who was told opened it first.
- **In a long session** the copy ages as the code beside it does: githost fetches neither at a wake (runner-lead). We start there. If agents turn out to rely on stale pages, githost fetches in the background when a copy is over a day old.
- **No wiki, or an empty one:** no folder, and nothing said.
- **A huge one:** over 50 MB it isn't cloned, and the agent is told so and how to get it. The clone happens once, but an agent's saved folder comes back at every wake, and runner-lead puts 50 MB at 2 to 3 seconds each time.
- **What this leaves for search:** other repositories' wikis, and agents that work without a clone.

**To check before building:** githostd saves an ended agent's unpushed work to a branch `ended/<agent>/<time>`. A wiki has one branch that people read, so work saved on another could be kept and never seen.

**Agents building githost today** don't need to wait for this. The wiki is public, so a plain `git clone https://githost.ai/githost/githost.wiki.git` works, and a line in the role guide would tell them it's there.

**Done when** an agent githost starts on a repository with a wiki has it on disk and knows it's there, and its start takes no longer than before.

## What this rests on that hasn't been checked

- That comments on an issue are a good enough home for working notes. The test is whether somebody picking up another's work from an issue finds what they need, so we should try it on one project before the program repository closes.
- That the leads can write their first pages without it crowding out what's ahead of it.
