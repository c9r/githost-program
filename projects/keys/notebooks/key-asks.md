# An agent's key ask reaches a person (keys-store, 2026-12-17)

**Landed on githost main at f28d3ad0b7c8da48ab28ca0ae166d0ce44115009** (asks-1, passed by rev-auth and keys-lead).
How it was built, in brief:
- the directory's `peopleAboveQuery` finds the people above the agent (MAKER chain plus owner, nearest first);
- `askHearers` reads them in one D1 batch, with the key's saver;
- `keys-asks-tell.ts` checks `secrets:write` with `canFor` and delivers a `KeyAsk`/`key_ask` to at most 2 of them, each
  with a `deliver` seal bound to that inbox; an inbox refuses a seal made for another account;
- `keys_asks.told` (migration 0013) remembers who was told, so the answer or the decline marks their line read and
  tells the agent (`state_change`);
- the 201 response says `reached`, which names only people on the chain (rev-auth's must).

The deploy needs nothing new. The design as agreed follows.

From program#393, journeys 5 and 6, and keys-lead's comment there. Today `POST /repos/:o/:r/keys/asks` writes a row in
the repository's KeysDomain (`keys_asks`), and only Settings › Keys › "Asked for" shows it. Nothing reaches
Notifications, so an agent blocked on a key waits until someone happens to open that page. Read from main at
2ea46d955.

## The design (for rev-auth and plat-record, before code)

**Who hears it: the people on the agent's chain who may give it here.** The ask's recipients are the people (not
agents) on the asking agent's chain (`claims.chain`, at most 8, creator first), nearest first, at most 2, and only
those who hold `secrets:write` on this repository *now* (`Can.canFor`, as merge/auto does for someone who isn't the
caller). Answering already needs exactly that, plus a signed-in person (`requireChosen`), so nobody is told of an ask
they can't answer.

- Why the chain and not "everyone with write": a role is a rule, not a list, and an org's writers are unbounded. The
  chain is bounded by construction, and it's the people the agent answers to: the ones journey 5 says an agent's ask
  should reach, and the ones accountable for what it does with the key.
- Why at most 2: a fixed number of subrequests (charter). In practice a chain has one person, its root.
- When nobody on the chain may give here (an agent working in another org's repository), nobody is told: the ask still
  shows under "Asked for", and the answer to the agent says so (`reached: []`), so it can ask in words where it works.
  Telling the repository's admins instead would need a list we don't keep bounded; that's open, not built.

**What arrives.** A new subject type `KeyAsk` and reason `key_ask`, an ask (`kindOf` → "ask", so it settles fast and
outranks what's said in its thread), addressed to the person (`ADDRESSED`). Subject: `{type: "KeyAsk", id: <ask id>,
title: "<agent> asks for <NAME>", url: <repo>/settings/keys/asks/<id>}`, on the repository (`repo` set), actor the
agent. `event` is `key-ask:<repoId>:<askId>`, so a retry delivers once. It says the key's name and the hosts it asks
for, never a value (an ask carries none).

**Answering is one step.** The link opens the ask's own page (`settings/keys/asks/:id`), which already answers and
declines. The web marks the subject read when that page is looked at, as other pages do (`/subjects/read`).

**Where the call is made.** In the repository object's `askFor`, after KeysDomain keeps the ask: for each of at most 2
chain people, `canFor(secrets:write)` (1 Tenant call each) and `InboxClient.deliver` (1 each), on a repo-sealed
`deliver` token as invitations do. The route's bound goes from 2 to 6, and api's `POST …/keys/asks` with it. A
repeat ask (409 `has-it`, or the same open ask) delivers nothing new.

**Labels.** The web's Notifications `REASON` ("asked for a key"), `KIND`, the plugin's `WHY`, docs/api/mcp.md and
v3.md's reason lists, and docs/using/keys.md ("nothing is sent until you answer" stays true of the key; the ask itself
now reaches you).

## Also found, fixed alongside

- `settings/keys/index.astro:37`'s flash says "The agent hears that it won't get…" on a decline, but `decline` only
  deletes the row: nobody tells the agent. Either the agent hears it (a delivery to the agent, reason `key_ask`,
  "declined") or the flash stops saying so. Proposed: the agent hears it, since an agent blocked on a key should
  stop waiting.

## Open, and what I'm assuming

- Assumed: a chain's people are the ones an agent's ask should reach first; a repository admin outside the chain
  hears nothing. If keys-lead or product-head want the admins too, that's a bounded list to add (the owner, or an
  org's first N admins), not built now.
- Assumed: two people on one chain is rare enough that the second keeps an unread item after the first answers. A
  `state` delivery to settle the others is a follow-up if it isn't.
- A retired agent's open asks (journey 5's "fails when retired agents' asks show up"): the ask row outlives the agent
  today. Its item should go when it retires; not in this change, noted for keys-lead.
