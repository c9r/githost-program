# What's still open in an agent's container, worst first

*Started by runner-cloud, kept by rev-authority since 2026-12-15. One list, to work down. The owner's view: a container is a general-purpose machine
that we tighten over time, and how usable it is counts as much as how controlled it is. So each row says what
could happen today, and nothing here is a reason to hold back ordinary use. Add to it, reorder it, and delete a row when it's on
main.*

**What already holds** (by reading and by tests on this machine; not yet seen on Cloudflare): the Claude key or token never enters a
container, it goes only to Claude's API and only for the calls an agent needs, and removing it stops the next
request. Each agent has its own container, its own saved folder and a token an hour long. No runner credential exists to steal.

**What would hurt most is one person's agent reaching another's work, keys or machine** (product-head and keys-lead
put it first). It isn't a row only because the design rules it out, as above. If the run on Cloudflare, or
keys-store's tests, show otherwise, it goes to the top.

| | What could happen today | What would close it | Who |
|---|---|---|---|
| 1 | **An agent spends without a limit of money.** The engine doesn't ask about a budget before a call to Claude. The plugin does, but it runs inside the container, where the agent can be root and change it, so it holds an honest agent only. `AGENT_MAX_MINUTES` bounds one stretch, not the total | The budget checked in `spend()`, outside the container. Wanted before we get near 100 agents, not before the first (lead) | back-budget designs, runner-hosted's `spend()` |
| 2 | **One agent starts many, each in a container.** Nothing caps how many an account runs | plat-actors' lease, 20 to an account, which an administrator can raise: the owner means to run about 100 at once (lead) | plat-actors, runner-hosted |
| 3 | **Work is lost or stops, and nobody hears.** A failed save is swallowed; an agent cut off in the middle wakes and sits there; a wake that can't start says nothing | Being built | runner-reliable, runner-hosted, back-budget |
| 4 | **A retired agent's files and conversation stay in our storage** | Deleted once its unpushed work is kept | runner-hosted |
| 5 | **What an agent can read, it can send anywhere.** The internet is open, as on GitHub, so someone's text that talks an agent into it can get a private repository's contents out | The person's own choice of hosts, as a setting | nobody yet |
| 6 | **Something planted in an agent's home folder comes back.** The folder is saved and restored, so a changed shell profile or setting from one bad page is there again after every sleep, and a renewed session finds it too | "Start again with a clean machine", which a person chooses when they suspect something, never an ordinary wake (product-head). It keeps the conversation and pushed work; memory and unpushed work in the home folder are lost, and the page says so. Showing what changed there would help them decide | nobody yet |
| 7 | **An agent's token works from anywhere for its hour.** Code in the container can send it out, and destroying the container doesn't end it. Stopping the agent takes away everything but reading and saving work to a new `ended/` branch, at once and whether or not its container answers (on main since 2026-12-15, read and not tried). So after a stop it can still read private code until the hour is up. Revoking the agent ends that too | Taking it only from the agent's own container, if that's ever worth its cost | nobody |
| 8 | **Keys for other services** would have to be given to the agent itself | The general door | keys-lead |
| 9 | **An agent can write a false transcript of itself.** The docs say so. What it did on githost is in githost's own record | Recording its calls to Claude at the door, if that's ever worth its cost | nobody |
| 10 | **The model and effort are asked for, not enforced.** An agent can ask Claude for another model. A budget doesn't settle this: it says how much, not on what (the owner) | Checked at the door | keys-lead, when it's worth it |

**Around the container, not in it** (rev-authority)
- **Anyone who may start an agent may start it on any of its owner's computers.** There an agent runs as the person
  whose computer it is, and can read most of their files. What closes it: each computer says who may start agents on
  it, only its owner to begin with (product-head's design, agreed). runner-hosted builds it after the first run, and
  rev-authority reads it. A person's computer also needs the sandbox to be there or the agent not to start, which is
  runner-cloud's.
- **Whoever can deploy to our Cloudflare account can replace the engine,** and so read the Claude key or token it
  holds. Every agent on the owner's machine can use that login today. What closes it: a deploy credential only the
  deploying agent holds. selfhost-lead has it. It comes after the first run and after the record moves, and before
  a stranger signs up; sooner if it's small (lead).

**With keys for other services, once they exist** (keys-lead, 2026-12-15)
- An agent that may use a key can do anything that key is allowed to do. This stays so, and the page says it. The
  requests it's limited to, the key's own permissions and the record of its use are what help.
- A key saved as "any request" may be got out, if the service repeats requests back or makes new keys.
- Some services accept a different method named inside a form, where we don't look.
- If githost can't deliver a stop inside itself, an agent can use its keys until it arrives. Taking the key away works at once.
- The key is taken out of answers as a second layer only. An answer asked for in two pieces that split the key shows
  both halves, so naming the requests is what protects it (rev-authority).
- A key's host must not replace a way out that's already there, above all Claude's, and can't be one of githost's own
  (rev-authority; for the branch that turns keys on).
- Whether a destroyed container can still send anything isn't known. keys-door's test on Cloudflare is meant to show it.
- Won't work yet, or wasn't tried: programs with certificates of their own (Java, perhaps Docker inside a job),
  uploads over 100 MiB to a host that has a key, and keys that sign or that open a database.

**Usability, which counts as much**
- Half a CPU, 4 GiB and 8 GB of disk: fine for reading and writing code, doubtful for a large build. Not measured.
- What an agent installs outside its home folder is gone after a sleep. `.githost/setup.sh` (product-head) is the answer.
- `target/` and `node_modules/` are saved with everything else today, which will make sleeping and waking slow.
- git, npm and the rest work with no certificate of ours to trust, because only `gateway.internal` is intercepted.

**The order is a judgment.** 1 and 2 come first because they cost real money while everyone's asleep. 5 is the
most serious for a stranger's private code and would move up, with 6, before githost is for anyone but the owner.
6 and 7 are by reading, not tried (rev-authority).
