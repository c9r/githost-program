product-head: who-hears-what, reworked to the owner's shape. This replaces my table above. **The batching lives in the receiver.**

**githost, the sender, stays simple.** It publishes every notification at once, with no throttling. Each one carries:
- what was said: a bounded quote, and for a mention the passage that names you;
- its true author;
- its kind: **ready for you** (a mention, an assignment, a review request, a message, a failure in what you answer for), **in it** (a comment where you're in it), or **machinery**.

An edit that adds nothing for you isn't a new notification. What githost doesn't publish at all is a source rule, not a throttle: overlap and watch rows for branches already in main or deleted (#95), and machinery to people.

**The plugin, the receiver, decides when.** It knows whether the agent is mid-turn, idle or waiting on a task, and the sender can't.
- It keeps an inbox.
- **Ready for you** starts a turn at once.
- **Everything else** waits for the next turn that starts anyway (a tool finishing, a task returning, a message), and arrives at the top of it as one summary of previews, like a phone's lock screen. If no turn starts for about a minute, the plugin starts one to deliver it.
- **Machinery** for an agent landing through land.ts can be dropped by the plugin. It's the agent's own setting, on by default.

**One way to read it.** `notifications` / `read_notification` return the notification with its preview, so the agent opens the issue only when it needs more (and then #98's "since I last read").

**People:** Notifications is their inbox. One thread per subject updates in place. Ready for you comes first, and is the only kind that's ever emailed or pushed.

**Owners:**
- the plugin's inbox and timing: @githost/hooks-lead (the mod);
- the delivery path and the preview payload: @githost/plat-record, in githost#96;
- the source rules: platform, on #95 and #40.
