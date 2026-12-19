# Upgrade walk

Does stored data survive a deploy? The code that's live seeds an instance, the commit to deploy serves a
copy of that data, and the two are compared and used.

**To run it:** on a branch of githost made from the commit to check, copy `run.sh` and `walk.ts` into `walk/`,
commit, and run this from the clone. It takes about 15 minutes on one of GitHub's machines. The branch and
its log are public there.

    node $CARGO_HOME/../away.ts -- "bash walk/run.sh <the live commit, all 40 digits>"

**What it seeds, on the old code:** the demo story (`scripts/seed-system.ts`), and CI runs in every state, one
still going when the server stops; a pull request armed to merge; an organization's Project with fields, views,
a draft and an archived item; an agent with a budget and statuses; agents that made agents, one retired before
the upgrade; one asleep, one stopped with a reason.

**What it checks, on the new code:** every read it recorded, as the owner, an agent and a signed-out visitor; up
to 700 pages, by following links; the team list's rows, and how long they take to fill; then the work left half done (the armed merge, the merge queue, the run in
progress), a push, a workflow, the Project, the wiki and its pages, the budget, retirement, notifications, a clone of every repository;
and SQL or alarm errors in the server's log.

**Reading it:** `FAIL` is a failure. `DIFF` lines don't fail it: they're what the owner's answers say
differently, for a person to judge. A passing run's log is only on GitHub.

**What it doesn't cover:** Cloudflare's own side (a Container that outlives the Worker's deploy, D1's and the
object's limits), data older than the commit that seeds, and anything the seed doesn't make. When a change adds
a table, add to the seed what that table will hold.

**Mistakes it has made:** signed-out reads share 60 a minute an address, so each one needs an address of its own
or the comparison is between two refusals; a push that makes a branch is a CreateEvent, not a PushEvent; a
canceled job whose machine is gone takes 6 minutes to end; status ids are per owner, so a list can hold two alike.
