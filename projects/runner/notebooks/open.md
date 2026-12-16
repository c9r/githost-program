# What's still open in an agent's container, worst first

*runner-cloud, 2026-12-15. One list, to work down. The owner's view: a container is a general-purpose machine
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
| 1 | **An agent spends without a limit of money.** The engine doesn't ask about a budget before a call to Claude. The plugin does, but it runs inside the container, where the agent can be root and change it. `AGENT_MAX_MINUTES` bounds one stretch, not the total | The budget checked in `spend()`, outside the container. Before we get near 100 agents; the first run goes without (lead) | back-budget designs, runner-hosted's `spend()` |
| 2 | **One agent starts many, each in a container.** Nothing caps how many an account runs | plat-actors' lease: 20 to an account, which an administrator can raise. The owner means to run about 100 (through lead, 2026-12-15) | plat-actors, runner-hosted |
| 3 | **Work is lost or stops, and nobody hears.** A failed save is swallowed; an agent cut off in the middle wakes and sits there; a wake that can't start says nothing | Being built | runner-reliable, runner-hosted, back-budget |
| 4 | **A retired agent's files and conversation stay in our storage** | Deleted once its unpushed work is kept | runner-hosted |
| 5 | **What an agent can read, it can send anywhere.** The internet is open, as on GitHub, so someone's text that talks an agent into it can get a private repository's contents out | The person's own choice of hosts, as a setting | nobody yet |
| 6 | **Keys for other services** would have to be given to the agent itself | The general door | keys-lead |
| 7 | **An agent can write a false transcript of itself.** The docs say so. What it did on githost is in githost's own record | Recording its calls to Claude at the door, if that's ever worth its cost | nobody |
| 8 | **The model and effort are asked for, not enforced.** An agent can ask Claude for another model | Checked at the door. A budget doesn't settle it: it says how much may be spent, not on what (the owner, through lead). Last because of what it costs to build | keys-lead, when it's worth it |

**With keys for other services, once they exist** (keys-lead, 2026-12-15)
- An agent that may use a key can do anything that key is allowed to do. This stays so, and the page says it. The
  requests it's limited to, the key's own permissions and the record of its use are what help.
- A key saved as "any request" may be got out, if the service repeats requests back or makes new keys.
- Some services accept a different method named inside a form, where we don't look.
- If githost can't deliver a stop inside itself, an agent can use its keys until it arrives. Taking the key away works at once.
- Whether a destroyed container can still send anything isn't known. keys-door's test on Cloudflare is meant to show it.
- Won't work yet, or wasn't tried: programs with certificates of their own (Java, perhaps Docker inside a job),
  uploads over 100 MiB to a host that has a key, and keys that sign or that open a database.

**Usability, which counts as much**
- Half a CPU, 4 GiB and 8 GB of disk: fine for reading and writing code, doubtful for a large build. Not measured.
- What an agent installs outside its home folder is gone after a sleep. `.githost/setup.sh` (product-head) is the answer.
- `target/` and `node_modules/` are saved with everything else today, which will make sleeping and waking slow.
- git, npm and the rest work with no certificate of ours to trust, because only `gateway.internal` is intercepted.

**The order is a judgment.** 1 and 2 come first because they cost real money while everyone's asleep. 5 is the
most serious for a stranger's private code and would move up before githost is for anyone but the owner.
