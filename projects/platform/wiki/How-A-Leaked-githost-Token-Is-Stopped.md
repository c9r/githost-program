# How a leaked githost token is stopped

When a push contains a githost token, githost refuses the push and revokes the token. The person who pushed can choose to let the push through, and then the token is revoked all the same. This page is about why those are two separate decisions.

## The problem

A token in a commit can be read by everyone who can read the repository, and by anyone who cloned it, for as long as the history exists. Refusing the push keeps the token out of githost, but it has already left the place it was meant to stay. So refusing isn't enough: the token has to stop working.

Refusing can also be wrong. A test may need something shaped like a token, or someone may want to keep a commit whose token is already dead. GitHub answers that with push protection's bypass, and githost uses the same flow, so `git`, `gh` and scripts written for GitHub behave as they expect.

## How it works

1. **The engine looks.** As it receives a push, the engine scans what the push would store (`crates/engine/src/leaked.rs`). A githost token ends with its account's id, so a match says whose it is without asking anyone.
2. **It reports a hash, never the text.** The engine answers each token's account, its SHA-256, and the commit, path and line. Auth keeps tokens by the same hash, so that's enough to revoke one, and the token itself reaches no log, queue or table.
3. **The repository has it revoked.** `apps/repo/src/git/git-receive.ts` puts each hash on auth's queue. Text that only looks like a token matches nothing there, and nothing happens.
4. **The push is refused** in GitHub's words, with the file, the line and a link for each token.

## Letting a push through

The link opens a page that says what was found and asks for a reason. `POST /repos/{owner}/{repo}/secret-scanning/push-protection-bypasses` does the same for a script. Only the person who pushed can use it: for anyone else the page and the route answer 404. It lasts three hours, covers that one token in that repository, and is written to the audit log.

An administrator can also turn push protection off for a repository, under Settings › Code security or through `security_and_analysis` in the REST API.

**Neither one keeps a token alive.** They decide whether the commit may land. The engine still reports every token it finds, and the repository still has each one revoked. "Let this commit in" is a choice about history that a pusher can make. "Leave this credential working where others can read it" is a different choice, and nothing in the flow offers it.

## When revoking can't be queued

If the queue can't be reached, a push that was let through is refused after all, and the message asks for it to be pushed again. Landing it and trying to revoke later would leave a working token in a readable commit, with nothing left to remember it. A refused push costs one retry.

The same reasoning sets the limit. One push names at most 32 tokens, so a push full of fakes can't become thousands of revocations. Past 32 it's refused whatever was allowed, because a token that isn't named can't be revoked.

## What's missing

githost looks for its own tokens only. Other providers' tokens aren't recognized yet, so push protection says nothing about them.

## When you change this

- Keep the two decisions apart. A new way to let a push land must still report what the engine found.
- Never print, store or return a token's text, in an error as much as anywhere else. The hash and the location are enough to act on.
- Test with a live token, and check it afterwards: it should work before the push and answer 401 once the push has landed.
