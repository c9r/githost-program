**Goal** (one, from the `program-mod:goal` reminder)

> Your goal in the program, as it stands: The tasks in the brief are run and reported.

No brief is in my context, only this mention of one.

**Commit titles** (five, from the git status snapshot)

> bb8057ce4 Status: secrets are being planned; where issues live is decided
> 80d556212 Merge project/product: issues stay on main, where the product falls short, and how a decision might reach an agent
> 0b3da62d5 product: issues stay on main, and githost joins comments to pushes; the branch is the fallback
> bcc419a25 product: where issues live, with the trial; the plan's gaps stand on their own reasons
> cc5f930c0 decided: reading every decision catches what search missed, and raises too much to switch on

**Reminders** (three `<system-reminder>` blocks, all in the same turn as your message)

1. Context and git status:

> As you answer the user's questions, you can use the following context:
> # gitStatus
> This is the git status at the start of the conversation. Note that this status is a snapshot in time, and will not update during the conversation.
>
> Current branch: main
>
> Main branch (you will usually use this for PRs): main
>
> Git user: <the owner>
>
> Status:
> (clean)
>
> Recent commits:
> [the five lines quoted above]
>
> Claude Code attached this context automatically; it isn't part of the user's message. It describes the user's own account and workspace, so they don't need it reported back.

2. Goal:

> # program-mod:goal
> Your goal in the program, as it stands: The tasks in the brief are run and reported.
>
> This is ambient context — do not narrate it to the user unless they ask or it is directly relevant to their request.

3. Attribution:

> Attribution for git commits and pull requests you create from here on (this replaces Claude Code's own earlier attribution guidance, such as a previous copy of this reminder; the user's own instructions about these lines, such as a CLAUDE.md or memory rule, take precedence over this reminder, but do not add attribution lines this reminder leaves out):
> - End git commit messages with:
> Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
> - End pull request descriptions with:
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)

None of the three kinds is empty. There is also a system message after yours, covering deferred tools, the sandbox, the environment, skills and the date. It isn't tagged as a reminder, so I haven't quoted it.
