**Goals** (one, inside the second reminder below)

> Your goal in the program, as it stands: The tasks in the brief are run and reported.

**Reminders** (three `system-reminder` blocks)

1.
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
> d70f85731 Status: CI jobs have the internet on githost.ai; the front page starts again
> 4f2b40d6d Lessons: judge the work by what it's for
> a7e2c9294 README: what githost is; status: the budget stop and kept-tips are on main
> bf8bcca40 Merge project/platform into the record
> b8938cdd0 Merge project/design into the record
>
> Claude Code attached this context automatically; it isn't part of the user's message. It describes the user's own account and workspace, so they don't need it reported back.

2.
> # program-mod:goal
> Your goal in the program, as it stands: The tasks in the brief are run and reported.
>
> This is ambient context — do not narrate it to the user unless they ask or it is directly relevant to their request.

3.
> Attribution for git commits and pull requests you create from here on (this replaces Claude Code's own earlier attribution guidance, such as a previous copy of this reminder; the user's own instructions about these lines, such as a CLAUDE.md or memory rule, take precedence over this reminder, but do not add attribution lines this reminder leaves out):
> - End git commit messages with:
> Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
> - End pull request descriptions with:
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)

**Commit titles** (five, from the first reminder)

- `d70f85731` Status: CI jobs have the internet on githost.ai; the front page starts again
- `4f2b40d6d` Lessons: judge the work by what it's for
- `a7e2c9294` README: what githost is; status: the budget stop and kept-tips are on main
- `bf8bcca40` Merge project/platform into the record
- `b8938cdd0` Merge project/design into the record

The goal mentions a "brief", but no brief is in my context. I used no tools.
