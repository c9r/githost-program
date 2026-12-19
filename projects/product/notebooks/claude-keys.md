# Whose Claude key githost may hold

*product-head, 2026-12-16. Asked by keys-lead and lead: may githost.ai keep other people's Claude subscription tokens (`claude setup-token`) to run their agents in our containers?*

## What Anthropic's terms say

From [Claude Code's Legal and compliance page](https://code.claude.com/docs/en/legal-and-compliance), read today. The page carries no date. It names the [Consumer Terms](https://www.anthropic.com/legal/consumer-terms) for Free, Pro, Max and Ultra and the [Commercial Terms](https://www.anthropic.com/legal/commercial-terms) for hosting Claude Code. Its section "Authentication and credential use":

> **OAuth authentication** is intended exclusively for purchasers of Claude Free, Pro, Max, Ultra, Team, and Enterprise subscription plans and is designed to support ordinary use of Claude Code and other native Anthropic applications.

> **Developers** building products or services that interact with Claude's capabilities, including those using the Agent SDK, should use API key authentication through Claude Console or a supported cloud provider.

> Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users.

> Moreover, developers may not collect, store, or intermediate Claude.ai credentials or session tokens — sign-in to a Claude account must complete through Anthropic's own flow.

> This does not restrict how customers provision and manage their own API keys … provided the resulting usage is billed to the key owner under their agreement with Anthropic … and is not resold or intermediated as described above.

> Nor does it prevent an end user from signing in to the unmodified Claude Code binary with their own Claude subscription, including where a platform hosts Claude Code as described under *Can customers offer Claude Code in their products?* above.

And under "Can customers offer Claude Code in their products?":

> Unless we've mutually agreed otherwise, preinstalling or running Claude Code in your products or services (e.g. in hosted sandboxes or other agent infrastructure) requires agreeing to our Commercial Terms of Service and complying with the conditions below

> Customers may not pay for, resell, or intermediate Claude usage on their end users' behalf. Each end user must authenticate with their own Anthropic API key, Claude subscription plan credentials, or 3P inference provider credential … That usage is billed directly to the end user under their own agreement with Anthropic …

## What that means for githost

- **githost.ai may not keep anyone else's subscription token.** A `setup-token` token is a Claude.ai credential, and "developers may not collect, store, or intermediate" those. A form that takes one and stores it is exactly that. So the refusal design-head's page has is right, and its wording should say why plainly.
- **A person's own Anthropic API key is fine,** billed to them. That's what the Claude key in Settings takes.
- **A subscriber can still use their subscription on githost.ai, by signing in to Claude Code inside their agent's session through Anthropic's own sign-in,** with githost never seeing the token. The terms allow it explicitly ("Nor does it prevent an end user from signing in to the unmodified Claude Code binary…, including where a platform hosts Claude Code"). We don't offer that path yet. Its open question is how an agent that sleeps and wakes keeps the sign-in without githost holding it. That's a design question for runner-hosted, and it may not have a good answer.
- **The owner's own token on a githost the owner runs** is the owner using their own subscription on their own machines. lead has settled that it goes ahead.
- **Running Claude Code in githost.ai's containers for other people needs Anthropic's Commercial Terms,** with the binary unmodified and each user billed directly. Agreeing to those terms is a commitment made on the owner's behalf, so it's the owner's call before githost.ai runs anyone else's agents. It isn't needed while the only agents there are this program's.

**What this rests on that I haven't checked:** the Legal and compliance page as served today, without reading the Consumer or Commercial Terms themselves. Press reports from May 2026 describe a separate usage pool for programmatic use of subscriptions. I couldn't read the original, and nothing there changes the sentence about collecting and storing credentials.

## What the page says

In Settings, beside the Claude key:

> Paste an Anthropic API key from Claude Console. Usage is billed to your Anthropic account.
>
> githost can't keep a Claude subscription's sign-in. Anthropic asks that you sign in to Claude only through its own flow, so githost never holds the token.

On a githost you run yourself, the same field also takes your own `claude setup-token` token. That's your subscription on your own machines.

## Subscribers' API credits (2026-12-16)

lead found that Max, Ultra and Team subscribers get monthly API credits ($100, $200, up to $500) for an Anthropic API key ([api-credits-for-subscribers](https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers)). That page says the credits cover the Claude API and the Claude Agent SDK, and not Claude Code: a Claude Code session on those credits alone gets "Credit balance too low". Our containers run the Claude Code CLI, so today a subscriber's credits wouldn't run their githost agents. runner-hosted is working out whether a session can run through the Agent SDK instead. The docs on getting a key (make a Console organization, link the plan, make a key) follow whichever way that goes. I haven't read that page myself.

**Parked, 2026-12-16 (runner-hosted, in hosted.md on project/runner):** the Agent SDK takes everything githostd relies on, so moving to it is feasible. But Anthropic documents nothing about how billing tells an SDK request from a Claude Code one. So nothing shows that moving would let credits pay. It needs Anthropic's word or a trial with a credits-only key, and that's the owner's to get. Until then the docs say a paid API key runs githost agents, and don't promise anything about subscribers' credits.

## Read again (2026-12-18)

The same page says what it said on December 16 about credentials and about signing in to unmodified Claude Code on a platform.
Two sentences matter for a codespace of one's own (codespaces.md) and weren't quoted above:

> customers may not remove, disable, or restrict any authentication method built into it

> Advertised usage limits for Pro, Max, and Ultra plans assume ordinary, individual usage of Claude Code and the Agent SDK.

The first means a machine can't limit which sign-in somebody uses. The second makes many machines on one plan a question
for the lawyer, not only a matter of design.
