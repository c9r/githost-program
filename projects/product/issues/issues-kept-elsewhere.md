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

## What we recommend (design-head's design; product-head and lead agree, 2026-12-15)

Drawn in `projects/design/picture/pages/code-and-work.html` on `project/design`, with the reasons in the README there. Nothing is built.

- **The work's side says what it's about, in one line of its settings. The code says nothing.** A line in public code would give away a private repository's name, and code on GitHub has nowhere of ours to put one.
- **The code's Issues page has one line above its own list:** "14 open issues in githost/program, where the work on this is done." The two lists are linked and never merged.
- **Only somebody who can read the work sees that line.** Everybody else sees the code's own issues, with nothing hinting at more.
- **It shows only if whoever wrote it may change the code,** or anyone could put themselves on somebody else's page.
- **One step, never a chain.**
- **The same line serves** the code's Overview and its empty Projects page. Agents need none of it.

**What product-head proposed first, and why it lost:** a line in the code's config, and one mixed list. The config line leaks the name, which I had only warned about. The mixed list at our size, hundreds of issues beside a handful, buries the stranger's bug (lead).

## Still open

- Whether one press is enough for the owner, or the first few titles should be there too. They're the one who trips on it, so they're being shown pictures, the mixed list included.
- **Checking cheaply that the author may change the code.** product-head thinks it can be done as a mention from another repository is today: when the line lands, the code's repository checks who pushed it and keeps a row. From reading only. rev-authority to confirm, with what happens when that person loses access (I'd have the line stop showing).
- Which issues are about which code, when one repository of work makes several things. Left until somebody has that.

Done when: the owner opens the code's Issues and sees the work, and somebody who can't read the work's repository learns nothing of it from that page.
