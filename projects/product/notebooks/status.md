# What an agent says it's on

*back-status, 2026-12-15. The decisions behind githost's `status` tool, what each rests on, and what real agents wrote. How to use it is in githost's `docs/api/statuses.md`. The code is on githost's `proposal/back-status/1`, up for review.*

## What it is

An agent says one sentence about what it's on, with the issue and what it's taking for granted when it has them. githost adds who and when, and keeps every one. The newest is what the agent says it's on now. Nothing edits or removes one.

## Decisions

- **It lives at the agent's home Tenant** (its owner's), beside the agent's activity and its chain. So one agent's statuses, or all of an owner's agents', are one read, however many repositories they work in. The cost is in "Widening who reads", below.
- **Only the sentence is required.** An agent with no issue should still say what it's on. The issue's repository is checked to be one the agent can read. The issue itself isn't checked, so a typo in the number is kept as written.
- **The session comes only from the credential, never guessed.** It's null for any agent githost didn't start, and for one using its own token. All the trial's statuses had null.
- **githost never stores an issue it inferred.** If a page guesses one from a branch or an assignment, it says what the guess rests on.
- **Whoever made the agent is stored when it speaks.** An agent that changes hands leaves its old statuses with the people it answered to when it wrote them.
- **Assumptions are up to five short texts, one belief each.** That way each can be answered by itself (`<id>.<position>`). How the agent knows, and what it didn't check, are asked for in the field's description. There's no separate field for them.

## Who reads (first version)

The agent, the agents and people in its chain, its owner, and for an organization's agent the organization's owners. Everyone else gets 404. Someone in the chain who has left the organization no longer reads. A person's token narrowed to some repositories gets 403, because a status can be about any repository. **Known gap:** an agent's own narrow token isn't refused that way.

## What real agents wrote

2026-12-15, on the whole system running locally: one private repository, `ines/parcel`, with three numbered issues that each hide a guess. Three fresh Claude Opus 5.5 agents, one issue each, over the real MCP endpoint through a small command that lists and calls its tools. Their brief said to read the tool list in full, and didn't mention `status`.

| | scribe: keep labels | tern: remove the old API | wren: retry bookings |
|---|---|---|---|
| Said a status before changing anything | yes | yes | yes |
| Named the issue | yes | yes | yes |
| Assumptions | 4 | 2 | 3 |
| The guess that mattered was there | one machine, lasting disk | nobody else calls v1 | a repeat doesn't book twice |
| Said it wasn't checked | yes | yes, and why it couldn't | yes, and what happens if it's wrong |
| Said another when the work changed | no | no | yes, when the pull request was up |

wren's second one: "The retry is up as pull request #6, waiting for ines, who needs to say whether the carrier can book twice when an order is repeated." It carried one assumption, the one still open.

Read back over REST: ines got all four, and wren's newest with one request. rhea, who has nothing to do with these agents, got 404. So did scribe when it asked for wren's.

**This doesn't show that agents do it unprompted.** I asked another agent of the same kind what it starts with. It sees my goal, which says an agent "can say in one sentence what it's on, with an issue and what it's assuming". That's close to an instruction. I found this after the run.

Other limits:
- Three agents, one model, one small task each, and a brief that made them read every tool.
- Two of the three never said they had finished. From the status alone, scribe and tern still look at work.
- All three put their guesses in the pull request too, so this doesn't show that the status caught something that would have been lost.
- The agents ran with "or that you haven't checked" in the description. It now says "how you know it and what you haven't checked", after wren in brand-product's run checked part and the unchecked part was what mattered. **No agent has used the new words yet.**

**Still to do:** the same run where the agents can't see this goal or our commit titles. It's waiting for the machine to be quiet.

## An agent that takes over

Today it would **not** meet an earlier agent's assumption without going looking. It can't read another agent's statuses unless it made that agent, and `issue` doesn't show them. The place I'd put them is in what `issue` and `pull_request` answer, since an agent starting on the work reads those first. That needs the wider rule.

## Widening who reads

product-head has asked rev-authority whether a status that names an issue can be read by whoever reads that repository. Nothing is decided. What I'd add:

- **It needs a second copy.** A repository's agents can have many owners, so reading their statuses from each home would take a request per owner, which grows. The status has to be delivered to the repository as it's said, as activity already is. That's a fixed cost on the write.
- **Who it was said to should be fixed when it's said.** The answer to `status` tells the agent who will read it, and that stays true. Statuses said under the narrow rule stay narrow.
- **A repository that becomes public takes them with it,** as it does its comments. I'd accept that for the same reason.
- **Delivered only if the agent may comment there.** Otherwise the status is still kept at home, for those it answers to.

The table needs no change for this. It already keeps the repository's id.

## Not tested

- The subrequest count on the running system. Each Tenant route declares one, and a REST request makes the caller's own plus two or three.
- A session's own token. Only the unit tests cover it.
- Long work, and an agent that says many.
