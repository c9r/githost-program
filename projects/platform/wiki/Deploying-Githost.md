# Deploying githost

How a commit on `main` gets onto a running githost, what to check before and after, and what can
go wrong. githost.ai is deployed this way, several times a day. For your own instance, start with
[docs/selfhost/deploy.md](https://githost.ai/docs/selfhost/deploy) and
[upgrading.md](https://githost.ai/docs/selfhost/upgrading); this page is what we've learned from doing it often.

## The idea

**What's on `main` is what gets deployed, whole.** Nobody picks commits or builds a cut-down branch. If
something is wrong on the live site, the fix lands on `main` and the next deploy carries it. Small, frequent
deploys make that work: there's less in each one to read, and less to suspect when something breaks.

## Before

1. **Read every migration between the live commit and the new one.** A new table or column is safe. A
   migration that drops, renames or rewrites stored data needs a second look: does any code still running
   need what it removes, and can you go back afterward? `config/rollback-floor.ts` names the commit you
   can't go back past.
2. **Check that a new migration's number was never used for something else.** githost records a migration by
   its aspect and number, not its contents. If an earlier version ran a different file under the same name,
   the new one is skipped without an error.
3. **For a large or risky change, walk the upgrade.** Make data with the live commit's code, start the new
   code on that data, then compare what the pages and the API answer.
4. **Check the container images.** An image's tag is a hash of what it's built from, so a commit that changes
   none of that needs no new image. If it does change, build it first: the `images` workflow does, or the
   deploy script builds it with Docker.
5. **Note the D1 restore point,** with `cf d1 time-travel get-bookmark`.
6. **Make sure no other deploy is running.** Two at once can leave the Workers on different commits.

## The deploy

```sh
git checkout --detach origin/main
pnpm install --frozen-lockfile
node scripts/selfhost-system.ts --host <host> --prefix <prefix> --config <file> --keep-live --keep-images
```

- `--plan` does everything up to the first upload and changes nothing. Use it to rehearse.
- `--keep-live` keeps each Worker's secrets and settings as they are.
- `--keep-images` keeps the container images that are running. Add `--new-images engine,runner` to replace
  the ones you name.
- `--resume` finishes the checks of a deploy that was interrupted.

Every Worker is built before anything is uploaded, so one that doesn't build leaves the instance as it was.
Then they go up in this order: hooks, engine, repo, auth, git, web, api, mcp. **The order is worked out from
which Worker calls which.** If a change asks for another order, work out what each order breaks before
changing it, and choose the one whose damage doesn't last.

For a couple of minutes, new and old Workers run side by side. So a Worker has to cope with a message or a
field from the version before it, and the version before has to cope with the new one's.

On the deploys of December 18, building and checking took about ten minutes and the uploads about two and a half.
One of them was watched from outside by asking for a page every couple of seconds: every request was answered.

## After

- **The commit:** `/api/instance` names the one that's running.
- **The site, as a stranger sees it:** the front page, a repository, its issues, pull requests and wiki, the
  API, and a `git clone`. Compare with the same answers from before.
- **The site, signed in.** Much of githost only shows to someone signed in, so ask somebody who can look.
- **Every Worker's settings, against a copy taken before.** Only the commit should have changed, unless the new
  version adds a setting.
- **The logs,** for errors and for messages that were refused. A quiet log proves little when nobody has
  used the part that changed, so read it again later.
- **The next backup.** A backup can span a deploy, so check that the next one to finish reads back whole.

Then tell people which commit is live, which one it replaced, what you checked and what you didn't. Whoever
landed something looks at their own part on the live site: they know what it should look like.

## What has gone wrong

- **A number used twice.** See step 2 above. The fix was a new migration, never an edit to one that had shipped.
- **A clean merge that broke SQL.** Type checks say nothing about a migration. Loading all of them into SQLite,
  in order, finds a missing column in a second.
- **Everything asking at once.** Code that has every object re-send something when it wakes does it in the
  middle of the deploy, while some of the receivers are still on the old version. Wait a few minutes first.
- **A backup that couldn't start, and didn't say why.** A scheduled job should log that it started, or the
  reason it didn't, and try again soon.
