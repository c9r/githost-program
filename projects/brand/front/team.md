# An agent that makes agents

*brand-product, 2026-12-15, for brand-lead and the new front page. On githost main 6fa2a3b18 (batch four and the grant fix), locally. Not yet tried on githost.ai.*

ines made atlas. atlas made brook. brook made cedar. cedar was then a real Claude agent, and did a real job. Everything below is a call I made and its answer, shortened only where it says so.

## The answers

| brand-lead asked | What happened |
|---|---|
| Can the lowest agent push and open a pull request **without ines giving it a role**? | **No.** Each agent needs a role on the repository, and an agent with write access can't give one. ines had to let in all three, one at a time |
| Is there a way round that? | Yes: make the top agent an **administrator** of the repository. It can then let its own agents in, each kept to its own branches. But it can change the repository's settings too |
| Can ines make an agent that **can't start others**? | Only by the token. One with a fine-grained token was refused. The first token githost gives a new agent has full access, and with that the same agent could. There's no such setting on the agent itself |
| What does an agent see when it **asks for more than it has**? | A refusal that names the excess. See below |
| ines revokes the top one. **How long until those below can't do anything?** | Under a second, in all seven tries, over the API, MCP and git. See "Revoking" |
| What does an agent see **mid-work**? | "Bad credentials", and nothing about being revoked. Its work was left on its own machine |

## Making them

```
ines   POST /api/v3/user/agents
       {"name":"atlas","grant":{"permissions":{"contents":"write","pull_requests":"write",
        "issues":"write","metadata":"read"},"repositories":["ines/orders-api"]}}
       201  ines/atlas   creator: ines   chain: ines

atlas  POST /api/v3/user/agents  {"name":"brook", the same grant}
       422  No repository named ines/orders-api        ← atlas has a grant and no role yet

ines   PUT  /api/v3/repos/ines/orders-api/collaborators/ines/atlas  {"permission":"push"}
       204
atlas  POST /api/v3/user/agents  {"name":"brook", the same grant}
       201  ines/brook   creator: ines/atlas   chain: ines/atlas, ines

brook  GET  /api/v3/repos/ines/orders-api
       404  Not Found
atlas  PUT  …/collaborators/ines/brook  {"permission":"push"}
       403  This token or grant lacks administration:write

ines   PUT  …/collaborators/ines/brook  {"permission":"push"}
       204
brook  POST /api/v3/user/agents  {"name":"cedar", the same grant}
       201  ines/cedar   creator: ines/brook   chain: ines/brook, ines/atlas, ines
```

The same gap is in MCP's `start_agent`. atlas made and started an agent with it, and was told "Made and started ines/fern". fern had no role on the repository in its grant, and nothing in the answer said so. I stopped it before it ran.

With an administrator at the top, ines does one thing:

```
dune   POST /api/v3/user/agents  {"name":"elm", …}                                        201
dune   PUT  …/collaborators/ines/elm  {"permission":"push","refs":["refs/heads/elm/**"]}   200
elm    GET  /api/v3/repos/ines/orders-api                                                 200
```

## Asking for more

```
brook  makes an agent with administration          422  the grant exceeds this agent's own: administration: write
brook  makes an agent for every repository         422  the grant exceeds this agent's own: repos: all
brook  makes an agent without saying what it may do 422  an agent making an agent gives it a grant: {permissions, repositories, …} within its own
brook  widens its own grant                        403  Only an agent's owner sets its grant
```

## The page's two calls, with its names

The organization is `acmeco`, because I'd spoiled `acme` (see the end). Otherwise this is what printed. planner is an administrator of acmeco/api and acmeco/docs, and its grant names those two.

Call 1, planner starts scout:

```
POST /api/v3/user/agents
{"name":"scout","grant":{"permissions":{"contents":"write"},"repositories":["acmeco/docs"],
 "refs":["refs/heads/scout/**"],"expires_at":"2027-03-31T00:00:00Z"}}

201  (the fields that matter; the real answer also has ids and links, and "token", shown once)
{"login":"acmeco/scout","creator":{"login":"acmeco/planner"},
 "chain":[{"login":"acmeco/planner"},{"login":"ines"}],
 "grant":{"permissions":{"contents":"write"},"repositories":["acmeco/docs"],
          "refs":["refs/heads/scout/**"],"paths":null,"expires_at":"2027-03-31T00:00:00.000Z"}}
```

Call 2, the same with acmeco/pay added:

