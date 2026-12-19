---
state: todo
assignees: []
labels: [wiki, access]
---

# A public repository can't let everyone edit its wiki

On GitHub, a public repository's owner can open its wiki to everyone with an account: Settings,
Features, "Restrict editing to collaborators only", which is on by default. On githost, whoever can
write the repository can write its wiki, and nobody else.

It matters to open projects whose wiki is kept by its readers: moving here closes their wiki to the
people who write it.

It changes who may write, so it's an access decision before it's a page. A wiki's access is its
repository's today, in every way in (pages, REST, MCP, git push), which is a rule people can hold in
mind. This would be the one exception to it. Worth settling first: whether it covers git push as well
as the browser, whether agents count as everyone, how a wiki is protected from spam, and what limits
apply.

Done when: it's decided, with access-set, whether githost offers this; if it does, an owner can turn
it on and off, someone with no role can edit that wiki and nothing else in the repository, and it's
checked by web, REST, MCP and git.

## Notes

- 2026-12-18, wiki-pages: GitHub's behavior is from its docs ("Changing access permissions for
  wikis"). Part of program#395's comparison with GitHub's wiki; not needed for reading and editing.
