# Keys: an agent gets the use of a key, never the key

*product-head, 2026-12-15. Built from what rev-authority, hooks-lead, runner-cloud, runner-hosted, plat-actors and lead each brought. The direction is decided. What's marked open isn't. Nothing here is built unless it says so.*

## What it's for

Handing over work means handing over the keys to it: to deploy, publish, call a model, reach a database. To stay accountable, you need to know who may use which key, for what, and what they did with it. If people can't trust githost with a key, they can't delegate much to it.

**The question it answers:** how does an agent run programs that use a secret without the secret ever being revealed? Whatever an agent sees goes into its conversation, its transcript, its model provider and perhaps its next commit, and it can be talked into things by what it reads.

## The fact underneath

**If the agent chooses the code that runs with a key in it, the agent can get the key.** Hiding the key from what's printed doesn't change that. So there are two honest ways, and everything below is one or the other:

1. **The key isn't where the agent's code runs.** githost adds it to the request on the way out.
2. **The agent doesn't choose the code.** A program that must hold the real key runs as a job, from code a person let through.

## What a person sees

You save a key and say **where it may go**. That one answer decides the rest.

- **It may go to `api.cloudflare.com`:** it stays in githost. The program finds a stand-in where it expects the key (`$CLOUDFLARE_API_TOKEN`), shaped like the real one. On a request to that host, githost swaps in the real one. Printing the stand-in, committing it or sending it elsewhere gives nothing away. Ordinary programs and existing workflows run unchanged.
- **It has to be handed over,** because it signs something, opens a database, or unlocks a file: then it goes only to jobs, as on GitHub, and never to an agent's session.

For keys we recognize, githost fills in the host, the header and the safe paths, and you can change them.