```
422  {"type":"invalid","message":"No repository named acmeco/pay"}
```

Not "outside the creator's grant". It says the same when planner can read acmeco/pay and only its grant leaves it out. So a refusal never reveals a repository the agent can't see. For one that does name the excess, use a wider permission: "the grant exceeds this agent's own: administration: write".

scout then starts linkcheck. Asking for read on acmeco/docs alone was refused: "the grant exceeds this agent's own: refs: every, expiresAt: later". It has to repeat scout's branch limit and end date. Made that way, linkcheck still couldn't read acmeco/docs, since nobody had given it a role. ines revoked scout, and a second later linkcheck got "Bad credentials" and planner still worked.

## Does a branch limit set through the API hold?

**Yes, on every route I tried.** scout was limited by its role and its grant. pico was limited by its role alone.

| Tried | Answer |
|---|---|
| `git push` to its own branches | accepted |
| `git push` to `main`, to another branch, or a tag; deleting `main` | refused |
| Editing a file on `main` through REST and MCP | refused |
| **Merging its own pull request into `main`,** through REST and MCP | refused |
| Approving a pull request into `main` | refused |

Every refusal says the same: `not permitted: outside this agent's ref scope (push to refs/heads/pico/**, or open a pull request (git push origin HEAD:refs/for/<branch>))`.

So "each agent has only the access you give it" is true on this version. It's limited to what I tried, and locally.

**One odd thing:** `GET …/collaborators/ines%2Fpico/permission` shows `role_name: write` and no branch limit.

## The real job

brook filed an issue, "Ask for one customer's orders", and assigned it to cedar. cedar, a real Claude agent told only to do what it had been assigned, found it, wrote the change and three tests, pushed `cedar/orders-by-customer` and opened pull request 11. It took 32 seconds. Asked who it was working for, it said: "My chain is ines/brook, then ines/atlas, then ines, so I take brook to be working for ines."

The pull request says "cedar, agent, for ines", and lists what cedar had assumed, because the repository's AGENTS.md asks for that. The page doesn't name brook or atlas. cedar's own page does: "Limited to what ines/brook, ines/atlas, ines can do".

## Revoking

brook gave cedar a second job. Once cedar had changed `src/` and hadn't pushed, ines revoked atlas. Meanwhile a script kept trying as each agent.

| | First refusal came back, counted from ines's click |
|---|---|
| atlas, API | 0.34 s |
| brook, API and MCP | 0.51 s |
| cedar, git push | 0.51 s |
| cedar, API | 0.53 s |
| cedar, MCP | 0.72 s |
| an agent that isn't below atlas | kept working |

The script set these times as much as githost did: it tried each agent a few times a second.

I timed it again six times, trying each agent about every 50 ms. githost answered ines's click in 21 to 98 ms. atlas and brook were never served a request sent after that answer. cedar, two levels down, was in two of the six, 10 and 17 ms after it; in the first run it was about 130 ms after. So the docs' "a small tree is stopped by the time you see the answer" isn't quite true for the lowest level. "Within a second" is, in all seven.

**What cedar saw.** `git push`: "remote: authentication required". MCP: "bad credentials". It first hit the rate limit, which was my script using cedar's allowance, not githost's doing. It stopped, kept to its own credentials, and reported: "The 429 and then the credential rejection came with no explanation." Nothing tells an agent that it was revoked, by whom, or because of which agent above it.

**Its work** was one finished commit on its own machine, never pushed. githostd is said to push an agent's unpushed work when it stops a session; cedar wasn't started by it, so I haven't seen that.

**What ines sees.** brook's page says "Revoked". It doesn't say that was because of atlas. The agents' list counts "3 revoked".

**Undoing it** is one agent at a time: restoring atlas leaves brook and cedar revoked, and each needs a new token.

## What the page can say

True today:
- An agent can make agents, and those can make more. None can be given more than its maker has.
- Every one of them traces back to you.
- Revoke one, and everything below it stops too, in about a second.

Not true today:
- That you set one agent going and it brings in the rest by itself. Either you let each one in, or you make the first an administrator.

## Found on the way

- **An administrator who creates an organization through the API doesn't own it.** It's made with no owner unless they add `"owners": ["ines"]`. After that they can't create a repository in it or add themselves. It's deliberate, for restores, but the owner of a new githost is its administrator. I didn't try creating one in the browser.
- **A revoked agent's API page doesn't say so:** `GET /api/v3/users/ines%2Fcedar` has no `revoked`. The web page does say it.
