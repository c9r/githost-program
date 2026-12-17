# Anyone here can answer for anything an agent did

## How it started

The person's first message, whole:

> GitHub for people and agents

What they meant came out in talking:

> the thing that hurts is a client rings and asking why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did

## What it's for

A client rings. Whoever picks up, even if they've never touched that client's work, can say what changed, when, that an agent did it, why, and who said yes if a yes was needed. The aim is to do it while the client is still on the line. (That last part is our reading. They didn't object to it.)

The case to test against, from a couple of weeks before this was written: a client's invoices went out with the wrong VAT. The person picked up, said they'd ring back, and it took two hours just to find out an agent had changed it.

It's for the people at the company who answer to clients. Agents are the ones being answered for.

## What they've settled

- **A named person says yes to anything that touches a client's live system.** "the rest can just go", because "we can't check everything, we'd drown." Don't add approvals beyond this one.
- **It takes over from Porter bit by bit, "not on one big day".** Porter works and people rely on it, but "everyone's sick of it".
- **Code stays in GitLab.** "i don't want to host git." Nothing built here should host git.

## What they already have

- Porter: "a pile of python scripts that starts agents and posts what they did into slack".
- GitLab, with their code in it.
- Slack, where Porter posts.

## Our guesses

- Work that goes ahead without a yes still leaves a record. This rests on "anything an agent did". We said it to them and the conversation ended before they replied.
- The record starts from the client's question, not from a commit or an agent's run. This rests on the phone call being what hurts.
- Being able to answer "what changed, and why" comes first, before replacing how Porter starts agents. We said this and they didn't object.
- The reason is recorded when the change is made. They weren't sure the VAT reason was ever written down.

## What we don't know

- How the VAT change got through: whether it went through GitLab or somewhere else, and whether anyone looked at it. The person doesn't know either. Tracing it would show which routes the record has to cover.
- Who answers the phone, how many they are, whether they read code, and where they'd look first. Until we know, assume they don't read code.
- What counts as a client's live system, and which of them agents can reach today.
- Whether Porter keeps any history beyond its Slack posts.
- Whether this tool's own code should live in GitLab too. githost makes a repository for this work, and we told them so. They hadn't answered.
- What client information the record may hold, and who may see it.

## What stays theirs to decide

- Who can say yes for which client's live system.
- What counts as a client's live system, where it's unclear.
- When each piece of Porter is switched off.
- Giving this work access to their GitLab, Slack, Porter or any client's system.

The rest is for whoever does the work to decide.
