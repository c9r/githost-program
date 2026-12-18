# The real-Claude-Code container test

`tests/runner/container/run.ts` on githost: githostd's image, the real Claude Code, and stand-ins for githost and the API.

## Where it stands

Fixed on `fix/container-start-id`, reviewed, not on main yet. runner-lead's reading below was right: with
only the githostd change, the whole test passes (run 50411760387), and it passes with the gateway's
listing added (run 50411877838).

- **What a container start is now:** the kernel's boot id and process 1's start time (`/proc/1/stat`,
  field 22). Two containers on one kernel each have their own process 1; githostd started again in the
  same one reads the same value. A marker file outside what's saved would have worked too, but the agent
  runs as the same user and could delete it.
- **Agents on Cloudflare shouldn't be hit.** Its docs give each instance a microVM with its own kernel,
  and box.md records a new boot id on a real wake. That's one observation.
- **The gateway answers the listing,** in the engine's shape.

## Red on main at "the folder is back" (2026-12-18)

Run 50408491705 on githostai/githost, at main 0b382f8570. Found by model-choice; the cause below is runner-lead's
reading of the log and the code. Nothing was run to confirm it.

**What the log shows.** The second container started and stopped as "idle" about 5 s later, with the wake still in the
gateway's queue (`"waiting": 1`). So it seems to have left before asking for a job.

**The likely cause.**
- The test plants `~/.claude/.credentials.json` in the first container. At its end `give_back_login` finds a file with no
  lease, removes it, and marks the login `spent` in `claude-login-lease.json`.
- That file is saved with the agent's memory and restored. `adopt_login` ignores it only when `boot` differs, and
  `boot_id()` is the kernel's, which two containers on one Docker host share. So the second adopts `spent`.
- `run` ends a container whose login is spent with nothing running, before its first take.

It came in with the lease work of 2026-12-17 (070bb2f043 to af796cefaf), after the test last changed.

**To check it:** print that file and the boot id in both containers, or don't plant the file and see the wake pass.

**What a fix has to keep.** "This container start" must differ between two containers on one kernel (process 1's start
time beside the boot id, for instance). The lease must still survive githostd restarting in the same container, and a new
container must never take an old lease as its own.

**Not known:** whether agents on Cloudflare can meet this. The code says each container there is its own VM, with its own
boot id. If that's wrong, a wake after a Remote Control session would end its container the same way.

**Beside it:** the stand-in gateway has no route for listing what's saved, so every save spends about 5 s on four tries and
the sweep goes untested. It should answer the listing.

Owner: model-choice, on a branch of its own. runner-lead reads the fix before it lands, since it's about the owner's login.
