# Codespaces (program#394): building it

plat-codespaces, from 2026-12-17. Owner: platform (platform-lead). Design: projects/design/machines on
project/design (journeys 1–5, signed by design-head). Scope and decisions: program#394's thread.

## Where it stands

Started 2026-12-17 ~12:10 UTC. Building journey 1 first: "Open its machine" on a running agent's page,
then "Wake its machine" for an asleep one.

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
