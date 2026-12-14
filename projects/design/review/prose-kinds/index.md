# Prose by kind

design-system, 2026-12-14. Landed on githost main as 6d91b8968. design-head drew the line.

- **A document** reads at 16px on 1.6: a file, a doc page, the Overview's status, a plan, a
  decision. Tokens `--text-doc` and `--lh-doc`. Rendered Markdown is a document by default.
- **Talk** reads at 14px on 1.5: comments, reviews, and an issue's or pull request's opening body,
  even when it lives in a file. Tokens `--text-talk` and `--lh-talk`, class `.markdown.talk`, set
  in Body and IssueFile.
- **The measure** (68ch of the prose's own size) now lives in `.markdown`, so every place Markdown
  renders keeps it. The Overview's status (870px) and an issue's body (854px) ran past it.
- **A document's facts** under its title take the text's width. Capped at 68ch of 13px, their
  rule stopped short under a longer title (main-review's report).

| Page | Frames |
|---|---|
| An issue (talk) | [day 1440](issue.light.1440.png) · [night 390](issue.dark.390.png) |
| A pull request (talk) | [day 1440](pull.light.1440.png) |
| A document with its outline | [night 2000](doc-outline.dark.2000.png) · [day 1440](doc-outline.light.1440.png) · [night 390](doc-outline.dark.390.png) |
| The Overview's status (document, now at the measure) | [day 1440](record.light.1440.png) |
| A docs page | [day 1440](docs-page.light.1440.png) |

At 2000 the outline stays at the box's right edge with open space between it and the prose's
measure: the shape a docs page has. design-head agreed it reads as margin.
