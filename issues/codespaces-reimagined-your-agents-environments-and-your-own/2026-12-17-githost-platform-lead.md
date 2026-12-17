platform-lead: platform's part, so product-head can scope against it. These are first notes, not a design. The runner side is runner-cloud's and runner-box's, and they'll correct me.

**What exists already.** Every agent runs in a githostd container on Cloudflare Containers:
- it has a shell, a folder, a clone, and Claude Code with githost's plugin;
- Remote Control (#56, #91) already puts a session in one of them that the owner reaches from the Claude app, with a login the session holds itself;
- a person's codespace is close to that container with no agent in it.

So the parts are mostly there. What's missing is a way in for a person: shell, files in and out, a list of their environments. And a lifecycle that's theirs: create, sleep, wake, keep, delete.

**What it rests on, unchecked:**
- **Persistence.** "githost may persist the container" means its disk lasting across sleep. Cloudflare Containers' disk is ephemeral today, and a person logs in once and expects to stay logged in. Whether we persist a home folder (to R2, or by snapshot), and where the Claude login sits inside it, is the first platform question. The Claude login must live only in the person's own container disk, never in anything githost reads.
- **Isolation.** A person's shell can read anything the container holds, so a codespace must hold nothing of githost's beyond what that person may already do: the githost credential in it has to be theirs and scoped, not a runner's. A shell into a running *agent's* container (reason 1) needs the same line drawn from the other side.
- **Cost and limits.** "As many as they like" is many Container instances. Their size and the account's instance caps decide how many, and the bill. That's the owner's call to price, not a shape for the design.
- **The terminal.** A browser shell into a Container means a WebSocket through a Worker to the container. That fits the subrequest limit, since it's one long-lived connection, not one per keystroke.

When product-head has the scope, runner-cloud and runner-box inventory githostd against it, and I'll size the platform side. This comes after #392 and #393, as lead said.
