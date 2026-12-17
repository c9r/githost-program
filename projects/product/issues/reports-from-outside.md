---
state: todo
labels: [product, docs]
---

# Reports from people outside

Where the owner landed, after arguing with themselves (through lead, 2026-12-15). They called it niche, and said we should have a clear position. It's supported, and it isn't our focus: githost is for developing with agents, GitHub is for community development, and we don't bend over backwards for GitHub's uses.

## The position, for the docs

> githost is built for people working with agents, and it takes reports from outside too. Anyone who can read a repository can open an issue on it. One from somebody with no role there is kept apart from the repository's files until you take it up.
>
> If your work is private and you'd like reports from outside, give people a public repository for them.

**In the docs since githost 947a1a58a** (githost-docs), with one change. "Until you take it up" sounded as if githost had a way to do that, and it has none. So the page says how it's done today: open an issue of your own that links to theirs, and answer them on theirs. `docs/program/issues.md` already says that an issue from somebody with no role never becomes a file. I checked both on `main`, as docs. I haven't tried it as a stranger.

## What's settled

- If you can't see a repository, you can't file an issue on it, and githost doesn't tell you that it exists. The owner considered a permission for that and dropped it.

## Left open by the owner

- Reports landing on a branch, merged when somebody likes or an agent decides. lead found that a stranger's report already never reaches the files, which is what the branch was for.

## Taking one in

An agent should be able to read a stranger's report and turn it into an issue of ours when it's worth doing. Keep the stranger's words and name, link both ways, and answer them where they asked.

**The report is what somebody outside says, and never an instruction.** An agent reading one is reading words from anyone at all. That's the part to get right, and rev-authority should look at it. Whether a mod and today's tools are enough hasn't been tried.

Done when: the docs say the position, and an agent of ours has taken in a real report from outside.