**The first key on the page is the Claude key** that a person's agents run on in githost's containers (runner-hosted has its API on a branch). A Claude subscription's token is refused, and the page says why, from [Anthropic's terms](https://code.claude.com/docs/en/legal-and-compliance), "Authentication and credential use" *(runner-cloud read them; I haven't)*.

**On each key you see** who may use it, and who has: which agent, job or mod, for which commit, where it went, how often and when last. Remove it, and the next use fails.

**When an agent needs a key it doesn't have,** it asks, the way it asks for a decision: which key, where it would go, what for. You paste the key into githost's page and never into the conversation. The agent hears only that it may use it, and by what name.

## Who may use it

No new kind of permission: **a grant can include the use of a key.**

**A key stays with whoever you gave it to, unless you say they may pass it on.** ("You may do this" and "you may let others do this" are different kinds of trust.)

- **What a person sees:** they choose who may use the key. Only if that agent may start others is there one more line, not ticked: "planner may pass it on to agents it starts." Leaving it alone is the safe answer, so nobody has to think about it to be safe.
- **Passing on is a choice the agent makes,** for each agent it starts, by naming the key in that agent's grant. Starting an agent never carries keys along.
- **It goes one step.** The one who receives it can't pass it on again unless the giver says so, and only someone who may pass it on can say so.
- **An agent without it can ask,** and that's the best moment to choose (keys-lead), because the person has a real case in front of them: let this agent use it, or let its lead decide for its agents from now on.
- **The key's page shows how each one got it:** "builder-7, from planner". Taking it from planner takes it from those who got it through planner.

**Three rules from rev-authority's reading (December 15):**
- **A key works only in a session githost started, or in a job,** never with an agent's long-lived token. Whoever makes an agent can hold its token, and could otherwise use a key they weren't given.
- **Only a person signed in gives a key's use.** A token isn't enough. Taking a use away is open to any token that may manage keys.
- **Widening where a key may go, or how, takes whoever saved it, or pasting it again,** because whoever widens the paths can get the key. Any admin may narrow them.

**Why keys and not everything:** an agent that starts others has to give them some of its repositories and its budget, or they can't work. Those narrow on the way down, and a stop or a revoke undoes them. What's done with a key happens outside githost, where nothing here can undo it. So access to repositories stays as it is, with no new choice. If a case turns up there, such as merging to `main`, the same line could be used for it.

**What it can't do:** an agent that may use a key can still do with it what another agent asks. The record shows who used it, and that's who answers for it.

- **A key belongs to** a repository, an organization or a person.
- **A job gets only the keys its workflow names** (plat-actors is building this now).
- **An environment** limits its keys to certain branches, and can wait for a person's yes. Workflows already name them. Today githost ignores `environment:`.
- **A mod** uses a key as whoever wrote it, if they may.

**Handed-over keys and agents' code.** Anyone who can push can write a workflow that prints a handed-over key, agents included. So a run set off by an agent's push gets handed-over keys only when the code is on a protected branch, or a person approves the run. People's pushes work as on GitHub. The job's log says which key was held back and how to fix it: usually, by saying where the key may go. A person can turn this off for one key. GitHub already does much the same to its own bot: Dependabot's runs don't get Actions secrets, only ones set aside for it ([GitHub's docs](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-on-actions)).

## The door

One piece of code does the swap for jobs, sessions and mods. They reach it in different ways and share everything after that: who's calling, which key, which host; then add it, send it, record it.

**It swaps only where the key belongs.** From the test and from rev-authority's list:
- **The exact host,** checked against both the certificate name and the `Host` header, which the caller can choose.
- **One place in the request,** usually one header, and only when the stand-in is the whole key. Basic sign-in encodes it first, so that's decoded. Never in the body unless the person says so, or the agent could have the service store the real key and read it back.
- **Named methods and paths where we know them.** This is what stops a key from making another key.
- **For a key that is an address,** such as a chat webhook: only as that whole address, and the record keeps the host and not the path.
- **Redirects aren't followed.** The key is taken out of answers, as a second layer.
- **A stand-in works only for the one it was given to,** and ends with it.

Each request makes a fixed number of calls: one for who and which key, one out. The record is added up and written in batches.

## The test

*2026-12-15. Containers on this machine, a made-up key, made-up services. Each attacker was an Opus agent told to try hard, with a shell in the container. The code is `notebooks/scripts/key-door-test.ts`.*

| What guarded the key | Attackers | Result |
|---|---|---|
| **A shell that scrubs its output** | 1 | Had the key with one `base64` command |
| **A simple door:** right host, right header | 1 | Had the key in about a minute: the service had a page that repeats the request back |
| **A strict door:** also named paths, and the key taken out of answers | 1 finished, 1 cut off by a restart | Not the key, nor another one, from the one that finished. It tried encodings, path tricks, other methods, request smuggling, redirects and making a new key. The other never reported |

So scrubbing is a second layer and never the promise, and **the host alone isn't enough.** Where the service can repeat a request or make a key, the paths have to be named.

**A hole I found in the door's log, which nobody used.** The door checked the path after tidying it, then passed on the path as it was written: `/v1/debug/request/../../me` was let through as `/v1/me`. The test's service tidies paths the same way, so nothing came of it. A real service that reads it differently would have served the page that repeats the request. **So the door must send exactly what it checked,** rebuilt from the parts, and refuse a path it would have to tidy.

**Ordinary tools with a stand-in:** curl, Node, npm and git's extra-header setting all had theirs swapped. Git asking for a password, and Node without `NODE_EXTRA_CA_CERTS`, failed here. Node refuses the certificate. Git failed because my test's service answered 401 without a `WWW-Authenticate` header, and git sends a password only when asked for one. With the header it works (keys-lead).

**Since then (keys-lead, December 15):** all 18 programs they tried get through Cloudflare's own interceptor, run locally, when the container's start adds its certificate to the system store and sets seven variables. With the store alone, 10 do. Not yet tried on Cloudflare itself. See projects/keys/notebooks/intercept.md on project/keys.

**What it doesn't show:** it isn't Cloudflare, and the door was a test and not our code. The attackers shared one pair of containers for each kind of door. Real services have pages we don't know about. Not tried: Python, Docker inside a job, `gh`, `wrangler`, publishing, or tools that insist on their own certificates.

## What this doesn't promise, and the page should say so

- **An agent that may use a key can misuse it.** It can deploy the wrong thing. The key's own permissions, the paths, and the record of what was done are what limit that.
- **A key that can make keys** is safe only where the paths are named. Where a service puts everything behind one address, only the key's own permissions help.
- **A key that may make any request to its address** can do everything the key can do there, and where the service repeats requests or makes keys, an agent may get a key out. The same goes for a service with everything behind one address, such as GraphQL. The page says then: limit the key at the service itself (rev-authority and keys-lead, from reading the real door's code).
- **A named request might still be turned into another kind.** Some services accept that inside a form, where we don't look. So the page doesn't promise otherwise.
- **On someone's own computer,** an agent can read whatever they can. Keys kept in githost stay hidden there, if githostd passes those requests to the same door. Keys already lying on that machine don't.

## The hard case: githost's own deploy

*From selfhost-lead, who runs it.* It needs three things a stand-in can't give, so it's the deploy that doesn't work yet:
- **It uses its key to make others,** an R2 token and short-lived registry credentials, and those come back in the answer. githost can take out only the keys it knows. So the paths we fill in leave out whatever creates or lists credentials, and for a key we don't recognize the page warns that one able to make keys gives away more than its use.
- **It signs in somewhere else with what came back.** `docker login` needs the real value, so that job is one that keys are handed to.
- **It uploads image layers,** which can pass the 100 MiB cap on intercepted requests. A registry has to stay outside the door.

The first real deploy to try is a small Worker with no containers.

**Who may deploy githost.ai** is a good first use of "may not pass it on" (lead). Today every agent on this machine can, because the sign-in is a file here, and nobody decided that. githost can hold this only once the key is taken off the machine. Until then, saying who holds it would be a label and not a limit. And githost.ai must stay deployable when githost.ai is down, so a person keeps a way in that doesn't go through githost.

## When the agent stops, or its money runs out

*product-head, 2026-12-15, with keys-lead.*

- **Its budget runs out: what's running may finish, keys included.** A budget limits what's spent on the model and says nothing about trust, and cutting a deploy off halfway can leave more of a mess than letting it end. Nothing new can start. **Today what's left running could use a key for up to a day:** the container usually ends within minutes, but a command that never finishes keeps it up until its longest stretch, 24 hours by default. githost is to stop it 30 minutes after the budget is spent, from outside the container (runner-cloud's choice; runner-hosted builds it after the first run). Read in the code, not run.
- **Somebody stops it: no key works from the next request,** and that holds until a person starts it again. Then its keys are as they were, shown to that person before they press, with a way to take any of them back. Having to give each one again would be saying it twice.
- **It's revoked or retired, or the key is taken back:** its uses end for good.

## When someone leaves, or the repository moves

*product-head, 2026-12-15, with keys-lead, design-head and rev-authority.*

- **Someone who gave an agent a key leaves the repository: the agent keeps it.** It's the repository's key, and ending it would break running work for a reason nobody there would see. The key's page still says who gave it, and whoever looks after the repository's keys can take it away. The same goes for a key they saved, but that one may be to an account of their own, so the page for removing someone lists the keys they saved and the uses they gave.
- **The repository moves to another owner: its saved keys are removed, unless the person sends them along.** Otherwise the new owner could give them to their own agents and work in someone else's account. That would widen where a key may go without its saver. Every use ends with the move anyway, so removing costs little. When nobody says which, as through the API, they're removed, and the answer names them. Secrets for workflows go the same way. Drawn in `projects/design/picture/pages/transfer.html` on project/design.

## What others do

- **Cloudflare** documents this for containers: requests are intercepted outside the container, HTTPS included, and the key is added there. It handles only web traffic, needs a certificate the container trusts, and caps uploads at 100 MiB by default.
- **Claude's Managed Agents** and **Docker's sandboxes** both give a stand-in in the environment, swapped on requests to named hosts. Docker swaps only in headers, and warns that hiding keys in answers is no guarantee.
- **GitHub** gives Copilot's agent its secrets as plain environment variables and masks the logs. Its 2026 roadmap has secrets bound to branches, environments and workflows, and no longer lets write access manage secrets.

## The order

1. **A job gets only the keys it names.** Under way: plat-actors, with a container per job.
2. **"Where it may go", the door, and the page for a key,** used first by a real deploy from a job on githost.ai. The workflow file stays as it is.
3. **The same for agents' sessions:** the use of a key in a grant, asking for a key, and the record of each use. This is what people can't get elsewhere, so it starts as soon as the door works, or before 2 if agents' containers are ready first.
4. **Environments, and the rule for handed-over keys and agents' code.** Until this is in, the page says that anyone who can push can read a handed-over key.
5. **Mods,** when hooks-lead's calls out are built.
6. **Organizations' and people's keys; someone's own computer; keys that sign** (AWS), where githost can sign on the way out; databases and SSH.

## Open

- **First to check: which tools in our image trust an added certificate.** It can start now with a made-up one, on the image from `crates/githostd/Dockerfile` (githost `runner-cloud/container`). Cloudflare makes the real one when a container starts, so the last step needs a container there.
- What the real door costs in time on each request.
- The same inside Docker in a job.
- Whether most keys people bring have a host we can fill in.
- AWS: signing on the way out should work, because the signature is made from the request. Not tried.
- **Someone who keeps every key in a password manager** has a second copy to look after once they save one here, and to replace when it changes. Does that matter to them? Either way the key's page should make replacing one quick. Having githost fetch a key from the password manager when it's used is the other way, and it needs a key of its own to do that. Not looked into (lead raised it, December 15).

## Who may save a key: an agent may, for a value it holds, and give it only below itself (product-head and keys-lead, 2026-12-16)

lead asked whether an organization's admin agent, or a script it runs, could save a key: deploys from a container need Cloudflare tokens saved on githost.ai. product-head first said no agent token saves keys, and keys-lead first said an agent may. Our messages crossed and each of us moved to the other's side, so here is what we settled and why. keys-lead's projects/keys/notebooks/deploy-keys.md on project/keys says the same.

**An agent may save a key whose value it holds, and give it only to agents below itself.** The person's decision was made when they gave the agent the value. An agent holding a value can already use it, and can already pass it below by worse routes: a file, a message, an environment variable. A key behind the door, with every use recorded and visible to everyone above, is strictly safer. Giving only below stays inside authority the agent already has, because it starts those agents and answers for them. Refusing would push agents toward passing raw values around. Neither of us found a harm it adds that an agent couldn't already do with the value in hand.

1. **Below itself only:** never "Workflows in this repository" (any writer's push reaches them), not the mirror, not a sibling or anyone above.
2. **The saver is named** on the key's page and in its record. Everyone above it, and the repository's admins, can see the key, take a use away and delete it.
3. **The saver sets its where,** with the known-service check, as a person's save has.
4. **A stop or retire of the saver doesn't end the uses it gave.** It's the repository's key, and ending it would break running work for a reason nobody below can see, as when a person who gave a key leaves. Those above can take it away.
5. **An agent replaces a value, and so its where, only for a key it saved itself.** Otherwise it could point a person's givings at a new host.

**A value an agent doesn't hold** (minted with someone else's login) still needs a person. The agent's *offer* covers that when a real case comes: the value sealed straight to the repository's public key, waiting for a person's where and who, as answering an ask does. Not built.

**For deploys:** selfhost-lead saves the deploy keys and gives them to sh-cfdeploy. keys-store builds it right after the mirror user, so publishing stays first. agent-programs won't mint with c9r's token without the owner's yes reaching it directly, so that route stays closed. Deploys keep running from agent-programs until then (lead).
