# Commits recovered from saved folders

Commits that were in nobody's branch. Each was compared with githost main `77c435aeb0` by reading the code (2026-12-18);
none was run. Those worth having now have a branch, named here, so their owners can pick them up.

## To land

| Branch | What it does, and what main has | Fits main | Sent to |
|---|---|---|---|
| `fix/markdown-end-margin` | A comment or message ends at its text, without 16px of empty space below it | replaced | done: ui-green fixed it on main in `a488c345b4`, which replaces this branch. Settled by reading main, not by looking at a page |
| `feat/session-page-folds` | A session's page folds long messages, and folds a run of what the agent heard into one row with a count, so its own words and acts are what you read. Main shows every one in full. It holds an older copy of the margin fix too, so main's content.css wins in the merge | yes | to land: agent-page, after the grant page |
| `feat/transcript-adapters` | Transcripts are read by an adapter chosen by the session's harness. Main reads Claude Code's only, which is the only harness it runs, so this is worth having when a second one comes. On top of the branch above | yes | not now: githost runs one harness, so nobody gains anything by it yet. The branch stays, and is worth landing with a second harness |
| `feat/repository-activity-page` | The ref log becomes the repository's Activity page at `/<owner>/<repo>/activity`, GitHub's name and address, with branches and tags by default. Main has the page as the ref log at `/log`, and Activity only over REST | replaced | done: repo-pages landed the Activity page on main in `3b33e0a035`, which supersedes this branch. By reading main, not yet used in a browser |
| `feat/deployments-whole-commit-id` | The last piece of Deployments (branches.md 7): a self-hosted deploy is recorded under its whole commit id, which GitHub's Deployments filter by. Main has no Deployments | conflicts in 1 file | parity-land, with branches.md 7; it replaces proposal/plat-deployments/1 and /2 |
| `fix/selfhost-ref-stop` | Stopping `pnpm selfhost --ref` stops the deploy it started. Nothing on main passes the signal on | yes | to land: selfhost-lead, once a `--ref` deploy that asks a question in the terminal is shown not to hang, since the run it hands over to has a process group of its own |
| `fix/selfhost-only-step-name` | With `--only`, the build step names the one Worker it builds. Main says "Build every Worker" | yes | to land: selfhost-lead, with the branch above |
| `feat/codespace-tunnel-trial` | A way to try `gh codespace ssh` and `cp` against githostd on one machine, with the tunnel it needs (branches.md 2) | yes | platform-head, to judge with branches.md 2: `gh codespace ssh` and `cp` are platform's, and the ports in progress may already cover it |
| `docs/status-words` | The docs and README say what a status is instead of "where the work stands", and say what a grant allows now. Main still has the old words in several places | yes, rebuilt | to land: brand-lead, who rebuilt it on main as `04939d9e08`, which replaces `c22c47d574` and proposal/brand-lead/plain-status |

## On main

| Commit | Where |
|---|---|
| `f1ecbbcf22` a refused push says why on git's own line | `reasonOf` in pushhooks-judge.ts |
| `63261ceb89` a clone served from the base pack alone | `baseAlone` in cover-ops.ts |
| `86d6e77f4c` a new Claude login restarts githostd's sessions on it | runner.rs and claude_login.rs in githostd |
| `9b9c75b779` a quote whose author is gone says "someone" | the plugin's register.ts |
| `dac8110116` an agent's browser sign-in says why it was refused | `agent_code` in auth's service.ts and browser-signin.ts |
| `aafdf8981d` the image check holds only crate-built images to cargo's rules | tests/selfhost/run.ts |
| `407292dc06` a new branch's overlaps are measured from where it left the default branch | overlap-ops.ts, which measures the same thing with one engine read |
| `5feb8a80d7` a running agent container keeps its way out across an engine deploy | fixed another way in `54ecc6a9fd`. This commit took the deploy to have dropped the container's settings; the cause was a newly required one that older containers lacked |
| `0a0e708c4d` a devcontainer can't set what githostd depends on (a merge) | `may_set` and `launch_env` in devcontainer.rs |
| program `2087763c33`, `acdce7a91d` words in the role guides | roles/ on program main |

## Not wanted

| Commit | Why |
|---|---|
| `c63bc4d983`, `95d80bef58` test limits for Standing's "I'm caught up" | The page they measure is gone |
| `bf039185ee` one Save for the Claude key and the Remote Control sign-in (a draft) | Both are becoming Codespaces secrets, which have their own page |
| `67ed21382e`, `a621378789` previews of a front page draft | Previews of words for a front page that has since been finished differently |
| `cb948550a4` a probe of how many job containers run at once | A measurement, marked not for main |
| `1ca50a1773` a test's wording of a refused grant | Main no longer refuses a grant for passing its maker's, so nothing says those words |
| `43b52ab4bc` frames of Projects design fixes | Pictures for a review, marked throwaway |
| program `4e028e53e` a merge of the decision files | Decision files are gone; removals.md has the reason |
| program `90c6168e9b` pictures of five githost.ai pages | A record of one day's pages, since changed |

## In branches that have rows of their own

- `a04e09bf61`, `9e6dbde4b3`, `9260810441` and `d4c4ab7dc1` merge `proposal/door/2` (on main since, by way of design's landing), `proposal/ink/4` and the words now in `docs/status-words`.
- `hooks-watch-workflow-spend.diff`, what a workflow's rules spent on its Actions page, is branches.md 15. Main still has the component and shows it nowhere.
- `742eb4012d` merges `proposal/back-page/35`, whose commits are also in back-page 28 to 34.
