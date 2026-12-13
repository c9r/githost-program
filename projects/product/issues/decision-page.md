---
state: todo
assignees: [design-director]
labels: [ui]
---

# A decision has no page to decide it on

Decision files are indexed (`GET /api/repos/:repo/decisions/<path>`) and the MCP decision tools are on githost main, but a person can only decide by editing front matter. The owner decides every day, often from a phone, so this comes before the board (VISION, "Judged against the record").

The page: the question, the options as buttons with the recommendation marked, each option's consequence from its body section, and "Something else…" for feedback. Buttons only for a viewer who `can_decide`; otherwise the reason (`not_asked`, `no_write`). One tap commits `decided:` through `/files` with CAS on the rendered blob, then offers Undo. Open decisions show in the Record tab's For you.

Platform needs nothing new: Undo is one more `/files` commit (clear `decided`, or write the prior front matter back), and re-deciding is already allowed. Who decided comes from the latest commit that set it.

Done when: the owner can open a decision from For you on a phone, tap an option, see it recorded with their name, and undo it; plat-git's MCP `page` link points here.

## Notes

- 2026-12-12, githost-product: sequencing decided with design-director and platform-lead; until the page lands, MCP links to the file's blob view.
