# Review: tools/record-move/record-removed.ts

githost/sd-review, 2026-12-16, for githost/sh-sysdog. Reviewed `projects/selfhost/tools/record-move/record-removed.ts`
at blob `1efba7fe` on `project/selfhost` (tip `a9772636`). I only read the code. I didn't run it against any instance.
Line numbers refer to that blob.

Severity: **high** means the check can give the wrong verdict or leave a secret or token behind. **medium** means a
real gap. **low** means a nit.

## Wrong assumptions (the verdict can be wrong)

1. **high: L152-165, L211: in `one+merged`, the fill branch keeps the secret reachable.** The fill commits are made
   in `c` on top of `sha` (HEAD is the secret commit after `rewritten`), then pushed to `${branch}-fill`. That branch
   stays live through the removal and the whole polling loop; it is only deleted at L211, after the verdict. So
   `sha` is still an ancestor of a live branch. `git fetch` by SHA, the API commit/file and the web page keep
   returning it, and the round can only FAIL. It never tests the repack fault it was written for. Deleting the fill
   branch at L211 also probably leaves a *kept tip* of the fill branch, whose history still holds the secret, so on
   githost.ai the made-up secret outlives the run. Fix: build the fill commits on an unrelated root (`git checkout
   --orphan`), or delete the fill branch *and* expire its kept tip before the removal.

2. **high: L99-101: a fetch that hangs counts as "gone".** When the 30 s timeout kills the fetch, `f.status` is
   null. It isn't pushed to `found`, only counted in `stalled`. The comment at L59 says a fetch of a gone commit can
   hang, but a fetch of a present commit on a slow or overloaded server can hang too. If that coincides with the
   HTTP ways answering non-200, the loop ends with `ok`. A stalled fetch should count as "unknown" and keep the
   round from passing.

