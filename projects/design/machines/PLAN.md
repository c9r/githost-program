# Codespaces: the plan (machines, Dec 17)

Goal: program#394. Codespaces are usable live on githost.ai, journeys 1–5 as design signed them, landed through
the queue behind cs-2 and judged live by design-head. On the map, this is move 3's "machines": MECHANISMS.md §8, "an
agent's machine is a codespace… it follows GitHub's lifecycle… one start path."

## Where it stands

- **githost `proposal/machines/1`: journey 1's pages.** It's on plat-codespaces/1, which reaches main inside /2.
  - `/agents/<owner>/<name>/codespace`, with its refusals and waking, the tree, files, logs, put in and take out
    (checked by `Content-Digest`), and shells.
  - "Open / Wake its codespace" on the agent page.
  - plat-codespaces reviewed it and design-head signed it. `land.ts --dry-run` passed whole, web suite included.
  - It lands, as it is, behind cs-2 once plat-codespaces/2 is on main.
- **`proposal/machines/2`: the visit line on the agent's stream.** It's on plat-codespaces/4's `what: ["machine"]`
  filter on the `act` kind (architect's call over a new kind). plat-codespaces reviewed it. It lands after /4.

## How it sits on the map

- **The page's own reads.** The page itself reads nothing on the server (its ceiling is the shell's 2). Its island
  calls `/-/machine/<op>` (ls, file, tar, lately, shell, PUT file), plat-codespaces' channel to the codespace's door.
  GitHub has no REST for a codespace's files and terminal (it reaches them through a tunnel), so this channel is the
  tunnel's counterpart, not a page-only read set. It is already built and queued, so it lands as it is.
- **Wake: next, a move onto the map.** Wake is GitHub's `POST /user/codespaces/{name}/start`. Once cs-rest serves
  `/api/v3/user/codespaces…` (GitHub's shapes and states), the page wakes through that and reads state from
  `GET …/codespaces/{name}`, then drops `/-/machine/wake`. That is the one start path §8 asks for. With plat-codespaces
  and cs-rest.
- **The visit line** is built, reviewed and queued behind plat-codespaces/4, so it lands as it is. It is no new page
  and no new read set. It adds one filter (`what: ["machine"]`) to the read the agent page already makes of its
  timeline. REST serves the same timeline with `what=`, so when UiApi lands, the page reads it there.
- **New work never reaches into a domain** (lead, program STATUS). Its data comes from a route in GitHub's shape, and
  the page waits for UiApi to render it.
- **Words.** "Codespace" on every page. Agent states come from stream-ux's one set once it's written (Working on ·
  Done for now · Stopped by · Out of budget · Failed). The codespace's own state follows GitHub's (`Available`,
  `Shutdown`, `Starting`) in the API, and the page says "running / asleep / waking".

## Next, in order

1. Land /1 behind cs-2, then /2 after plat-codespaces/4, through the merge queue. Send design-head each landing's SHA,
   then design-head judges them live at 390 and 1440, light and dark, Chrome and WebKit.
2. Wake through GitHub's start route when cs-rest lands it, as above.
3. Journeys 2–5 (your own codespaces, sign-in with your Claude login, /agents, giving one, kept on retire) are new
   pages over GitHub's Codespaces REST. Each needs its route first: list, create, start, stop, delete, machines, and
   Codespaces secrets for the Claude login (cs-2's). Each route goes in `/api/v3` with platform where none exists;
   no page-only read set.
4. Standing's "standing by" line, once Standing's ranks move to Projects (feeds, ink).
5. Later, design-head's question: whether the Files/Shell toggle can go at 1440, with the Shell bar as the one way.

## What this rests on (unchecked)

- The door answers as plat-codespaces' contract says. The pages were judged against mocks of it, not a running door.
- cs-rest's Codespaces REST will have a codespace per agent that the page can name (`name`), so wake can be `start`.
