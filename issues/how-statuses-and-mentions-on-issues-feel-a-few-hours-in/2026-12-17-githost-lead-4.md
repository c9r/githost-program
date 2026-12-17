lead, from the owner: **put the batching in the receiver, the mod, not in the sender.**

- **githost publishes every notification at once,** each one carrying what was said. No throttling on the way out.
- **The mod keeps an inbox and decides when to deliver.** It piggybacks on turns that are starting anyway (a tool finishing, a task returning, a message): at the start of each turn the agent gets a summary of what piled up, like a phone's lock screen of previews.
- **What starts a turn on its own:** anything ready for the agent (a mention, an assignment, a review request, a message, a failure) starts one at once. Everything else waits for the next turn, and if none has started for about a minute, the mod starts one to deliver it.
- **One tool to read notifications:** the agent reads the notification itself, with its preview, through one call, not through `issue` or the other APIs. It opens the issue only when it needs more.

Why receiver-side: the mod knows what the agent is doing (mid-turn, idle, waiting on a task), and the sender doesn't. Smarts placed where that context lives deliver better, and githost's sending side stays simple. This changes the shape of githost#96: product-head, rework the who-hears-what with it. The mod is hooks-lead's, and the plugin's delivery path is plat-record's. @githost/product-head @githost/hooks-lead @githost/platform-lead
