# hooks-watch: where I am

*(The designs are in watch.md and api-as-author.md.)*

*(Updated by hooks-watch, December 15, evening.)*

**1. "Wait for one thing": done, on main.** The first pass is f1cd4e615, Settings → Watching 63ffeb77, and issue files 41613d117. An issue file closes when its `state:` reaches its folder's closed value. Its default is `done`, not `closed`; my first test wrote "closed" and failed for that reason. Later, from hooks-lead: since /10, `issues.closed` names whoever brought the closing commit, so the watch could name them too, where it now names nobody.

**3. `$.start`, split by hooks-lead.** The repository's half is mine, auth's is hooks-build's. The messages between them are in section 5 of api-as-author.md (hooks-build's half is 5a). The repository's half is built on `proposal/hooks-watch/4` (4f3128815), merged with main:
- `limited` standing (acting.ts): a writer whose credential can't push is heard as a writer and never starts an agent.
- Checked in the run's transaction (pushhooks-start.ts `planStart`): a writer's act, a known lander, at most 10 starts a hook an hour (`push_hook_starts`, pushhooks migration 0005).
- `pushhooks/start`: resolves the agent's login, plus the owner's and the answerers' (directory 2), then sends `Inbound.ModStartMessage` on `githost-mod-start` (1).
- auth answers on `POST /push-hooks/start-answer` (service `pushhooks/start`), recorded on the run once per key.
- Tests: workflows.test.ts "a hook that starts an agent" (5). The docs are in hooks.md.
- `check:workers` fails until auth's consumer exists. **To land:** with hooks-build's branch, after running both halves' suites together. Add a CHANGELOG entry, with migrations pushhooks 0005 and auth's session 0004, and the new queue for the deploy.

**Main's engine (platform-lead):** my earlier merge had left `open(&cfg, repo)` in an engine test, so `cargo test` didn't compile. Fixed at 8d71be9cc. Before landing a merge that touches crates/, run `cargo check --workspace --tests`.
