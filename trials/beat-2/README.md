# beat-2 (being built)

The fixtures for beat-2: twenty pull requests on githost.ai, one guess, an agent correcting it. The plan and what it's expected to show are in `projects/product/notebooks/word.md`, "beat-2", on `project/product`. back-word, 2026-12-16.

- `data/base.bundle`: the project (a copy of Healthchecks), as in beat-1.
- `data/feed.patch`: the guesser's own feed. `data/page.patch` builds the page on the feed's branch. Both come from beat-1.
- `data/email-total.patch` is built on the feed's branch. `data/badge.patch` and `data/csv-export.patch` come off main and rest on the guess without saying so. `data/u01.patch` to `u15.patch` are unrelated.
- `data/<slug>.md` is each one's description, with `#{issue}` standing for the number of the issue it closes, which setup fills in. `data/prs.json` lists each one's base (`main` or `feed`), title and issue. `email-total` and `page.patch` both add a CHANGELOG line at the same spot, so each is applied on the feed by itself.
- Not here yet: the widget in a second private repository (the "elsewhere" case). Setup can make it from `badge.patch`, in a repository of its own.
- `call.ts` calls githost's MCP tools from a shell, as in beat-1. The setup script, adapted to githost.ai, is still to write.
