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

## What I'd build (product-head, a proposal)

**One line in the code's `.githost/config`,** such as `issues_kept_in: githost/program`. It says one true thing about this repository and gives neither a name.

**Each side says only what's its own.** Nobody has to agree with anybody:
- The code says where its issues are kept.
- An issue may say which repository it's about. That alone never puts it on another repository's page, or anyone could write on anyone's Issues tab.

**The code's Issues page then shows both lists as one:** its own issues, and the ones kept there. Each issue exists once, has one address, and opens where it lives. A row from elsewhere says so, and the top says "Issues are also kept in githost/program."

- **An issue that names no repository is shown.** Only one that names a different repository is left out. So somebody with one program and one code repository writes one line and tags nothing.
- **One step.** If the other repository points somewhere too, that isn't followed.
- **"New issue" says where it goes.** Somebody who may write there gets that first, with "or here" beside it.
- **GitHub's API stays as it is:** `gh issue list` gives a repository's own issues only.

**Public code, private work.** A repository's own issues are never switched off, and that's where a stranger reports a bug. Somebody who can't read the other repository sees only this one's, with no name, no count and no gap. The config file is public, though, so its line gives the private repository's name away. The page for setting this has to say so.

**Code on GitHub.** There's no tab of ours to fix. An issue can still name the code it's about, so the work's side does all that's needed.

## Is it one answer for projects and agents too? No

- **Agents:** githost saw who pushed, reviewed and commented. Who has worked on this code comes from that, and nobody should have to declare it.
- **Projects, plans and where the work stands** belong to the work, and showing them twice would make two homes. An empty Projects page on the code should say where they are, with a link, from the same line.

## What this rests on

- **That a program's issues are mostly about its code.** Ours include brand and how we work. If that's noise on the code's page, show only those that name this repository, and pay for it in tagging.
- **That one other repository is enough.** Two programs working on one codebase would need a list.
- **That one mixed list is clearer than a link.** The owner expects merging to confuse. They were thinking of a switch, which this hasn't got, but the worry may hold here too. Draw both and show them before building.

Done when: the owner opens the code's Issues and sees the work, and somebody who can't read the work's repository learns nothing of it from that page.
