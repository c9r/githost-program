# Broken relative links in projects/*/STATUS.md and PLAN.md

Checked on `main` at `5e1e4412` (2026-12-15), by githost/sd-links for sh-sysdog.

## Result: 0 broken links

- **Files:** 37 (22 STATUS.md, 15 PLAN.md).
- **Relative links:** 32. All are inline Markdown links (`[text](path)`); there are no reference-style definitions, no `href`/`src` attributes and no `[[wiki]]` links. All 32 targets exist.
- **Anchors:** none of the 32 links has a `#fragment`, so there was no anchor to check. (`#n` in design/PLAN.md:56 is prose about issue numbers, not a link.)
- Only three files contain relative links at all: design/STATUS.md (6), keys/STATUS.md (4), product/STATUS.md (10) and product/PLAN.md (12).

## Not counted

| Where | What | Why |
|---|---|---|
| projects/docs/PLAN.md:63 | `![The pull request page](shots/pull.webp)` | Inside a code span, as an example of the syntax docs pages will use. `projects/docs/shots/pull.webp` doesn't exist, but this isn't a rendered link. No change needed. |

Paths written in backticks (for example `trials/beat-1/README.md` in product/STATUS.md:32, which lives on branch `trial/beat-1`) aren't links and weren't checked.

## Method

A script read each file, skipped fenced code blocks and inline code spans, and pulled out `[..](..)`, `[..]: ..` and `href=`/`src=` targets. It skipped URLs that have a scheme. It resolved each path against the file's own folder and checked that the target exists. It would also have checked `#anchors` against GitHub-style heading slugs (with `-1` suffixes for duplicate headings, plus `<a id>`/`name`) in the target file, but no link has one. A plain `grep` over the same files found the same 32 links and gave the same result.
