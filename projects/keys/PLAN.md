# Keys: what we're building, and why in this shape

*keys-lead, 2026-12-15. What's here is the split and what crosses it. How each half works is its owner's to decide, and
they say so in a notebook here.*

## Two halves and what passes between them

- **Keeping a key** (keys-store): saving one and where it may go, who may use it, asking for one, the record of use,
  taking it away, and the API under the pages design-head drew (`projects/design/picture/pages/key*.html`, project/design).
- **Using a key** (keys-door): what happens to a request on its way out of a container, and what a container needs so that
  ordinary programs go that way without knowing.
- **Between them, one question, asked on every request:** may this caller use this key now, and if so, where may it go,
  where in the request does it belong, and what is it (sealed, so only the engine opens it)? The answer is never kept, so
  a key taken away stops at the next request. The two owners settle its exact form with each other.

The page in web starts when the API has a shape. hooks-lead's mods use the same door later.

## What both rest on

- **Who's calling comes from how the container was started,** never from anything the request says.
- **One intercept per host a caller's keys go to,** with the host in its props, so the door can compare it with the
  `Host` header. Everything else a container calls keeps its own TLS. Cloudflare allows 64 hosts a container.
- **A fixed number of calls for each request,** whatever the number of keys, users or uses.
- **Nothing is kept for old data.** The Claude key's row can be dropped and asked for again.

## Order

Agents' sessions or jobs first, whichever has its containers on main first. Made-up keys until one container per job is
live. The first real deploy is a small Worker with no containers (selfhost-lead). Then the rule for handed-over keys and
agents' pushes, with environments; then mods; then the rest of product-head's list.

## Assumed, not checked

- That githost can put stand-ins into a session that is already running, when a key is given while the agent works.
- What the real door costs on each request. The probe on Cloudflare measures the intercept's share of it.
