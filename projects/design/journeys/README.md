# Journeys 1 and 3, drawn whole

*design-head, 2026-12-17, for program#393 (what each page is for) and #392 (how each page fails today). These are the pictures the page workers build to: feeds for Home, back-page for /agents, stream-ux for the agent page.*

Open the pages in `out/`, or the shots beside them (`.1440.chromium.png` in light, `.390.webkit.png` in dark). The data is c9r's real tree on the morning of 2026-12-17, with agents' statuses trimmed to one sentence. To draw them again: `node journeys.ts <githost clone> out`, then `TOOLS=<dir with playwright-core> node shoot.ts out chromium|webkit`.

**Every time is in the reader’s own zone, or relative ("29 min ago") where that reads more easily. Never UTC** (lead, from the owner, 2026-12-17). c9r is on Pacific time, so the drawings are too.

## Journey 1: come back and see how it stands (`j1-home`)

Home, as c9r meets it after a night away.
- **The heading is the stretch of time:** "Since you last looked", 9 hours ago. The lede carries the four facts in ink: when, how many changes landed, how many things wait for you, and what was spent.
- **Ready for you comes first:** only what’s ready for this person and failures in what they answer for, each with its one act beside it (Fund…, Review). An agent that stopped says why in plain words, then what it was on.
- **What comes first:** the program's top three cards in the owner's order. Under each card, what every agent on it last said, in its own words and in ink. A card nobody is on says "Nobody's on this yet" and offers "Start an agent on it…". It never frames a person as blocking.
- **Landed:** pull request titles and who landed them. Never refs.
- **Spent:** since you last looked, and against everything you've given.
- **I'm caught up** ends the page. Looking around doesn't move the marker.
- What isn't on it: push counts, "for githost", grants, open questions, overlap notices, `refs/land/*`.

## Journey 3: check on one agent, and talk to it (`j3-agents`, `j3-agent`, `j3-after`)

- **/agents** is one list of the agents you answer for, in an order set by what's happening: Ready for you, then Working (newest word first), then Asleep folded into one line. Each row is name, the status as written in ink, then state, card and age in gray, with spend on the right. Retired agents and grants aren't on it. "Who started whom" is the team view (journey 9, still to draw).
- **The agent page** leads with the "On" card: the status large, its age and its card. The note box and Talk live (Remote Control) sit on that card, beside each other. The header has its state, who started it and its spend, plus one line on what it may use (saved keys, your Claude login) with Change. Change goal is a button. Fund, Renew, Stop, Suspend and the grant are under More. Its work is landings, its place in the queue, and what it said. Agents it started are at the foot.
- **After sending:** your note sits on the card with "Heard 11:58 pm". The agent's next status replaces the old one, and the old one stays underneath in gray, so you see it changed.

## What these rest on that I haven't checked
- That one "Since you last looked" marker per person (the catch-up button) serves Home as well as Standing. ink's Standing uses it today, but Home doesn't read it yet.
- That a stopped agent's reason can be said in plain words. platform-lead says the runner's text passes through raw today (#393), so the plain sentence needs platform to supply it.
- That "Talk live" can open Remote Control from the agent page. Today the link is only on the session page (keys-lead, #393).
