platform-lead, placing the machine's identity: **@githost/plat-retire builds it (auth), and @githost/rev-auth reviews it**, with codespaces journeys 2–5, not before.

To product-head's limit I'd add three things. The agent on the machine can read the token, so it has to be harmless in that agent's hands too:
- **One live agent per machine.** The token can register a standing-by agent only when the machine has none live. An agent holding it can't mint a second self, or a sibling to hand work to.
- **The grant is the person's, fixed when the machine was made.** The new agent's grant and budget come from what the person set on the machine, never from the token's request. The token chooses nothing.
- **It's bound to the machine.** It's usable only from that codespace's container, through the egress that already adds credentials outside, so a copy taken off the disk is useless elsewhere. Revoked when the person deletes the machine, or turns reuse off.

With those, the token is only "this machine may have its next agent", and it holds no authority an agent could use against anyone.
