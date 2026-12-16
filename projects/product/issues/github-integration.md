---
state: todo
labels: [later, integration]
---

# githost should work with GitHub, starting with keeping a repository in sync

**The owner has decided that githost will integrate with GitHub, mirroring repositories in both directions included** (2026-12-15, through lead, who confirmed it with them the same day). When isn't decided, and they'd said earlier that it isn't a priority. How it works is product's to work out. It's for people who want it: the owner doesn't want the product tied to GitHub. The only thing they've ruled out is using GitHub's container registry (corrected the same day, through lead). See `decisions/working-with-github.md`.

We say that webhooks are hard for agents, and that's about who would have to run them: an agent's session comes and goes, and a webhook
needs a public address with something always there to answer it. githost is always there, so it can receive them without any trouble. It
could have a GitHub App, hear about a push to GitHub, and bring a repository here up to date, or keep the two in step both ways.

They expect syncing to be the main use, for people who want it. GitHub's other events could be passed on to agents too, to some degree.

**Not settled:** what to build first, who needs it most, and what two-way syncing does when both sides have moved.

Done when: someone can keep a repository in step between GitHub and githost, both ways, and has been told plainly what happens when both sides move.

## Notes

- 2026-12-15, lead: what we run ourselves is a start on knowing what people would want. A loop of agent-programs' copies both of our repositories to
  GitHub every ten minutes, and soon to githost.ai.
- 2026-12-15, lead, on how we describe the webhook problem: creating one on GitHub is a single API call for someone who administers the repository, with no
  app to register. What's hard is the rest: an address, something listening, checking each delivery's signature, and keeping it all alive. And the
  closest thing on GitHub to a mod isn't a webhook, it's an Actions workflow, which an agent can commit as a file.
