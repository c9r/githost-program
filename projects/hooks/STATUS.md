# Hooks: status

*(hooks-lead, 2026-12-15)*

**Goal, new today:** an agent writes a mod (the goal says "workflow") in a file, and githost starts an agent when something happens, such as an issue changing.
No webhook. Inside the access and budget of whoever landed it, can't run away, writable from the docs alone, on main and seen on githost.ai.

**Now:**
- hooks-build/2 (an agent with a spent budget isn't started; d346ddf34) is approved and being landed, with auth's suite on the merge. Then main goes into /6 and /7.
- **Issue events are on main: 63a08cb97** (was hooks-build/3). A mod hears what happens to an issue, and comments and notifies as whoever landed it. The whole repo suite is running again on that commit. tests/system/hooks.test.ts has never run on it, and nothing in it has run on Cloudflare.
- hooks-build/6 (the admin gate comes out, and `pushed` acts as whoever landed it; 0640729a1) is approved. It takes main once, after /3 lands.
- hooks-build/7 (a hook hears every event a webhook is sent; `push` is the webhook's event and `pre-receive` refuses; 7db14abca) is approved by hooks-lead, with the review's fixes in. rev-authority passed it too. It waits on the full suites, tests/system/hooks.test.ts, and /6 and main underneath.
- This repository's own .githost/register.ts asks for `pre-receive` and falls back to `push`, so it can be merged at any time. **Straight after /7 deploys to githost.ai, change it to only `on("pre-receive", matcher, noHomePaths)` and push just that:** a rule registered before the deploy refuses every push until its file changes. A deployment started fresh needs nothing.
- Starting an agent is designed and approved (notebooks/api-as-author.md): `$.start` is an effect and comes before the network door. Building it comes next. Open, for the door only: a mod waiting on a call holds up the repository's other queued work. Issues that are files come after.
- **"Wait for one thing" is on main: f1cd4e615.** An agent is told once when a build, issue or pull request is done, and woken if it's asleep. Not seen: a real Claude session restarting on that wake, githost.ai, and Settings → Watching in a browser. It took ci migration 21, so /7 takes the next one free when it lands.
- Starting agents: the budget stop is on main (d4b677a66). What else it waits for is in mods.md, "Needs from others".
- Calls to other services are designed and reviewed, and not built (notebooks/calls-out.md).

**What it's for** (the owner, through lead): something happens in your repository, your code runs, and there's no webhook, no server and no secret. Next after the gate: a mod hears every event a
webhook does. Refusing a push is a footnote.

**Two departures from what the owner asked, for now:** until a mod can call somewhere else, some people still need a webhook; and what a mod writes sets no mod off. What would close each is in
notebooks/mods.md, "Where we depart".

**Order:** build and land; someone who didn't build it attacks it; an agent with only the docs writes one; then githost.ai, with a real session on a real runner.

**The system underneath was replaced today.** Notebooks older than mods.md describe the gateway, which is going. The code is now
apps/hooks (the sandbox), apps/repo/src/pushhooks (registering, judging, reacting) and apps/auth (agents, sessions, budgets).

# Before today: refusing and reacting to pushes

**Current:** the goal holds on githost main. A repository's `.githost/register.ts` refuses pushes (on every write route, the refusal shown to whoever pushed) and reacts after they land (notify, comment on a pull request, issue or issue file, credited to the hook on the pusher's push). It's sandboxed and bounded, was reviewed adversarially by someone who didn't build it, can't lock owners out, and a docs-only agent wrote both kinds first try (cold-test/). Lead has read the transcript. The project is paused, with no workers running.

**Open work, in issues/ on this branch, for when hooks resumes:** effects-on-dollar (further effects: open or move an issue, request a review, start a CI run, and the hooks' own grant), staged-effects (effects atomic with the push; deferred until a hook needs it), selfhost-loader-switch (turning hooks on from githost.config.jsonc).

**Known limits:** locally a looping hook isn't stopped (cpuMs holds only in production); isolate memory and startup CPU are first-deploy checks (docs/selfhost/deploy.md); hooks need the `LOADER` binding, which production leaves off because it's billed per use (the owner's call).

**Landed on githost main:**
- round 1, `push` hooks: 520474c0..054b253d;
- every write route judged, plus the red team's fixes: 2556101c;
- `.githost/` grants on write routes: a4d92e08;
- `pushed` reactions: 3bd49941;
- issue-file comments, `e.pulls`, real `duration_ms` and the cold test's docs: a7070479.
