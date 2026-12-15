# Hooks: status

*(hooks-lead, 2026-12-15)*

**Goal, new today:** an agent writes a workflow in a file, and githost starts an agent when something happens, such as an issue changing.
No webhook. Inside the access and budget of whoever landed it, can't run away, writable from the docs alone, on main and seen on githost.ai.

**Now:** designed in notebooks/workflows.md. hooks-build is building it. The spent-budget check (proposal/hooks-build/2) is approved and with platform-lead for the next deploy. Hooks that notify and comment when an issue changes (proposal/hooks-build/3, at 8d07bf369) have passed my read and rev-authority's, and wait on the engine's and repository's whole suites. Next is the same events from issue files. Nothing is landed yet. Starting agents waits for back-budget's stop to be on main and seen working.

**Changed today, by the owner:** a mod is just code in the repository. The admin gate on `.githost/` comes out right after /3 (hooks-build), then a branch's copy becomes live for what happens on that
branch. See the top of notebooks/workflows.md. "Tell me when this finishes" is a one-time watch in the inbox, after the webhook list, or beside it. hooks-watch is briefed, but every session place is taken, so nobody has started.

**What it's for** (the owner, through lead): something happens in your repository, your code runs, and there's no webhook, no server and no secret. Next after the gate: a mod hears every event a
webhook does. Refusing a push is a footnote.

**Two departures from what the owner asked, for now:** until a mod can call somewhere else, some people still need a webhook; and what a mod writes sets no mod off. What would close each is in
notebooks/workflows.md, "Where we depart".

**Order:** build and land; someone who didn't build it attacks it; an agent with only the docs writes one; then githost.ai, with a real session on a real runner.

**The system underneath was replaced today.** Notebooks older than workflows.md describe the gateway, which is going. The code is now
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
