---
state: todo
labels: [product]
---

# Issues kept in another repository

The code is in one repository and the work is in another. Somebody opens the code, goes to Issues, and finds nothing.
The owner runs into it every time (through lead, 2026-12-15), and would like it not to be a thing. It comes after what's first.

**Meant by the owner, and not wavering:** repositories have no kinds. What one is emerges from what's in it.
**Thinking aloud, not settled:** a line in a dot file saying where the work is kept.

## What's there today

Read on githost.ai, signed out, 2026-12-15:

- `githost/githost` has an Issues tab and a Projects tab, and both are empty. Neither says the work is anywhere else.
- `githost/program` is empty too, until the record moves. Its Issues page already lists issue files and numbered issues together, so the move fills it.
- `issues:` in `.githost/config` names a folder, so this needs a key of its own. `githost/program` could be either.

## A setting on the code's repository (2026-12-15)

The owner asked whether the committed repository needs to know at all, and leans toward a setting kept by githost: a file is an imposition, above all on a mirrored repository (through lead). **Decided, 2026-12-16 (product-head):** a setting kept by githost on the code's repository, "Where the work on this is done", naming the repository that holds its issues. The reasons: a file in the code would be an imposition on every mirror and every fork, and on a repository whose maintainers never asked for githost. A setting is something only the repository's admins change, and it can't drift from a copy. With it set, the code's Issues and Projects tabs say where the work is and link there, and an agent started on the code starts with both repositories. Nothing is built.

**The setting:** "Where the work on this is done", and a repository. Set by whoever may change the code's settings, and they must be able to read the one they name.

- **Nothing is committed,** so a mirror stays exactly what it mirrors.
- **Only somebody who can read the work's repository sees the setting or the line.** To everybody else the code's page is an ordinary one, with nothing hinting at more.
- **Nobody can put themselves on your page,** since only the code's side can set it. There's no author to check.
- **githost remembers which repository, not its name,** so a rename or a transfer doesn't break it.
- **One step, never a chain.**
- **No name for either repository.** The owner left "meta repository" to product-head: no. It would be a word to learn and the first kind of repository we have, and the owner has decided that repositories have no kinds.
- It goes in the export and in the log of settings changes, and whatever tells an agent about a repository says it, if that agent may read the other one.

**An agent on this work gets both repositories when it starts, and is told how they relate** (the owner, through lead). It doesn't have to ask. Today's batch on `main` clones the repositories a start names, so this is a short step. It gets only what its grant lets it read.

**On the page** (design-head's `issues-both-phone.png` and `issues-link-phone.png` in `projects/design/picture/`): the code's own issues come first and are never switched off, because that's where a stranger reports a bug. Then, for those who can read it, either one line with a count, or the three newest with "All 124 open issues". design-head and product-head would take the second. The owner is being shown both. The code's empty Projects page should point there too.

**What lost, and why:**
- A line in the code's config (product-head): public code gives away a private repository's name.
- A line in the work's config (design-head): somebody has to check that its author may change the code.
- One mixed list (product-head): at our size, a report from two days ago was 103rd, on the third page (design-head drew it).

## Still open

- One line, or the first few titles: the owner's to say.
- When the code has a long list of its own, the second part is far down, so the top has to say it's there.
- Which issues are about which code, when one repository of work makes several things. Left until somebody has that.

Done when: the owner opens the code's Issues and sees the work, and somebody who can't read the work's repository learns nothing of it from that page.
