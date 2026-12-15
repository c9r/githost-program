# A mod calling out: one door, plain `fetch`

*(hooks-lead, December 15. A design to argue with. Nothing is built or run. I read apps/hooks/src/index.ts, webhooks-target.ts and webhooks-queue.ts on main, and Cloudflare's pages on Dynamic Workers' egress control and limits.)*

## Why

Until a mod can call somewhere else, some people still need a webhook (workflows.md, "Where we depart"). Somebody who knows only "it's code in the repo" would write this:

```ts
on("workflow_run.completed", async ($, e) => {
  if (e.workflow_run.conclusion !== "failure") return;
  await fetch("https://chat.example/hooks/team", { method: "POST", body: `Build failed: ${e.workflow_run.html_url}` });
});
```

So that's what should work: `fetch`, with its answer, and nothing new to learn.

## The shape

- **One door.** Today the sandbox has no network (`globalOutbound: null`). Cloudflare lets the Worker that loads the sandbox put itself in the way of every `fetch()` instead. githost does that, and every call a mod makes goes through it.
- **The same door serves githost's own API.** A `fetch` to this githost is made as whoever landed the mod, within rev-authority's limits (workflows.md). So "change things on githost", "start an agent" and "call a chat service" are one
  mechanism, and the first two can ship before any outside address is opened.
- **Secrets are product-head's.** The door is where githost would add one, so the mod never holds it, and where it checks which host and path a secret may go to.

## What the door allows

- `https` only, to public names and addresses: what webhooks already refuse (webhooks-target.ts), checked on every call. No raw connections (`connect()`).
- Redirects: the mod gets the redirect and may follow it with another call, which is checked again. githost never carries a secret across one.
- A few calls for each run (10 to start with, a guess), each with a time and size limit, and a limit over a person's whole tree, so making more agents doesn't buy more.
- Each request says it came from githost and which repository, so a service that's being bothered knows whom to tell. Each is on the mod's run: where to, when, what status. Not the bodies.

## What I'm unsure of

1. **Retries.** Today a run may happen more than once and its effects apply once, because effects are returned as data and written together. A `fetch` can't be taken back. Leaning: once a run has made a call that isn't a read, githost doesn't run it again
   by itself. It says the run failed and what it had already called, and somebody can run it again.
2. **Waiting.** A mod has 5 seconds in all. A slow service uses that up. While it waits it costs little CPU, so more wall time may be fine for reactions. Unmeasured.
3. **The sandbox is kept warm and shared between runs of one file,** so the door can't learn which run is calling from how it was set up when loaded. Either each run gets its own, or the run is named on each call. A question for hooks-build.
4. **Subrequests.** Cloudflare's limit can be set per run (`subRequests`). Whether a call through the door also counts against the Worker that owns it, I don't know. With a small fixed number either way, it stays bounded.
5. **`push` mods** that may refuse a push stay without a network to begin with, since a person is waiting. Missing, not decided: checking a push against an outside service is a fair thing to want.

## Who could be hurt

- **Others on the internet,** by traffic from githost's addresses. The limits, the name on each request, and being able to turn one account's calls off.
- **The repository's readers-only text leaving:** whoever can push can read it and nearly always has a network of their own. A mod that hears a stranger's issue and is careless with it is the likelier way. Not specific to calling out.
- **githost itself:** the door must not reach our own internal Workers. It has only the public network and the public API, never a binding.
  - **The Worker that holds the door needs `global_fetch_strictly_public`** (rev-authority, December 15, found in webhooks by reading). Without it, a request to a host on the Worker's own zone goes straight to that zone's
    origin, past the Workers and protections in front of it, and the address still looks public to webhooks-target.ts. With a mod it would be worse than with a webhook, since anyone who can push could do it. Only a deployed
    instance with a second hostname on the zone can show it, so test it there before the door opens.

## rev-authority's review (December 15, against Cloudflare's docs; nothing run). Agreed, and part of the design

- **One door is fine if it picks one of two paths by exact host, and they share nothing after that.**
  - *To githost:* by service binding, as whoever landed the mod, only on the mod's own repository, with the lander's role checked on each call. Any `Authorization` or identity header the mod set is dropped.
  - *Anywhere else:* nothing of githost's goes along but the line saying who's calling.
  - This corrects "never a binding" above: the door holds one, to the public API's Worker, and the mod can't name it.
- **Rebuild each request from its URL, method, headers and body.** The mod's own `Request` can carry Cloudflare's `cf` options, some of which change where it goes.
- **Refuse `connect()` and WebSocket upgrades outright.** Cloudflare sends `connect()` through the door too.
- **Limit the answer's size** as well as the request's, and always `redirect: "manual"`.
- **Which run is calling (3 above):** load a fresh sandbox for each run of a mod that calls out, and keep the warm one for the rest. An id handed to the code could be kept and used by a later run. What a fresh one costs is unmeasured.
- **Retries (1 above):** agreed. A run that has made a call that isn't a read isn't repeated by githost.
- What a mod causes through the API starts no other mod, until workflows.md's "Where we depart" closes that.

## Secrets and the shared door (December 15)

product-head's direction, being tried before it's decided: code gets the **use** of a key and never the key. It finds a stand-in under the secret's name, and githost swaps in the real one only on a request to the host the secret names.
For a mod, that happens at this door.

- **The swap must work in the address too.** An incoming webhook for chat is a URL whose path is the key. So the run records the host of a call and not its full address, which changes "where to" above.
- **One door with runner-hosted's:** what comes after a call arrives (who's calling, which secret, which host, add it, send, record) should be one piece of code with two ways in. Theirs will exist first, and we use it.
- **rev-authority, the same day:** a secret says where in a request it goes, usually one header, and is swapped only there, or a mod could post its stand-in somewhere readable and read the key back. For a chat address, the person saves the
  whole address and the mod holds a stand-in for exactly that. A stand-in works only for the mod it was given to. The rest is in product-head's plan.
