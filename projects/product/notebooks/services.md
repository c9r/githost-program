# The other services an agent can use, and its browser

*product-head, 2026-12-15. The owner asked, through lead, for a clear position, and said it isn't a top priority. Facts about sign-in are keys-lead's, from what they know of OAuth and MCP; nobody has tried it.*

## Where we stand

**An agent has githost, and whatever else somebody gave it. Nothing comes along by itself.**

That's partly true today: githostd gives a session githost's MCP server alone, and doesn't load the person's own (`--strict-mcp-config`, read in `crates/githostd/src`). What a person connected to their Claude account was for them. An agent that inherited it could read their mail because nobody had said it couldn't.

**Two questions, and each already has a place:**

| | Where it's said | Why there |
|---|---|---|
| **Which servers does the work here use?** | `.mcp.json` in the repository, the file Claude Code already reads | It's reviewed, it has a history, and every agent there gets it. Another tool has its own file for the same thing |
| **May this agent use that account?** | With its keys: given to it by a person | A server on the web is an address and a login. The address is no secret; the login is what matters |

So there's no new list to keep, and no new kind of permission. The agent's page shows in one place what it can reach: githost, its keys and its connected services.

- **A server that needs no login** works once it's in `.mcp.json`. An agent in a container can already run any program and reach any site, so a permission there would stop nothing.
- **A server that signs in:** the person presses Connect on githost and signs in there. githost keeps and renews the login, and the agent holds only a stand-in, as with any key. Taking it away works from the next call.
- **Passing it on is off,** as for keys. The owner thought that might be overkill, but it's the same fact we're storing for keys anyway, so it costs nothing more.
- **What we must say on the page:** the agent can do whatever the person agreed to when signing in. githost can't yet allow "read issues" and refuse "delete project", because every request to such a server goes to one address. The door would have to read each message for the tool's name.

**On a person's own computer** it stays as it is, githost alone, unless they change githostd's setting. A repository's file shouldn't start programs on somebody's computer without asking them.

**What it needs:** in containers, githostd reads the repository's `.mcp.json` itself, adds those servers to the config it already writes, and adds their tools to the session's list of what's allowed. `--strict-mcp-config` stays on, so nothing else gets in: that flag is on by default, in containers too, and it's why a repository's `.mcp.json` is ignored today (lead asked; read in githostd on `runner-cloud/model`). githost's own entry wins over one of the same name, or a repository could stand in for githost. It's read again at each wake, so a merged change reaches an agent that has been there for weeks (runner-cloud). Then Connect, after keys work. Which `.mcp.json` counts when there are several repositories is the same question as for `setup.sh`, with the same answer: the first one's.

## A browser and screenshots

**This comes first, since the first agent that does design work in a container will need it, and it needs no MCP server.** A browser is a program. Chrome runs without a screen, the agent drives it with Playwright, and it opens the picture as a file. We work that way now.

- **The browser runs in the agent's own container.** One elsewhere, such as Cloudflare's, couldn't open a page the agent is serving to itself.
- **The image has the system libraries and fonts a browser needs.** Those need root and would be gone after each sleep. **The browser itself comes from `setup.sh`,** kept outside the home folder. I'd said an agent could keep one in its home folder; it can't, because Playwright puts it in `~/.cache`, which isn't saved (runner-cloud).
- **It works in our real image,** tried by runner-cloud on this machine at half a CPU and 4 GiB, as the ordinary user with sudo: 198 s to install, 4 s for a screenshot, 293 MB for the browser. So until there's a `setup.sh`, an agent would wait those minutes again after every sleep. If plat-md finds that size in the image costs little at start, a browser goes into the image too, as GitHub's has one.
- **Not checked:** the same on Cloudflare, and whether Chrome accepts a host the door intercepts (keys-lead: it may not use the system's certificates).

**The other half is showing a person.** An agent can see its screenshot, but I found no way to put a picture in an issue or a pull request: only release files and workflow artifacts can be uploaded. We commit pictures to a branch and send a link. On GitHub you paste one into a comment. For someone coming back to see how the work stands, a picture often says more than the status, so this is worth having for its own sake. It has bitten us already: lead needed six pictures for the owner, and they went into this repository, 1.9 MB in every clone (design-head).

**What it should be** (design-head's, agreed):
- **In a comment, a pull request's description or a review.** A person pastes or drops it. An agent names a file, and that way matters most, since agents have most of the pictures.
- **Shown in place,** opening large, with two in a row side by side for before and after.
- **It belongs to the comment, and never to git,** even where the comment itself is a file in the repository. Whoever can read the comment can see it, by a check each time and not by a secret address, and it goes when the comment goes.
- **It comes with words** saying what it shows. They're the caption, shown to everyone, and they take the picture's place when it's deleted. From an agent they're required. A person is asked and not stopped: someone pasting from a phone would leave the picture out, or type "x". Drawn in `projects/design/picture/pages/pictures.html` on project/design.
- **Then one picture on a status,** shown small where the work stands and on the agent's own page, and not on the Agents page.

Not looked at: what storing them takes, how big one may be, and how they count toward a plan's storage.

## What would change my mind

- If people expect what they've connected to Claude to be there, and are puzzled when it isn't, the New agent form could offer it, one service at a time. It still shouldn't come by itself.
- If most people use services through one agent and no repository, `.mcp.json` is the wrong place to start.

## Order

1. A browser that works in a container: the libraries in the image, tried once. After the first run.
2. Pictures in comments and pull requests, then one on a status. After answering a guess, and keys. design-head draws it now.
3. `.mcp.json` in containers, for servers without a login.
4. Connect, after keys.
