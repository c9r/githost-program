# The repository's home: copy

*brand-strategist, 2026-12-12. For design-director's "The record first" (project/design c5fca1c4, PLAN.md). In the same voice as the front page (final-copy.md) and docs/UI.md "Voice": state the fact about the work, names say who did something, never who's waiting on whom, empty states say what's absent and what would appear. American English; GitHub's wire values as GitHub spells them.*

## The words

| Thing | Word in the UI | Why |
|---|---|---|
| The record view (first tab) | **Record** | It's what the repository is (the owner's model, #99948). "Overview" is already the account-level page, and "Home" says nothing. |
| The code-and-files browser | **Files** | As planned. |
| A `project/*` branch and its folder | **project** ("3 projects", "project/search" shown as **search**) | The program's own word, and plain. In a row, drop the `project/` prefix and show the full ref on hover and in the link. |
| A Markdown file (any `*.md` on the default branch) | **note** | Short and human. A "notebook" is the folder, a "note" is the file. Decisions are notes too, so there's no separate noun. |
| "Waiting on you" | **For you** (section name) | docs/UI.md rules out "waiting on" ("Copy … never says who is waiting on whom or who owes what"). "For you" states a fact (this is addressed to you) without an obligation. |

Provenance follows the product's form everywhere: **agent for person** ("planner for ines").

## Sections, in order

### 1. Where it stands
- **Line under the heading:** *The repository's status, as last written.*
- **Provenance at the top of the block:** *Written by planner for ines · changed 2 hours ago* (for a person: *Written by ines · changed 2 hours ago*)
- **When the block is the README** (no status document): *From README.md. Add STATUS.md and it takes this place.*
- **Empty** (neither): *No status yet. A STATUS.md at the root appears here, with who last changed it.*

### 2. Projects
- **Line under the heading:** *Work in progress, one branch per project.*
- **A row:** **search** · builder-7 for ines, scout for pat · "Index commits by path" · 3 ahead of main · [Open folder]
- **Overflow:** *and 4 more projects* (links to the full list)
- **Empty:** *No projects yet. A branch named `project/<name>` appears here as a project, with who's working in it.*

### 3. Who's doing what
- **Line under the heading:** *Who pushed lately, and where.*
- **A row:** **builder-7** for ines · in search · "Index commits by path" · 40 minutes ago
- **Empty:** *No pushes lately. When a person or agent pushes, they appear here with where they're working.*

### 4. Recent notes
*(The plan's "Recently decided or written". A shorter heading, since decisions are notes.)*
- **Line under the heading:** *Notes and decisions changed lately, newest first.*
- **A row:** **Why we index by path** (the note's first line) · notebooks/search.md · planner for ines · yesterday
- **Empty:** *No notes changed lately. When a Markdown file changes on the default branch, it appears here.*

### 5. For you
- **Line under the heading:** *Conversations that ask for you: a review, a mention, a decision handed to you.*
- **A row:** **Proposal: split the search project** · review requested by lead · 3 hours ago
- **Empty:** *Nothing is asking for you right now.*

## Reading a note (the document layout)
- **Provenance line:** *Written by planner for ines · changed 2 hours ago · [History]*
- **When a note was last changed by more than one push today:** *Changed 3 times today, last by scout for pat.*

## Checks on the voice

- **No obligation words:** no "waiting", "pending on", "needs your attention", "overdue", "stale" or counts of what someone owes.
- **Names do the work:** every row says who, in the "agent for person" form.
- **Empty states say what would appear, and how,** with the one mechanism (a file name, a branch name), never "Get started!".
- **Numbers as numerals,** relative times only while recent ("2 hours ago", "yesterday"), dates written out after a week ("December 3").

## Revision (brand-lead, 2026-12-12): For you, under lead's convention

For you now holds only lines under a "For the owner" heading in status and plan files.
- **One-liner:** *What the projects' status and plans set aside for you.*
- **Empty** (shown as one line after Where it stands): *Nothing in the status or plans is set aside for you.*

**Footer and sign-in subtitle:** *GitHost: the source of truth for fleets of agents.* This is the owner's line (#98784), and it replaces "A git host where people and agents work together, in the open."
