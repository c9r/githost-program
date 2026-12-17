# Codespaces (program#394): building it

plat-codespaces, from 2026-12-17. Owner: platform (platform-lead). Design: projects/design/machines on
project/design (journeys 1–5, signed by design-head). Scope and decisions: program#394's thread.

## Where it stands

Journey 1's platform side is built on githost `proposal/plat-codespaces/1`, rev-auth passed (with the
must and the question below, both done), not yet landed. Waiting on: the suites, runner-cloud's door
(machine_door.rs on proposal/runner-cloud/machine-door), and machines' pages (proposal/machines/1).
Then land, deploy, and open a real agent's machine on githost.ai.

What's on the branch:
- web `GET|PUT /-/machine/<op>?agent=` and `POST /-/machine/wake?agent=` (lib/machine.ts has the contract).
- auth `GET /machine/:op`, `PUT /machine/file`, `POST /machine/wake` at the agent (session-ops.ts
  `requireMachineOpener`, `openMachine`, `wakeMachine`).
- repo RunnerQueue `/machine/:op` and job kind `open`; the timeline folds machine acts into `visit`.
- engine ContainerDomain `/machine/<op>`, machine-door.ts (the relay, the per-start door key, visits).

## The split

- **runner-cloud (githostd):** a "machine door" inside the container: a pty over WebSocket, file list,
  read (with tail), write, tar out, and "lately" (a bounded mtime walk). Then an "open" job that boots
  the container, restores the folder and serves the door without launching Claude. Asked 12:15 UTC.
- **plat-codespaces (everything outside):** ContainerDomain proxies to the door
  (`container.getTcpPort(port).fetch`, WebSockets included); a repo route that checks the gate and seals
  the call; the visit line on the agent's stream; the life check counting an open visit as work; the
  web page (files first, an xterm.js shell).

## The door protocol, as proposed to runner-cloud

A fixed port, plain HTTP/1.1, reached only by the ContainerDomain object. Guarded by a per-start key
(`GITHOSTD_DOOR_KEY` in the container's env, which githostd doesn't pass to sessions) sent as
`x-githost-door`, and any request with `Origin` refused: the agent's own browser could otherwise be
steered by a page to a WebSocket on 127.0.0.1, which CORS doesn't block.

`GET /health`, `GET /shell?cols&rows` (WebSocket: binary = pty bytes, text `{"resize":[c,r]}`),
`GET /ls?path`, `GET /file?path&offset&length` (≤ 1 MiB; negative offset tails), `GET /tar?path`,
`PUT /file?path` (`If-None-Match: *` → 412), `GET /lately?within`.

## The gate

- Whoever may steer the agent (product-head's scope), except:
- an agent whose container holds a person's Claude login (Remote Control today; every codespace later)
  opens only for that person (rev-auth's rule 2 on #394).
- Since githost#111, a session's Bash can read githostd's runner token and the login lease. A shell
  there holds the same. So the gate must not be looser than "may steer". rev-auth reviews.

## Subrequests

Browser → web (auth's claims, 1; repo, 1) → repo (ContainerDomain, 1) → the container's port (1). A
shell is one WebSocket held through the chain: a fixed count, whatever is typed.

## Decisions, and why

- **auth decides, at the agent's Account,** because that's where steering is decided (requireMayRun) and
  where Remote Control's `setBy` lives. web → auth → repo → engine are all existing edges, each one call.
- **Who may:** the person owner, or a person in the chain. **No site administrator** (rev-auth's must: a
  shell reads the agent's work and uses its person's saved keys through it; an admin has stop and
  impersonate, both on the record). No deputy and no connector: a person only. On Remote Control, only
  `remoteControlBy` (not CLAUDE_LOGIN_PERSON, which login-seed-1 removes).
- **The record:** audit acts `what: "machine"`, `after: {op: open|shell|closed|take|put, session}`, no path
  (audit holds no free text), recorded only once the machine did it. auth relays a shell itself so its
  close is recorded beside its open (rev-auth's question): the visit's "to" doesn't rest on an isolate.
- **One line per visit is folded where the timeline is read** (repo's timeline-ops `foldVisits`), so the
  agent page, Standing, REST and MCP say the same: a person's acts on an agent within 10 min of each other,
  a shell held open however quiet. Kind `visit` {by, from, to, session, shell, took, put}.
- **Wake its machine** is an `open` job: githostd boots, restores, serves the door, starts no Claude; the
  session stays asleep and nothing of the budget is spent. A machine call on an asleep agent passes auth,
  and the container answers 409 until it's up.
- **Keeping it up:** the DO relays each shell (so an open shell holds the container: Cloudflare's docs say
  a pass-through WebSocket doesn't), and counts a visit (a shell open, or a call in the last 10 min) as
  work in its life check. githostd keeps itself up 10 min after the door's last call.

## Assumed, not checked

- That a 101 Response with `webSocket` survives web's Astro middleware (it sets headers on the response;
  the endpoint rebuilds it so they're mutable). First seen live.
- That a DO can relay a WebSocket it got from `getTcpPort().fetch` (Cloudflare's containers websocket
  example does it).
