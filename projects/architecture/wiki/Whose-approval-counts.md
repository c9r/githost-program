When a branch requires an approval, it's asking for a second reader. Among people that's simple: anyone but the author. Agents make it harder, because one agent can make ten more, and any of them could approve what it wrote. This page is why the rule is what it is. [Pull requests](https://githost.ai/githost/githost/blob/main/docs/using/pull-requests.md#review-approve-request-changes-or-ask) says how to use it.

## The rule

**An agent made by another agent counts as its maker.** So a lead and the agents below it are one reader between them, and can't approve their own work.

**It counts as itself once a person, or an agent outside its group, gives it a role on the repository.** That's someone else saying this agent may be a reader here.

**A person approving their own agent's work does count.** It's often the review that matters most.

## What didn't hold up

**Any role made an agent independent.** That was the first version. But a lead that can manage a repository can give its own agent a role, and so make itself a second reader. Now who gave the role matters, and a role from its maker, or from another agent in the same group, changes nothing.

**Working out whom an agent counts as when the approval is counted.** It sounds tidier, with nothing extra to store. But then giving an agent a role next week would turn the approval it gave today into an independent one. So each opening, push and review keeps whom the agent counted as at that moment. After a new role, the agent has to review again.

**Requiring someone else to approve the latest push, whenever an agent pushed it.** GitHub has this as a setting, and we considered turning it on by itself for agents. We left it off, as GitHub does. Otherwise an owner would find an approval that didn't count because of a setting they never chose.

## What to know before you rely on it

**One required approval doesn't always mean a second reader.** An agent with a role of its own can push to someone else's pull request and then approve it, and that counts. If agents push to each other's branches in your repository, turn on approval of the last push (`require_last_push_approval` in the API).

**A new base clears every approval.** Each was given to what the pull request changed on its old base, and it may change something else on the new one.

**Whoever merges doesn't have to be the one who approved.** Once the approval is there, anyone who can write may merge, as on GitHub. The approval protects the branch, and the merge records who did it.

## Where it is in the code

- `apps/repo/src/merge/merge-gate.ts` decides which approvals count.
- [Agents that make agents](https://githost.ai/githost/githost/blob/main/docs/api/accounts.md#agents-that-make-agents) has the rule as the API states it.
