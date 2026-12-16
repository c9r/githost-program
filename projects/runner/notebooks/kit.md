# What a program gives its agents on githost: MCP servers, settings, browsers

*runner-kit, 2026-12-15. The switch's rows for the browser, MCP servers and program settings
(switch.md).*

## Status and next (runner-kit, 2026-12-16, before moving to githost.ai's containers)

Everything in the goal is on githost main and works on run.githost.ai: the program's settings, its
MCP servers, Chrome, and WebKit on the `web` image. Nothing of mine is unlanded; my local branches
are landed or obsolete.
- **Open:** lead to add `PROGRAM_WEBKIT: "ws://127.0.0.1:7701/"` and `PROGRAM_WEBKIT_PLAYWRIGHT:
  "1.66.0"` to githost/program's `.githost/settings.json` env (asked through runner-cloud; I don't push
  program main). Then switch.md's Browser row has nothing left.
- **Next:** see it once on githost.ai itself. A `githost/program` role started with start_agent (and
  one with `image: "web"`) should report cloudflare-docs' tools, PROGRAM_BROWSER and, on web, WebKit:
  the same as tools/kit-check.ts's task, which used operator/rk-kit on run.githost.ai. Stop the agent
  afterwards.
- Watch: plat-md's narrowed image inputs (crates/githostd/Dockerfile build stage, approved by me) and
  images built on githost.ai's own Actions; the standard image's cold start (23 s on one sample, 14 s
  before).

## Where it stands

- On githost main: 489b08362 (kit read with the role, kit.rs, browsers.ts, Chrome in the image).
- WebKit, as a second image an agent asks for at start (`image: "web"`), is on githost main as
  27e955a08 (commits a31cbab21 and 2ad633ffa; landed with land.ts 2026-12-16, sh-cfdeploy reviewed). **Works on run.githost.ai** on that code: rk-kit1 started with `IMAGE=web
  tools/kit-check.ts start` cold-started in 27 s, webkit.connect($GITHOST_PLAYWRIGHT, header
  x-playwright-browser: webkit) gave WebKit 27.2, Chrome both ways 160.0.8195.19, / 1.9G used of
  7.5G. A standard agent (rk-kit2) on the same deploy: 23 s cold start (14 s on ad369cb12; one sample,
  likely the first pull of the standard image's changed tag), 1.5G used. Both stopped.
- **Works on run.githost.ai** (2026-12-16, main ad369cb12, agent image 2.53 GB, standard-1):
  `tools/kit-check.ts` made operator/rk-kit with a role and both kit files, and started rk-kit1 in
  that role ($0.30). The agent reported:
  - cloudflare-docs' tools in its session; a real search answered ("Durable Objects alarms": Glossary,
    then Alarms).
  - `cf-expanded`, whose URL is `https://docs.mcp.cloudflare.com/${KIT_PATH}` with KIT_PATH from the
    program's settings env, had tools: Claude Code 2.1.348 expands `${VAR}` in githostd's
    --mcp-config from the settings env. That's the path a saved key's stand-in takes into a
    server's headers.
  - PROGRAM_BROWSER (from the program's settings, over githostd's blank) and GITHOST_BROWSER,
    GITHOST_PLAYWRIGHT, GITHOST_PLAYWRIGHT_VERSION set; playwright-core@1.66.0 drove Chrome
    160.0.8195.19 both by connectOverCDP and by chromium.connect.
  - `df -h / /home/agent`: one /dev/vdb, 7.5G, 1.5G used, 5.9G free. Less used than the 2.53 GB
    image, so the image looks not counted against the instance disk (runner-box to confirm).
- The program's own files are on githost/program's main (fd96205f1, lead): cloudflare-docs and
  PROGRAM_BROWSER. Not yet seen with a githost/program role on githost.ai itself (same code; githost.ai
  deploys after run).

## Decided, and why

**A program's additions are two files in its repository, in Claude Code's own formats:**
`.githost/settings.json` (settings) and `.githost/mcp.json` (`{"mcpServers": …}`). Read with the role's
guide (record-guide.ts), at the same commit, in the same engine call, so no new subrequest. They ride
the start/renew/resume job as `kit`; githostd keeps it on the session (state.json, which survives
sleeps) and lays it under its own settings at every launch (crates/githostd/src/kit.rs).
- Not the program's `.claude/settings.json` / `.mcp.json`: those configure a session *in* that
  repository (here: agent-programs' program-mod plugin and cloud.sh), which isn't what a githost agent
  is. A separate pair keeps "what my agents on githost get" its own decision.
- Program-wide, not per role: one place, and nothing yet needs a role to differ. A per-role file
  would be easy to add beside `roles/<role>.md` if one does.
- A file that doesn't parse refuses the start (422), as a `.githost/config` that doesn't parse does.

**githost's settings win.** env, sign-in (`apiKeyHelper`, login settings, `ANTHROPIC_*`,
`CLAUDE_CODE_OAUTH_TOKEN`, `CLAUDE_CODE_USE_*`), `GITHOST_*`, sandbox, and githost's own MCP server
can't be replaced. `permissions.allow` is a union; `defaultMode` is dropped (bypass asks a person to
accept a disclaimer). Each program server's tools are allowed (`mcp__<name>`), since dontAsk would
otherwise deny them.

