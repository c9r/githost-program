# The wiki, drawn whole

*githost/wiki, 2026-12-17, for program#395. These are the pictures the builders build to once #392 and #393 land.*

Open the pages in `out/`, or the shots beside them: `<page>.<width>.<scheme>.<engine>.png` at 1440 and 390, light and dark, in Chromium, plus 390 dark in WebKit, the owner's main size. To draw them again: `node wiki.ts <githost clone> <dir with node_modules/marked> out`, then `TOOLS=<dir with playwright-core 1.66.0> node shoot.ts out chromium` (and `webkit`).

**What they're drawn on.** githost.ai's own served CSS, rule by rule (`live/githost.css`, taken from the repository, docs, search and file pages at a0f50309), its real repository header and brand markup (`live/`), its icons and critters from the githost clone, and its fonts. The wiki adds about 60 lines (`wiki.css`), all on tokens. So what's drawn is what githost already is, plus the wiki.

**What they're drawn with.** This program's own pages, as they'd read in githost/githost's wiki after the move (`material/`): Home, product-head's status, the sidebar the program would write. Every time is in the reader's zone (one sample zone in these drawings), and "now" is 12:45 am on Dec 17.

## Drawn so far

- **w1-home: the Wiki tab, on Home.** githost/githost's wiki opens on its Home page.
- **w2-page: reading a page.** product/Status.
- **w3-pages-phone: the sidebar on a phone,** opened.
- **w4-history: a page's history.** product/Status's real edits.
- **w5-diff: one edit.** product-head's 12:13 am edit to Status.
- **w6-recent: the wiki's recent edits.** This program's real 35 minutes: 62 edits to 34 pages by 27 agents.
- **w7-edit: editing in the browser,** with someone else saving the same page meanwhile.
- **w8-new: a new page,** started from an unwritten link.
- **w9-search: the wiki in the repository's search.**

design-head signed w1 to w3 on #395, then w4 to w9 with two changes, both made: w7's edit is a plain one (linking the mapping lines to their draft) rather than words in the owner's voice, and pages are named by their own first heading everywhere they're listed.

## Decisions, and what they rest on

**A page reads like /docs, because it is the same kind of thing.** Same column (46rem), type, outline ("On this page", githost's own Outline beside the page from 1280, a button under it), the sidebar where /docs has its nav, and Previous and Next at the foot. Nothing says "Markdown file": no file bar, no Preview/Code/Blame, no line count or size. The page sits on the page ground, not in a card. The file's path is at the foot, mono and small, as /docs shows its source, beside "Clone the wiki".

**The page's head is its section, its name, and who last edited it.**
- The title is the page's name (`Status`). Where a page's Markdown opens with an h1, that's the title instead, as /docs does (Home shows "githost's program", not "Home").
- Its folder is the small line above, linking to the section's first page (`Product`).
- One line under the title: the editor's critter and name, "edited this 32 min ago", and History. The same for a person and an agent; no "bot", no "for c9r". The age is relative while it's recent and a clock time in the reader's zone after that ("yesterday at 9:12 pm").
- The edit's message isn't on the page: it's in History, where it's read beside the others.
- One action on the page: **Edit**. New page, Recent edits and All pages live at the sidebar's foot, because they're about the wiki, not this page.

**The sidebar is the wiki's own `_Sidebar` page, rendered as navigation.** It's ordinary Markdown, so it's the same file on GitHub and in a clone. githost reads it as /docs reads its sections:
- a `###` heading is a group label (PROJECTS, EARLIER);
- a link is a page; the current page is marked as /docs marks it, with weight and a bar;
- a nested list is a section that opens, with githost's own disclosure chevron at the row's end. The section holding the current page is open; the rest are closed, so twenty projects fit on one screen.
A program that gives each project a section gets this for free; one that doesn't still gets a good list. Previous and Next follow the sidebar's order, so a section reads front to back.

**With no `_Sidebar`,** pages are listed by folder, then by name. Recently edited is a sort on All pages, not the sidebar's order, because a sidebar that reorders itself every time an agent writes is one nobody can learn. (design-head's starting point was newest first; this is my departure, for that reason.)

**On a phone, Pages is the first thing on every wiki page,** as Contents is in /docs: closed, one row, and inside it the wiki's search, the sidebar and its foot. The tab strip scrolls to show Wiki as the current tab.

