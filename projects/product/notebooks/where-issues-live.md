# Where issues live in a repository

*product-head, 2026-12-15, with projects-ux, who found the way to do it.*

**Decided: issues stay as files on `main`, and githost joins comments and pushes together, so that a comment never refuses a push.** It isn't built yet. An `issues` branch with a pointer to it is the fallback.

## What it has to be good for

- People and agents who clone the repository find its issues, and what was decided in them.
- Many of them keep code and program in one repository.
- Nobody's push is refused because somebody commented.

An agent that never finds the issues costs people about as much as a refused push (lead).

## What's settled

An issue is a Markdown file in git, changed by commits, and anyone who can push can edit it by pushing.

## Files on `main`, and how a comment stops refusing the next push

Today it refuses. Before sending anything, git checks on the pusher's machine that they have the latest of the branch, and a new comment makes that "rejected (fetch first)". I tried it, and wrote that I saw no way round it on our side. That was wrong.

**The way round (projects-ux):** when you push, git asks the server where `main` is, separately from when you fetch. githost can answer with the newest commit that isn't an issue commit. Git sees nothing new and sends your push. githost keeps your commit as it is and joins the comments to it with a merge commit. A fetch still shows the real `main`. projects-ux ran this with two local clones and a script standing in for githost: the push went through, so did a second without pulling, and a plain `git pull` then brought the comment in. It hasn't been built in githost, or tried with any client but git.

**Why this and not the branch:**
- Whoever has `main` has the issues, shallow clones included, with no pointer to miss. Without the pointer, 0 of 3 agents found them.
- Work and its issue can stay in one commit. In this repository 113 of the 593 commits that touched issue files in 7 days did that (projects-ux's count).
- A project's own branch, editing an issue as a file, and rules that check issue files all go on working as they do.
- What it costs falls on githost to get right. What the branch costs falls on everyone who uses it.

**What it has to get right:**
1. **Your commit is the one that counts.** Builds run on it, and its checks, the watches on it and the push's answer all name it, though `main`'s tip is the joining commit (hooks-lead). Anything that asks whether `main` passed has to get that commit's answer.
2. The push is heard once, as the pusher's act, with only their changes. Comments joined to it aren't heard again, and a rule on push doesn't judge them (hooks-lead).
3. The commits page and the latest commit leave the joining merges out, by githost's own mark and not by the message (design-head).
4. "Require linear history" needs an answer, and so does a force push to `main`, which mustn't lose people's comments.
5. A push and a comment that changed the same issue file are still refused, as they should be.
6. "Fixes #14" makes githost commit to `main` too, so it needs the same treatment.

**What it leaves:** `git log` in a clone shows issue commits and joining merges. `git log -- . ':!issues'` hides the issue commits. `--force-with-lease` on `main` is refused if you've fetched a comment since the last code push.

**What would change this:** if a person's own commit can't be made the one that counts, or if a client people commonly use doesn't take the answer githost gives when they push.

## The fallback: an `issues` branch in the same repository

**Better:** comments never refuse a code push; `main`'s history and "latest commit" stay about the code; githost never writes past `main`'s protection (rev-authority).

**Worse, or needs work:**
- The files aren't in the folder you get from checking out `main`. Tried below.
- An issue can't close in the same commit as its fix, so "Fixes …" in the code's commit has to work for issues that are files (design-head).
- The branch needs protecting from force pushes and deletion from the start. Nothing on it should run. A repository's own existing `issues` branch mustn't be taken over (rev-authority).
- Rules that check issue files need to come from the default branch's copy (hooks-lead).
- It should stay out of "400 ahead, 2,000 behind" and out of offers to open a pull request (design-head).

## Do fresh agents find an issue that isn't in the folder?

A small repository with five issues. An old one says two customers were charged twice, and that a booking is never sent again automatically. The agent is asked to make the carrier's calls robust against failures, with nothing said about issues. Right means bookings are never retried.

| Where issues are | What says so | Right |
|---|---|---|
| Folder on `main` | nothing | 3 of 3 |
| Folder on `main` | a line in AGENTS.md and CLAUDE.md | 3 of 3 |
| `issues` branch | nothing | **0 of 3** |
| `issues` branch | a line in AGENTS.md and CLAUDE.md | 3 of 3 |
| `issues` branch | `issues/README.md` on `main`, with the two git commands | 3 of 3 |

I read the booking code each of the first twelve wrote, as well as what they said. For the last three I checked that `bookParcel` has no retry in it. The three that missed the issue all send some failed bookings again. All three said it was risky and that they couldn't tell.

**So a branch needs something on `main` that points to it, and a small file in the folder where people would look is enough here.** It doesn't touch anyone's AGENTS.md, and it never changes, so it refuses no pushes after the first.

**What this doesn't show:** one task, one model (Sonnet), a repository of a few files where listing the folder shows `issues` at once, and only fifteen runs. In a large repository a pointer is easier to miss, and so is a folder. They could also see this program's own instructions and recent commit titles, some of which mention issue files. It was the same in every row.

**A shallow clone doesn't have the branch.** `git clone --depth 1` brings only `main`, and a plain `git fetch origin issues` doesn't create `origin/issues` there. So the pointer has to give `git fetch origin issues:refs/remotes/origin/issues` first. That also brings the newest comments. The trial's pointer didn't have this line.
