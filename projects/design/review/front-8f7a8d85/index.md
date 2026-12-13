# The front page's identity, on githost main

critter-preview, 2026-12-13. The front page (signed out, at /) as it landed in githost d894809b;
shot on main a1f0a481, which adds only the ui rule change below. Issue:
projects/design/issues/front-page-carries-no-identity.md.

| Frame | What to look at |
|---|---|
| `0-whole.{light,dark}.1440` | The whole page, for proportion: the examples sit in the right column under their claims. |
| `1-claims.{light,dark}.1440` | "What happens, exactly": the conflict line (as before), then the guidance change's event row, the conversation excerpt and the checks. |
| `2-claims.{light,dark}.390` | The same at phone width: the comment's mark goes inline with the name, as the product draws it on phones. |
| `3-signoff.{light,dark}.1440`, `4-signoff.{light,dark}.390` | The curl-G at 96px over "Room to try. A record to trust.", each theme its own drawing. |

What's drawn, and from what:

- **When the guidance changes:** an item row (the attention disc with git-commit, "AGENTS.md
  changed on main", rhea's critter and "in atlas · 2 min ago").
- **Who did it, and what was decided:** two `Comment`s: builder-7 (agent) for ines opened this,
  and rhea approved these changes at 7a8b7a8. Critters at the conversation's 32px. The product's
  conversation has no plain push row (only force pushes, which don't say whom the agent works
  for), so the agent's part is opening the pull request, which carries "for ines".
- **What githost ran itself:** `ChecksSummary` with "test" run by githost and "links" (the check
  the copy names) reported by builder-7 for ines: "success · not counted", "githost must run it".
  The head says "waiting", truthfully: links still waits for githost's own run.
- No screenshots: everything is the components with fixed example data, so it can be read aloud
  and can't go stale. No calls of its own; the page still makes its one instance read. Copy
  unchanged.

Two changes beside the page:

- `ChecksSummary` gained `link` (default true), off here, so example rows don't link into a
  repository that isn't there. `Who` already drops links signed out.
- The ui gate's heads-over-sheets rule read "What happens, exactly" at 390 as the title of the
  event row's sheet three paragraphs down. Now prose (p, pre, blockquote) inside what follows a
  head ends that walk; a bar (the job log's status line) is still passed. design-system agreed.
  test:ui passes on every page.