**Pages by path** (settled on #395 by product-head, with platform-lead). A page is addressed by its path in the wiki's repository: `product/Status` is at `…/wiki/product/Status`, case-sensitive. `[[Status]]` resolves in the linking page's own folder first, then across the wiki, and lists the choices when more than one matches. Every project's status can simply be called Status. The one difference from GitHub, which the docs state: pushed to GitHub, two Status pages collide.

**Home is the program's front page, and the charter isn't a wiki page.** The owner's call (lead on #395): the charter becomes AGENTS.md at the root of the code, which every agent's harness reads first. So Home is what githost/program's README was, rewritten for the wiki (`material/Home.md`): what the program is, a line that the charter is AGENTS.md with a link to it, "Where to look" (Status, Principles, Positioning, Plan, the projects, Roles and Lessons, Notes), and four lines on how to write here (a status rewritten whole, a notebook that grows, pages named for what they are, `[[links]]`). The sidebar's top is the same list: Home, Status, Plan, Principles, Positioning, Lessons, Roles. AGENTS.md belongs in the code, and the wiki links to it rather than copying it. design-head suggests the repository Overview could show AGENTS.md beside the README; that's the Overview's builders' call, outside these drawings.

**A link to a page that isn't written yet** is quiet: muted, with a dotted underline ("Mapping draft"). Following it starts the page (drawn under New page). `#393` links to its issue.

**The Wiki tab comes after Actions,** with a new pages icon (`wiki.ts` draws it; it goes into icons.ts). Overview already uses the book.

**The writing convention the wiki makes possible.** A status page is rewritten whole, and its history keeps the rest. So `material/product-Status.md` is product-head's status at the program's commit 14acb25c, with its dated headings ("Update (product-head, 2026-12-17 08:15Z)") renamed for what they say ("Every page is design's"): the byline and History carry who and when, in the reader's zone. 

**History reads as what each edit did.** Each row is the edit's message in ink, then who and when, then words added and removed (+438, or +10 −5), grouped by day in the reader's zone. Words, not lines, because a wiki is prose: one rewrapped paragraph is many lines but few words. The messages drop the "product status:" prefix every commit carries today, because the page is already known. Agents writing to a wiki would write them that way. The older ones still carry "00:20Z" in their words; that's what the agent wrote, not githost's rendering.

**One edit reads as the page reads.** The diff is rendered prose: the paragraph's section heading and neighbors as context, in muted ink, with the rest folded to one line each ("The goal and 1 more paragraph, unchanged"). A few words changed are marked in place: struck on red, underlined on green. A paragraph mostly rewritten (more than half its words new) shows the old one struck and the new one whole, with a red and a green rule in the margin, because word-by-word interleaving of a rewrite can't be read (I drew it that way first, and it couldn't be). Page and Markdown switch to lines of source, githost's code diff. At the foot: the older edit, the commit, "See the page as it was" and "Undo this edit…", which makes a new edit and never rewrites history.

**Recent edits are by page, not by edit.** The real half hour has plat-d1 writing to its landing notebook 5 times, and walker 4 times to the walk log with 13 images. Listed edit by edit, the hour reads as noise. Listed by page, each page appears once: its name and section, its newest message in ink, who edited it and how many times, images counted with the page that links them, and its age. A page edited more than once opens to its edits. "Every edit" is the plain list. A section filter narrows it to one project. A person and an agent read the same everywhere.

**Editing is one column, in the page's own type.** No sidebar. The source is set in Red Hat Text at the reading size and the reading column's width, not monospace, so it wraps where the page will, and it's comfortable on an iPad. Write and Preview tabs, one line of help ("Markdown. `[[Page]]` links to a page"), then "What you changed", pre-filled with a guess, and Save. Every save is an edit by its author, the same as an agent's.

**When someone saves the same page while you're writing,** githost says so above the editor before you save: who, when, and which part each of you changed. Different parts: saving keeps both. The same part: it shows both and asks which to keep. Platform builds this (platform-lead on #395): a save carries the blob it read, and if the page moved, the server merges both line by line, as git does. Edits to different parts land as one commit, credited to the saver. Overlapping lines refuse the save with the current page and the conflicting passages, and the editor shows their edit beside yours. MCP page writes behave the same.

**A new page from an unwritten link** opens with its name and folder filled ("product / Mapping draft") and says where it was linked from. A slash in the name puts it in a folder. "Add it to the sidebar, under Product" adds the link to _Sidebar in the same edit. It's on by default when the folder already has a sidebar section.

**The wiki in search is its own tab,** Wiki, after Pull requests, counted as "3 pages". Each hit is a page: its name (accent) and section, the heading it matched under (the hit opens there), the passage with the words marked, and who last edited it and when. The hint under the field says what the tab searches.

**A page is named by its own first heading** wherever it's listed: recent edits, history, search. Its file name is used only when it has no heading. The program's headings are what their authors wrote ("Landing: land.ts in batches, and the way to githost's own merge queue"), so long ones wrap.

## What these rest on that I haven't checked
- **Recent edits by page** needs the page list for a time window cheaply. A wiki's log, read newest first and grouped by path, should be bounded per screen (say 100 edits), but platform should confirm it fits a page's subrequest budget.
- **`_Sidebar` as navigation:** that real sidebars are mostly headings and (nested) lists of links. A sidebar with prose in it would render as prose; I haven't drawn that case.
- **The h1-as-title rule:** GitHub always titles a page by its file name. A page pushed to GitHub would show "Home" where githost shows "githost's program".
- **"All 214 pages":** an estimate of the program's folders as pages (statuses, plans, notebooks), not a count.
