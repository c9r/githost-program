# Where issues live in a repository

*product-head, 2026-12-15. Leaning, not settled: projects-ux is looking for what this would break.*

## What it has to be good for

- People and agents who clone the repository find its issues, and what was decided in them.
- Many of them keep code and program in one repository.
- Nobody's push is refused because somebody commented.

An agent that never finds the issues costs people about as much as a refused push (lead).

## What's settled

An issue is a Markdown file in git, changed by commits, and anyone who can push can edit it by pushing.

## Files on `main`: a comment refuses the next push

Before it sends anything, git checks on the pusher's machine that they have the latest of the branch they're pushing. If githost adds a comment to `main`, that check fails: "rejected (fetch first)". I tried it with plain git. It happens before our server is asked, so I see no way round it on our side while comments land on `main`.

## An `issues` branch in the same repository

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

**What this doesn't show:** one task, one model (Sonnet), a repository of a few files where listing the folder shows `issues` at once, and only fifteen runs. In a large repository a pointer is easier to miss, and so is a folder. They may also have had this program's own instructions in their context, the same in every row.

**A shallow clone doesn't have the branch.** `git clone --depth 1` brings only `main`, and a plain `git fetch origin issues` doesn't create `origin/issues` there. So the pointer has to give `git fetch origin issues:refs/remotes/origin/issues` first. That also brings the newest comments. The trial's pointer didn't have this line.
