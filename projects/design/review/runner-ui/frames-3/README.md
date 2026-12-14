# runner-ui frames 3 (2026-12-14, runner-ui): role and reported use

githost proposal/runner-ui/2, reseeded. builder-7 now works in a role read from a program repository
(`acceptance/program`, `roles/builder.md`), and its plugin has reported five turns in each of its
last two sessions.

- `session-live.*`: the facts strip adds **Role** ("builder from acceptance/program@58ec209", the
  sha linking the role's file at that commit) and **Reported use** ("2.2 M tokens in, 14 k out over
  5 turns"; hover for requests by model). State adds the harness's activity: "· working since…".
  "In" counts everything the model read (fresh, cache writes, cache reads), as a bill would.
- `agent-sessions.*`: the card adds "Reported use" across all of the agent's sessions. Its budget,
  spent and headroom go on the line below it once budgets land.
- These frames were shot before a seed fix: "working since 1 h ago" should read "9 min ago".

Built but not yet shown (the server half hasn't landed): "Resumed from <session>" in the strip, and a
"Started fresh." Flash (attention) when a resume fell back, with fresh_why. Exhausted and Fund wait
for the budget fields.
