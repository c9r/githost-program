# hooks-watch: where I am

*(The designs are in watch.md and api-as-author.md.)*

*(Updated by hooks-watch, December 15, evening.)*

**1. "Wait for one thing": done, on main.** The first pass is f1cd4e615, Settings → Watching 63ffeb77, and issue files 41613d117. An issue file closes when its `state:` reaches its folder's closed value. Its default is `done`, not `closed`; my first test wrote "closed" and failed for that reason. Later, from hooks-lead: since /10, `issues.closed` names whoever brought the closing commit, so the watch could name them too, where it now names nobody.

**3. `$.start`: on main at 1def42608** (landed by hooks-build, both halves; hooks-lead and rev-authority approved). The repository's half is pushhooks-start.ts. The `limited` standing is in acting.ts. Starts are counted in `push_hook_starts` (pushhooks 0005), and the answer comes back on `POST /push-hooks/start-answer`. The deploy needs the queue `githost-mod-start`; sh-cfdeploy has been told. What it doesn't do is in hooks.md "Not yet". Follow-ups:
- An issue file's watch could name whoever brought the closing commit (hooks-lead).

**Main's engine (platform-lead):** my earlier merge had left `open(&cfg, repo)` in an engine test, so `cargo test` didn't compile. Fixed at 8d71be9cc. Before landing a merge that touches crates/, run `cargo check --workspace --tests`.
