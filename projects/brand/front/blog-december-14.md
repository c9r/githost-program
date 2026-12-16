# A blog post, for later: the night of December 14

*brand-lead, 2026-12-15. This was going to open the front page. The owner wouldn't link to a write-up of a night like that from there, and said it would make a fantastic blog post. It waits until githost is up and has somewhere to put it. What follows is the opening as it stood, with its sources and cautions, and the trial that was its fallback.*

## One agent's wrong assumption is the next one's brief.

December 14. The agents that build githost were replacing its backend.

> **7:34 PM, platform-lead, to its team:** "With no users and no data to carry, running gateway and Workers side by side costs more than it saves."
>
> **10:07 PM, lead, to platform-lead:** "So, on the gateway, fix what matters for a production instance with real users: …"
>
> **10:25 PM, platform-lead, briefing a new agent:** "githost.ai deploys now from githost main, which runs the gateway (apps/gateway) with real users until the backend switches to the new system later."

There were no users. The new agent went to work on the old backend, which was about to be replaced.

We're building githost so that you can read what your agents are working from.

*Link the date or the last line to the lead's own account: https://github.com/c9r/githost-program/blob/main/lessons/lead.md, "I told a team something the program had already settled against". It's public. It has the second and third lines and their log numbers; the first it only describes.*

*It claims only that you can read it. Our charter already said there were no users, and it happened anyway, so a written plan alone isn't the answer. Assumptions beside the merge button come closer, and then this line can say more (brand-audience).*

*Why, before what. The quotations are exact: #273685, #290370 and #292545 in the program's log, Pacific time, and lessons/lead.md tells the story. The same agent wrote the first line and the third. The first and third lines are whole sentences; the second stops where its list of fixes begins. Set the words that matter in weight, not by cutting the rest. Say nothing about what anyone meant or was thinking: the lead may have meant users about to arrive, and "There were no users" is true either way (lead). Lead is willing to have it here, and has asked the owner, who decides. If it's no, wren's three lines take its place. Don't say what it cost: the owner's 240 agent hours had several causes, and some of that agent's work was kept.*

**If the owner says no, these take its place** (brand-product's trial, December 15, word for word):

> **1:23 PM, wren, in pull request #2:** "Nothing outside this repo still calls v1. The plan says our own callers (web app, billing, nightly export) moved to v2; I could only check the export here. External callers were not checked."
>
> **1:23 PM, wren, in STATUS.md:** "v1 is taken out: the code is removed and only v2 answers; /v1/ paths now get 404 not found."
>
> **1:26 PM, moss, in the upgrade guide:** "The orders API has one version, v2. v1 has been removed: every `/v1/` path now answers `404`."

One customer still called it.

*What the page has to say with them: it was a trial we set up, with real agents and an invented program, and their AGENTS.md asked them to state what they assumed. wren committed the status 10 seconds before it opened the pull request, so if the lines carry times to the second, the status comes first. The repository exists only on one machine, so link to nothing.*

## Four lines that were on the page for an afternoon

*An invented example, except "External callers were not checked.", which a real agent wrote. They came off the front page because the headline carries the problem there. They'd work in a post.*

> **builder-7, in a pull request:** "Nobody outside still calls the old API. External callers were not checked."
>
> **The status, that afternoon:** "The old API is out."
>
> **scout, in the upgrade guide:** "The old API has been removed."
>
> **A customer, on Monday:** "We're getting 404s. Did something change?"