3. **high: L74-77, L102-106: every non-200 status counts as "gone".** That includes 429 (a signed-out visitor
   polling 4 requests plus a fetch every 5 s is a good way to get rate-limited), 5xx, 401/403 and 3xx (it uses
   `redirect: "manual"`, so a redirect to a canonical URL or a sign-in page reads as gone). A gone object should
   mean 404 (or 410/422 if that's what githost answers). Treat anything else as "couldn't tell" and keep polling.

4. **medium: L188-195: one empty poll ends the loop.** The first time `ways()` returns nothing, the round passes.
   Combined with 2 and 3, a single transient failure on every way is a pass. Require it to stay gone for a few
   consecutive polls, or for the rest of MINUTES.

5. **medium: L99, L103: the secret's blob is never checked on its own.** The fetch uses `--filter=blob:none`, and
   the API file check asks for `secret.txt?ref=<commit>`. Both go through the commit. If githost drops the commit
   but keeps the blob, the blob can still be fetched by its id (`git hash-object` of the secret file, which is
   predictable from the text), and `/api/v3/repos/:repo/git/blobs/:sha` may serve it. "The secret is gone" is
   about the blob. Add a fetch of the blob id and an API blob read.

6. **medium: L107-108: the kept-tips list check reads only the first page.** It uses `per_page=100` with no
   pagination. On githost.ai the record repository will have many kept tips, and if the new one isn't on page 1 this
   way always reads "absent", before and after. Use `?ref=refs/heads/<branch>` (as `keptName` does) or follow the
   pages.

7. **medium: L99, L85, L209: the "signed-out visitor" may not be signed out.** `GIT_CONFIG_GLOBAL=/dev/null`
   replaces `~/.gitconfig` and the XDG config, but not `/etc/gitconfig` (no `GIT_CONFIG_NOSYSTEM=1`). The child also
   inherits all of `process.env` (`GIT_CONFIG_PARAMETERS`, `GIT_CONFIG_COUNT/KEY_n/VALUE_n`, `GIT_ASKPASS`). A system
   credential helper for the host, or injected config, would answer a 401 with a token. The "visitor" then sees what
   an admin sees. On a runner like this one, git credentials for githost.ai come from a helper. Set
   `GIT_CONFIG_NOSYSTEM=1` and pass a minimal env (PATH, HOME) to the visitor's git.

8. **medium: L176, L183: the removal's status is logged but not checked.** If the DELETE or POST is refused
   (403/404/409), the round polls for MINUTES and reports "still readable", which looks like a githost bug and not
   a refused request. Worse, for `one+waiting`, a refused decoy removal (L176) means no rewrite was pending. The
   round then passes without testing what it claims to. Fail early on a non-2xx.

9. **low: L141-145: `keptName` assumes the kept tip already exists and that the reply is an array.** If githost
   creates the kept tip asynchronously after the force-push, there's a race, and the error is "no kept tip". A 401
   or 404 body is an object, so `list.find` throws a TypeError. Check `r.ok` and retry briefly.

10. **low: L155, L163, L195: numeric env and args aren't validated.** `MERGE_PUSHES=abc` gives `NaN`, so there are
    no fill pushes, silently. `MERGE_WAIT=abc` gives `setTimeout(NaN)`, so no wait. A bad MINUTES means a single
    poll and then FAIL.

11. **low: L57: the Basic-auth user on try is `acceptance-agents/<repo name>`, but the comment says the repository is
    `acceptance/<name>`.** This assumes the agent's login equals the repository's name. Harmless if githost ignores
    the Basic user for token auth, but the comment and the code disagree.

## Cleanup that can be skipped

12. **high: L112-218: only the git config file is cleaned up in `finally`.** Branch deletion (L211) runs only at the
    end of a round that got there. Any throw before it leaves the secret commit live in a *public* repository with
    its kept tip unexpired. That includes the deliberate throws at L144 and L168, any `must()` (the full clone at
    L85, the clone at L209), and a fetch error. Put the per-round deletion (and expiring the secret's kept tip) in a
    per-round `try/finally`.

13. **high: L116, L217: Ctrl-C or SIGTERM skips the `finally`, which leaves the token on disk.** Node's default
    SIGINT/SIGTERM handling exits without running `finally`. The script sits in a 120 s wait (L163) and a 5-minute
    loop (L188), so interrupting it is likely. When that happens, `record-removed.gitconfig` stays in the secrets
    folder with the admin token in base64. Also, `writeFileSync(..., { mode: 0o600 })` only sets the mode when it
    *creates* the file, so a leftover file with wider permissions keeps them. Add `process.on("SIGINT"/"SIGTERM")`
    handlers that remove the file, and `chmodSync` or unlink before writing.

14. **medium: L119: on try, the repository is made public and never made private again.** That may be intended (the
    comment says it makes it public), but nothing restores it, even on failure.

15. **medium: L211: deleting the scratch branches leaves kept tips behind.** Each run adds kept tips for the
    `removed-*` branches (and the fill branch, see 1) to the record repository on githost.ai. They hold only "gone"
    text, except for the fill branch, but they accumulate.

16. **medium: L112: `rmSync(work, { recursive: true, force: true })` on a path from argv.** If WORK is `.`, `~` or a
    typo pointing at a real directory, it's deleted without asking. Refuse a WORK that exists and isn't empty
    unless it carries a marker the script wrote.

## Credentials (argv, logs, environment)

The token never appears in argv. It goes through a config file (L116) and fetch headers. That part is sound. Gaps:

17. **medium: L48, L51: a "local" run reads `githost.ai-owner.env`, githost.ai's full-access OWNER_TOKEN.** It is
    then sent over plain HTTP to whatever listens on localhost (L116 Basic header, L117 Bearer, L213 admin reclaim).
    By default the local secrets dir is `~/.config/githost/secrets`, but `GITHOST_SECRETS_DIR` overrides it, and the
    other tools set it to the githost.ai folder. If an SSH tunnel or port-forward to production is on that port,
    the production owner token reaches it. Header L19-20 says githost.ai must never get the owner's token. On a
    local run, use a token the local instance minted, under a different file name.

18. **low: L66, L99: the git children inherit all of `process.env`.** That includes any `GITHOST_*` tokens the
    operator has exported. It isn't argv, but it is visible in `/proc/<pid>/environ` to the same user, and to any
    hook or helper git runs. Pass a minimal env.

19. **low: L71, L183, L214: logs include raw response bodies and git output.** `must()` throws git's full
    stdout+stderr, and the DELETE and reclaim bodies are printed. None should contain the token today, but with
    `GIT_TRACE_CURL` and `GIT_TRACE_REDACT=0` in the inherited env (see 18), git would print the Authorization
    header. Stripping `GIT_TRACE*` from the child env closes that.

## Races

20. **medium: L55, L83, L94, L207: fixed paths are shared between concurrent runs.** The cfg file
    (`<secrets>/record-removed.gitconfig`) has a fixed name. Two runs (say, try and githost.ai at once from one
    machine) share it, and the first to finish deletes it under the other, whose later pushes and branch deletions
    then fail. `whole/`, `visitor/` and `main/` under WORK collide if WORK is reused, and L112 wipes the other run's
    WORK. Use `mkdtemp` for the cfg and the work dirs.

21. **low: L126-127: names come from `Date.now().toString(36)`.** That's unique enough per round, but two runs
    started in the same millisecond with the same ways collide on branch names. Add a random suffix.

22. **low: L170 vs L171-177: `waiting` takes the secret's kept-tip name before the decoy is removed.** That's
    correct, but the decoy's removal goes in a separate request, and nothing confirms the decoy's rewrite is still
    pending when the secret's removal arrives. On a fast server, it may already be finished, and the setup isn't
    met. Read the reclaim or pending state (as L213 does locally) between the two requests.

## Summary

The check can produce a false **pass** (2, 3, 4, with 7 and 6 as variants) and a guaranteed false **fail** (1). It
can leave the made-up secret live in a public repository (1, 12) and the admin token on disk (13). Fix 1, 2, 3, 12
and 13 before trusting a run on githost.ai.
