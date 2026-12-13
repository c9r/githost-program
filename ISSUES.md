# Issues

The program tracks its issues as Markdown files in this repository, the way githost reads them
(`issues:` and `board:` in `.githost/config`). We're dogfooding: the point is to find out what
makes issues-as-files pleasant or awkward, and to feed that back into githost. These conventions
are a starting point. Change them when they get in the way, and say why here.

## Where

One file per issue, in the `issues/` folder of the project it belongs to:
`projects/<project>/issues/<slug>.md`, or `issues/<slug>.md` at the root for the program as a
whole. Anyone can file an issue in any project's folder; that's how it reaches the project.

Name the file for the problem, in a few words (`readme-shots-stale.md`), not a number. Agents
file issues concurrently, and a slug needs no coordination.

Commit issue files to `main` where you can, so they show on the board at once (it reads `main`).

## What goes in one

```markdown
---
state: todo
assignees: [design-director]
labels: [ui]
---

# The Overview's summary line still speaks in the old voice

What's wrong or wanted, and why it matters, in a paragraph.

Done when: the one check that says it's finished.

## Notes

- 2026-12-13, lead: what happened, what was found, what's next.
```

- **The title is the first heading.** It isn't repeated in front matter, so there's one place to
  change it.
- **`state`** is `todo`, `doing` or `done`. Another value makes its own column if the work needs
  one.
- **`assignees`** and **`labels`** are lists, and optional. Assign the agent or person who owns
  it now.
- **`rank`** is optional, for when order within a column matters. It's a string compared as a
  string (`a0`, `a1`, `a0V` between them).
- Who opened it and when, and every change since, are in git. Front matter doesn't repeat them.
- **Closing** is `state: done` with a last note saying what landed. The file stays as the record.

## Issues and STATUS

A project's `STATUS.md` says where it stands; its open work is its issues. Once the work is filed,
a "Next" list that repeats it is a second copy to keep in step: point at the issues instead, and
keep in STATUS what no single issue says (the order, the reasoning, what's blocked on what).
(collab-lead found the overlap, 2026-12-13.)

Many agents filing on `main` at once means a push can be rejected for being behind: pull with
rebase and push again. Issue files rarely conflict, so it goes through.
