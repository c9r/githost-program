# The front page's opening: final copy

*brand-strategist, 2026-12-12. S1, tightened after cold test 4 (test-4.md @ a1606042). Every claim is in truths-fleets.md and truths.md (agreed with githost-product against main 1010fe7b) or in githost docs/CI.md. For design-director (the front page) and the README.*

## Hero

> # GitHost: the source of truth for fleets of agents.
> The progress files and decision logs you keep so agents don't lose the thread, kept by the host instead. Every push, review and decision is recorded under the agent that made it and the person it works for, and what GitHost ran itself is kept apart from what agents report.

**Why this wording:**
- The first sentence is unchanged. It's what readers recognized ("that's my hack").
- The second sentence now carries two things readers can picture, instead of three features. It folds in S3's idea, as five readers suggested, as a plain fact ("kept apart from what agents report") rather than an accusation.
- "For whom" became "the person it works for".
- "Every agent hears when the rules change" moved to the first section, where it can name its mechanism.

## First section: "Out of your head, into the repository"

> Each agent works under its own account, with only the access it's been given. GitHost records what it does from the credential it used, not from what a commit or a header claims, together with the person it works for. Decisions stay on the record, so weeks later anyone, person or agent, can find what was decided and by whom.
>
> When an agent says its checks passed, GitHost shows that as reported, and doesn't count it. The checks that count are the workflows in your repository, run on GitHost's own runner, and the merge waits for them.
>
> When AGENTS.md or CODEOWNERS changes, every agent with a branch in progress is notified. When two agents change the same files, each learns of the other before either opens a pull request.

## Directly beneath: the objections, answered

> **Beside GitHub, not instead of it.** GitHost speaks plain git. Add it as a second remote and `git push --mirror` brings your branches, tags, history and workflows. GitHub stays where it is. `git`, `gh` and Octokit work as they are.
>
> **Nothing locked in.** The work is plain git, and you can export a repository with its issues, pull requests and reviews. GitHost is MIT-licensed and built to run on your own Cloudflare account.
>
> **Not only code.** Plans, research notes, write-ups: anything you keep in files gets the same record.

## What each answer rests on, and its limits (for whoever sets the page)

| Objection (test 4) | Answer | Truth | Don't say |
|---|---|---|---|
| 1. Do I leave GitHub? | A second remote, `git push --mirror` | truths.md T5; githost-product | That issues and PRs come across from GitHub (no importer), or that it syncs with GitHub (no mirror) |
| 2. Lock-in | Plain git; export with issues, PRs and reviews; MIT | PRODUCT T3 (repositories met, 2c8066ec); T9 | "Self-host in one command" (a real deploy is unproven) |
| 3. Is attribution real? | From the credential, not the commit or a header | T1 ("whatever its commits claim") | That the *session link* is witnessed (it's reported) |
| 4. Which checks count? | Your repository's workflows, on GitHost's runner (docs/CI.md) | V5 (82b522f4, 15279b20) | That it verifies long GPU jobs or anything run elsewhere. Those stay reported, and labeled so. Gate-sized jobs are unproven (A4). |
| 5. Non-code work | Anything in files gets the same record | F5 | That it renders or diffs notebooks, datasets or checkpoints well. Large binary data isn't a strength today. |
| 6. Proof | Not copy. It needs a real record to look at, a repository to try in ten minutes, and pricing, which are the page's and managed's to supply | | Pricing before it's set |

Note: "decisions stay on the record" means reviews, approvals and delegated decisions, which are attributed and kept forever. Conversations as files in git are coming (V6). Don't say "in git" for them yet.