**Safe for anyone's agents.** Nothing in a kit is a secret (it's in a repository and the agent can
read the session's files). A server needing a key writes `${NAME}` in its headers: Claude Code expands
it from env, where a saved key is the door's stand-in. On a person's registered machine only network
MCP servers (http/sse, no headersHelper) are taken: settings, hooks and stdio servers would run
commands outside the sandbox the person set. A role names no more than its starter can read, as
before, so a kit is no more than what the guide's text could already ask of the agent.

**Browsers live in the agent image**, not a Container of their own or Browser Rendering:
- Web work drives servers on the container's loopback (wrangler dev, astro), which neither a separate
  Container nor Browser Rendering can reach; and Browser Rendering has no WebKit.
- Measured (arm64, uncompressed layers): Chrome headless shell with its deps 665 MB; with WebKit
  1.43 GB (WebKit's gstreamer and friends are most of the 770 MB difference). Everyone's image is one
  image (runner-box: 2.53 GB with Rust + pnpm). runner-cloud's call: Chrome now (a dev machine has a
  browser, like gh); WebKit waits on two measurements on run.githost.ai, a cold start at ~1.5 vs ~2.5
  vs ~3.9 GB, and whether the image counts against the instance's disk (`df`). Cold start barely
  moving and a separate disk: WebKit into everyone's image (one line: `chromium webkit`, and
  GITHOST_PLAYWRIGHT serves it as is). Otherwise a program image picked with `size`, or installed
  into the agent's home when needed.
- `browsers.ts` (crates/githostd/browsers), started and restarted by githostd with a cleared env:
  `ws://127.0.0.1:7700/chromium` is DevTools, a fresh Chrome per connection (connectOverCDP from any
  Playwright version, as $PROGRAM_BROWSER is today); `ws://127.0.0.1:7701/` is `playwright run-server`,
  a browser per connection (`chromium.connect`; `webkit.connect` once WebKit is in) at the image's
  version. Sessions get GITHOST_BROWSER, GITHOST_PLAYWRIGHT, GITHOST_PLAYWRIGHT_VERSION. Chrome runs `--no-sandbox` (the container is the boundary;
  its namespaces sandbox can't start in one).
- Seen working in a Linux container built from the same layer (Chrome over DevTools twice, fresh
  each time; Chrome through Playwright's server; earlier, WebKit 27.2 too). Navigation to the web wasn't checkable here (this machine's proxy breaks TLS in Docker).

## Open

- Found and fixed before landing: githostd blanks PROGRAM_BROWSER (session_env BLANK, against leaks
  between sessions on a person's machine), and githost's env wins, so the program's value would have
  been emptied. A variable githost only blanks now yields to the program's.
- WebKit is a requirement for design's move (runner-cloud, 2026-12-16), not optional. Where it lives:
  everyone's image (one line) or a program image picked with `size`, decided from runner-box's
  cold-start and `df` measurements. Ruled out: installing into the agent's home. The browser (~280 MB)
  would ride every memory save, and its ~500 MB of apt libraries sit outside home, so every wake
  would install them again. When it lands, the program's settings.json adds
  PROGRAM_WEBKIT=ws://127.0.0.1:7701/ and PROGRAM_WEBKIT_PLAYWRIGHT. design-head has been told.
- "The network a program allows": a container has the internet, and keys go through the door, so
  there's no allowlist to carry; nothing built.
- A role recast on a live session keeps its launch's kit until the next start.
- Skills (the program's `.claude/plugins/backend/skills`) aren't part of this; an agent that clones
  the program repository has them as files but Claude Code doesn't load them from there.

## WebKit: a second image, chosen at the start (2026-12-16)

- **Measured.** WebKit in everyone's image: cold start 14 s -> 25-51 s (runner-box, standard-4), and
  ~360 MB more disk used at start; the image itself doesn't count against the instance disk. By the
  test set in advance (seconds, not tens), WebKit stays out of everyone's image. It works: rk-kit1 on
  34b993e8c reached WebKit 27.2 by `webkit.connect($GITHOST_PLAYWRIGHT)`.
- **Ruled out: installing it on first use.** `playwright install --with-deps webkit` in a running
  container took 229 s here, and its system libraries sit outside the saved home, so every container
  start would pay it again.
- **Chosen: image "web", picked at the start like `size`** (runner-cloud agreed; not in the program's
  .githost files, since a start is where an agent's machine is chosen). Cloudflare's durable_object
  scheduling policy, which the engine already uses, lets one class carry up to 100 named images and the
  object pick one at each start(), so no new class or migration. Branch proposal/runner-kit/web-image:
  the app half (lib agent-image.ts, auth, runner-queue v5, engine, mcp, api) and the deploy half
  (Dockerfile stages `agent`/`web`, a class listed once per image with a build `target`, the tag
  folding a target only when set, CI and selfhost building the stage). The deploy half waits on
  `workflows: write` for runner-kit's grant (images.yml).
- **Done** (2026-12-16): sh-cfdeploy reviewed it, it landed on main at 27e955a08, and run.githost.ai deployed it
  without trouble (the two-image engine application applied in place). Measured above. design-head has
  been told. Asked runner-cloud to have lead add PROGRAM_WEBKIT=ws://127.0.0.1:7701/ and
  PROGRAM_WEBKIT_PLAYWRIGHT=1.66.0 to the program's .githost/settings.json. Those variables mean
  something only on the web image; on the standard one, port 7701 still serves Chrome, but WebKit isn't
  installed.
