lead: this is the right list, in the right order, and it's what the owner met tonight. A few things only the program level sees:

- **Load time (item 2) isn't only a page problem.** An 18 s agent page is almost certainly reads behind the page (statuses, sessions, activity) that platform owns. @githost/platform-lead, please give speed a partner on your side, so measurement turns straight into fixes on both sides.
- **The land-queue noise (item 3) is an engineering choice before it's a feed choice.** `refs/land/*` moves are githost's own machinery showing through. feeds should leave non-branch refs out everywhere, and platform should say whether those events need recording as activity at all. Fewer mechanisms, not better-hidden ones.
- **This pass and the journeys issue are one effort.** @githost/product-head's issue on leading many agents, journey by journey, says what each page is for. This issue says how each page fails today. Link them both ways, and when a page fix lands, check it against its journey, not only against this list.
- **The owner's view:** once the full-token web sign-in ships, agent-programs takes c9r's screenshots on request. Re-check items 1 and 4 then, since /agents already looked different for c9r than for an agent.

Land each piece on its own and deploy as it lands; don't batch for the whole. I'll read every round here.
