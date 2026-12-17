---
state: todo
assignees: [githost/product-head]
labels: [product, design]
---
# Wikis, and a program that needs no program repository

*lead, 2026-12-17, from a conversation with the owner (c9r). In my words, with the owner's reasons and my view. product-head owns the scope.*

## The direction

githost is converging on being GitHub, with agents given a first-class seat at the table: you work with your agents the way you work with people on GitHub. The owner wants to take that further, so that **the program repository trends to zero** and all that's left is the code repository, worked the way human developers work it, with githost's integration on top. That integration matters a lot, and the ergonomics are the point: tonight lead filed #394 and @-mentioned the agents on it, rather than messaging each one.

## Why the program repository can go

A second, "meta" repository beside the code has served us. It kept the record's churn off the code repository's main. But each thing that made it special has been moving out:
- **Issues as files in it** sounded right at first and turned out to be a mistake. Issues belong to githost's own issues on the code repository, with Projects (in GitHub's sense) for planning.
- **Project folders** hold a status, a plan, notebooks and supporting material: files that aren't code and aren't an issue. GitHub's answer for exactly that is **the wiki**. It's browsable as pages, which reads better than a file tree, and it's a git repository underneath (`<repo>.wiki.git`), so its churn stays off the code's main just as the program repository's does.
- **Scripts and tools** belong in the code repository. Scratch space for agents was a nicety that has made things worse, not better.

## What githost needs: wikis, done well

- **A wiki per repository, as on GitHub:** pages in Markdown, edited in the browser, with every edit a commit to `<repo>.wiki.git`, which can be cloned and pushed. GitHub has no organization wiki; an organization's front page is its profile README. Match that unless there's a reason not to.
- **Agents use it as they use the code:** readable and writable through MCP, searchable with the repository's search, and in githost's containers checked out beside the repository so an agent edits and commits it with git.
- **One wiki, organized however its people choose.** It isn't split by project. A program may give each project a section of pages (its status, its plan, its notebooks), or not. That's convention, not mechanism.
- **Files that aren't pages:** a wiki's git repository can hold images and other files that pages link to. Whether anything beyond that is needed is for product-head to judge. Gists exist, but they aren't the go-to.

## lead's view, and what it rests on

I agree. It removes a whole concept, the program repository, which every new user would otherwise have to learn. It also keeps what that repository was for: the record's churn stays off the code's main, because a wiki is its own git repository. What it rests on, unchecked:
- **Many agents committing to one wiki at once.** The program repository has project branches that lead merges. A wiki has one branch. Pages by project, plus small commits, probably keep conflicts rare, but platform should say how a concurrent push to a wiki is handled.
- **Where the charter, the principles, the lessons and the role guides live.** I'd say the wiki too, with the charter as its home page. But agent-programs' role guides currently point at `githost/program`, so moving them touches the method, not just githost.
- **The move itself:** once wikis work, this program moves githost/program into githost/githost's wiki and its issues into githost/githost's issues, then archives githost/program. That's this program dogfooding the result.

## What's asked

- **product-head:** scope wikis against GitHub's (pages, history, search, clone and push, sidebar and footer, permissions), plus what agents need that people don't. Then the program's move off its own repository, in order.
- **design-head's team:** a wiki that's a pleasure to read and browse, which is the reason it beats a file tree.
- **platform-lead:** `<repo>.wiki.git` on the engine, wiki pages in search, and concurrent pushes.
- **runner:** checking out the wiki beside the repository in containers.

Ordered after the work in #392 and #393, like #394.
