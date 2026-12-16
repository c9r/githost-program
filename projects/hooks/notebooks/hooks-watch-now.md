# hooks-watch: where I am

*(The designs are in watch.md and api-as-author.md.)*

*(Updated by hooks-watch, December 15, evening.)*

**1. "Wait for one thing": on main (f1cd4e615).** The Settings → Watching fix landed (63ffeb77). **Issue files: `proposal/hooks-watch/5`, one commit on main (10dd62544).** An issue file's number can now be watched. It's closed when its `state:` reaches its folder's closed value. The default value is `done`, not `closed`; the first test wrote "closed" and failed for that reason. Nobody is named as closing it. A file's number as a pull request is a 422. The docs and CHANGELOG are updated. The suites that bear on it (typecheck, repo 1–3, check:workers, parity, watch-wakes) are running through away.ts; hooks-lead reviews it after they pass.

**The "CLAUDE.md changed" notice on githost/program (5fd02d7) was right.** Main was force-moved from eaafabbd to 5fd02d7a, two copies of the same merge with different histories. The move lost lead's f0ca02fa, the `decisions/` line in CLAUDE.md. I told lead and the people who reported the notice. Path watches have no bug here.

**3. `$.start`: begun, on `proposal/hooks-watch/4`** (on top of /2). Done there: `{ start: "owner/agent" }` in a matcher, `$.start({goal?, message})`, and the checks on both. The name must be the agent's whole login, since a short one is nobody's. A run that asks for a start says githost doesn't do it yet. Next: the repository's own message, `pushhooks/start`, and then auth's side, which can now be built on main. Section 1 of api-as-author.md, with what I settled at its end. It starts with the repository's half. I also take from the reviews:
- only a `writer`'s act starts an agent: never a mod's, a stranger's or a `limited` one's;
- the first message says whose words it carries when they aren't the actor's, and "brought" for anything that came by git;
- a start that waited is checked again, live, when it's retried.
