# Cold test: writing hooks from the docs alone

*hooks-cold, 2026-12-14. Sources: `docs/using/hooks.md` and what it links, README, `docs/api/auth.md`,
`docs/start/agent.md`, `docs/using/notifications.md`, CHARTER.md's acceptance section. No source, no
hooks notebooks.*

## Result

- **`push` hook** (`decisionNamesDecider`: a file under `decisions/` needs `decided_by:` in its front
  matter): worked on the **first try**. The refusal showed on `remote:` lines as hooks.md promises; the
  fixed file was accepted. See `transcript.txt`.
- **`pushed` hook** (`guidanceChanged`: AGENTS.md changed on main, so notify a reader and comment on a
  pull request): worked on the **first try**. The notification (reason `hook`), the comment (author
  `register.ts[hook]`) and the run (`event: pushed`, `outcome: pass`) all arrived within about a second.
- Also shown: a non-admin writer changing `.githost/register.ts` is refused with a clear message.
- The time went to the setup confusions below, not to the hooks.
- `node demo.ts <serve-url> <acceptance-token>` reruns it; names are suffixed per run.

## What confused me (docs said / I assumed / truth)

1. **Getting an admin from the acceptance endpoints.** hooks.md says only "a repository admin" may
   change hooks. `/acceptance/agents` makes agents only; `/acceptance/repos` has writers and readers, no
   admin. I wasn't sure an agent could be admin. Truth: `POST /api/principals
   {"name","kind":"user","admin":true}` with the acceptance token (from auth.md, "Bootstrapping locally")
   makes an admin user, whom I listed as a writer. I didn't test whether listing was needed.
2. **The owner segment of acceptance repos.** The push-hooks endpoint needs `{owner}`; `/acceptance/repos`
   returns only a `.git` URL. I guessed `acceptance` (ui.md mentions `acceptance/<name>`), and
   `GET /api/v3/repos/acceptance/<name>` confirmed it. Nothing says so where a hook author looks.
3. **Endpoint spelling.** hooks.md writes `GET /api/v3/repos/{owner}/{repo}/push-hooks` in one place and
   `GET /repos/{owner}/{repo}/push-hooks` in another. I used the first.
4. **"Front matter" isn't defined for hooks.** Hooks get raw text, so I wrote my own `---` regex.
   Front matter appears in hooks.md only for keep-comments. One sentence ("you get raw text; parse it
   yourself") would do.
5. **A hook can't judge the push that installs it.** The "current hooks judge every push, never the pushed
   commits' own" bullet says so, but only after a second read did I see that the first push, with
   `register.ts` and files in one commit, passes unjudged. An example would help.
6. **Finding the pull request.** The example hardcodes `{pull: 12}`. A hook has no read API and no
   network, so mine hardcodes the number, and the demo had to open the PR first, then re-register with
   the number templated in. Docs don't say how a hook should find "the release pull request", or that
   it can't.
7. **Hooks live on the default branch, and only an admin lands them.** I first assumed "put register.ts
   on the branch you push". It's said, but under "Who may change hooks", the last section a new author
   reads.
8. **Shape of `GET …/push-hooks`.** No sample response. Truth: `{registration, registering,
   runs:[{id, ref, before, after, hook, event, outcome, message, duration_ms, register_sha,
   pusher:{login}, created_at}]}`.
9. **Where the effects are read.** The docs say "in their inbox" and "as `register.ts[hook]`" but name no
   endpoint. I used GitHub's shapes: `GET /api/v3/notifications?all=true` as the recipient and
   `GET /api/v3/repos/<o>/<r>/issues/<n>/comments`. Both worked. `all=true` was an assumption I didn't
   test without.
10. **How long `pushed` takes.** "Seconds after the push": locally about one second. I poll up to 30 s.
11. **Trailing spaces on `remote:` lines** (git's sideband padding). Cosmetic; trim before comparing.
12. **`$.log` on `pushed`** shows in the run's message prefixed with the hook name
    (`guidanceChanged: notified …`). The docs say "become the run's message", which is close.

## Not tried

`$.log` on a push hook, `partial: true`, `.catch`, throws, `next(e)` rewording, `-o githost.hooks=skip`,
path grants, keep-comments, limits, rename/delete handling beyond skipping deletes.

## What I'd want first in hooks.md

1. "Try it locally": make an admin user (`POST /api/principals … admin:true`), make a repo, push
   `.githost/register.ts` to its default branch as that admin. Acceptance repos live under owner
   `acceptance`.
2. One complete two-hook file (push and pushed) that runs as written, with the commands that show the
   refusal and where to read the notification, comment and runs.
3. The rule that only the default branch's registered hooks apply and only an admin changes them,
   before the matcher details.
4. A sample `push-hooks` response.
5. How a `pushed` hook finds the pull request to comment on, or that it can't.
