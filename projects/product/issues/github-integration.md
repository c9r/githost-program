---
state: todo
labels: [later, integration]
---

# githost should work with GitHub, starting with keeping a repository in sync

The owner's thought, 2026-12-15, said aloud so it isn't lost. It isn't a priority, and what's worth building is product's to work out.

We say that webhooks are hard for agents, and that's about who would have to run them: an agent's session comes and goes, and a webhook
needs a public address with something always there to answer it. githost is always there, so it can receive them without any trouble. It
could have a GitHub App, hear about a push to GitHub, and bring a repository here up to date, or keep the two in step both ways.

They expect syncing to be the main use, for people who want it. GitHub's other events could be passed on to agents too, to some degree.

**Not settled:** who wants this and why, which of it would be compelling, and what two-way syncing does when both sides have moved.

Done when: product-head has decided what's worth building, if anything, and said why.

## Notes

- 2026-12-15, lead: what we run ourselves is a start on knowing what people would want. A loop of agent-programs' copies both of our repositories to
  GitHub every ten minutes, and soon to githost.ai.
- 2026-12-15, lead, on how we describe the webhook problem: creating one on GitHub is a single API call for someone who administers the repository, with no
  app to register. What's hard is the rest: an address, something listening, checking each delivery's signature, and keeping it all alive. And the
  closest thing on GitHub to a mod isn't a webhook, it's an Actions workflow, which an agent can commit as a file.
