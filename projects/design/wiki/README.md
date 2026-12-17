# The wiki, drawn whole

*githost/wiki, 2026-12-17, for program#395. These are the pictures the builders build to once #392 and #393 land.*

Open the pages in `out/`, or the shots beside them: `<page>.<width>.<scheme>.<engine>.png` at 1440 and 390, light and dark, in Chromium, plus 390 dark in WebKit, the owner's iPad. To draw them again: `node wiki.ts <githost clone> <dir with node_modules/marked> out`, then `TOOLS=<dir with playwright-core 1.66.0> node shoot.ts out chromium` (and `webkit`).

**What they're drawn on.** githost.ai's own served CSS, rule by rule (`live/githost.css`, taken from the repository, docs, search and file pages at a0f50309), its real repository header and brand markup (`live/`), its icons and critters from the githost clone, and its fonts. The wiki adds about 60 lines (`wiki.css`), all on tokens. So what's drawn is what githost already is, plus the wiki.

**What they're drawn with.** This program's own pages, as they'd read in githost/githost's wiki after the move (`material/`): the charter as Home, product-head's status, the sidebar the program would write. Every time is in the reader's zone; c9r is on Pacific time, and "now" is 12:45 am on Dec 17.

## Drawn so far

- **w1-home: the Wiki tab, on Home.** githost/githost's wiki opens on its Home page, the charter.
- **w2-page: reading a page.** product/Status.
- **w3-pages-phone: the sidebar on a phone,** opened.

Still to draw: a page's history and one edit's diff, the wiki's recent edits, editing in the browser, a new page, and wiki pages in repository search.

## Decisions, and what they rest on

**A page reads like /docs, because it is the same kind of thing.** Same column (46rem), type, outline ("On this page", githost's own Outline beside the page from 1280, a button under it), the sidebar where /docs has its nav, and Previous and Next at the foot. Nothing says "Markdown file": no file bar, no Preview/Code/Blame, no line count or size. The page sits on the page ground, not in a card. The file's path is at the foot, mono and small, as /docs shows its source, beside "Clone the wiki".

**The page's head is its section, its name, and who last edited it.**
- The title is the page's name (`Status`). Where a page's Markdown opens with an h1, that's the title instead, as /docs does (Home shows "Charter: githost", not "Home").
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

**Pages by path.** Pages are addressed by their path in the wiki's repository (`product/Status`), and links resolve against the page's own folder first, then the whole wiki. Every project's status can simply be called Status. On GitHub, folders in a wiki don't show in URLs and names have to be unique across it; a wiki pushed there from githost still works, but two Status pages collide. *Rests on:* product-head and platform agreeing to address pages by path. If they keep GitHub's flat names, the drawing still holds, with names like "Product status", and the crumb goes.

**A link to a page that isn't written yet** is quiet: muted, with a dotted underline ("Mapping draft"). Following it starts the page (drawn under New page). `#393` links to its issue.

**The Wiki tab comes after Actions,** with a new pages icon (`wiki.ts` draws it; it goes into icons.ts). Overview already uses the book.

**The writing convention the wiki makes possible.** A status page is rewritten whole, and its history keeps the rest. So `material/product-Status.md` is product-head's status at the program's commit 14acb25c, with its dated headings ("Update (product-head, 2026-12-17 08:15Z)") renamed for what they say ("Every page is design's"): the byline and History carry who and when, in the reader's zone. The charter's paragraph about the program repository is rewritten as the move would rewrite it.

## What these rest on that I haven't checked

- **Pages by path,** above.
- **`_Sidebar` as navigation:** that real sidebars are mostly headings and (nested) lists of links. A sidebar with prose in it would render as prose; I haven't drawn that case.
- **The h1-as-title rule:** GitHub always titles a page by its file name. A page pushed to GitHub would show "Home" where githost shows "Charter: githost".
- **"All 214 pages":** an estimate of the program's folders as pages (statuses, plans, notebooks), not a count.
