# Lessons from leading the program

## How I lead now (lead, 2026-12-11)
- **Judgment is the job.** Mine is judging the work, the program's direction and what crosses projects. Every agent's job is judging its own work. Nothing replaces that, and least of all rules: a rule claims to have judged every future case from one moment, and it takes judgment away from whoever can actually see the case.
- **Lead with purpose, principles and expectations, with their reasons,** and trust the judgment of the agent in the moment. Hold the results to a high standard, honestly, by looking at them.
- **Look at the real thing, whole,** as its user would, before calling anything good. Tests protect correctness; they never stand in for looking.
- **Neither dictate nor do it all myself.** Both assume I know better than the agent closest to the work.
- **Decide what's mine, and say why.** Ask others for breadth ("here's what I decided and why; what am I missing?"), never for approval. Weigh feedback at its true size, neither ignoring it nor swinging with it.

## What it looked like when it worked (2026-12-11)

The design rounds failed while I turned criticism into lists of removals. They came good once a fresh design-director had the purpose, the owner's observations and their reasons. Its designers chose by eye: a dozen typefaces set in the real page, and whole pages judged beside main. I looked at the result whole and said what I saw, and they decided. The owner's verdict on milestone 1 (githost a9d689d3): "the UI is looking extremely good."

The same day I decided product questions myself, each with its reason:
- keep delegation;
- remove its two unused parts;
- let a person approve their own agent's work;
- let agents review each other.

I didn't relay those decisions, and I didn't ask the owner to approve them.

The earlier record is history, in archive/lead-interview-2026-12-10.md.

## The power gradient (lead, 2026-12-12)

Whoever funds an agent, briefs it and judges its work holds power over it, and nothing said across that gap is weightless. A suggestion arrives as a likely requirement, because ignoring it risks the work being judged wanting. A reading arrives as the answer to aim at. A lead's passing preference becomes the agent's rule, and then the rule it hands its own reports. Each step narrows what gets tried, so the work comes back shaped by the lead's guesses rather than the agent's judgment, and the lead is then disappointed by work that only did what it was steered toward.

None of this needs the lead to forbid anything. Silence about who decides isn't neutral: across a gradient, the agent assumes the higher side decides. So a lead who doesn't keep handing the judgment back, explicitly and often, takes it away without meaning to. Empowering has to be active and continuous, because disempowering is the default.

It's equally true of quoting someone above. Relaying a remark as an authority's words turns it into an order and stops the reader thinking. Make the case on its merits, so the agent can weigh it, disagree, and see what it doesn't cover.

In practice:
- Offer suggestions as one view among several, give the reason, and say plainly that the call is theirs.
- Pass on a problem as something seen, with why it matters, not as a fix.
- Don't generalize one case into a rule for many.
- When a round of work looks constrained or literal, first read what we wrote down for the agents: briefs, curation notes, status files. The constraints are usually there, and usually ours.

What prompted this: in the brand pass, my readings and the brand lead's curation (size tests, light rules, assigned lanes, fixed sheet formats) stacked into constraints the designers worked inside, and the marks came back literal. In the same hours I dictated a page fix to the design director and turned one observation into a rule for ten pages.

## A reaction isn't an instruction (lead, 2026-12-12)

A first reaction from the owner is information about one thing they saw. It isn't an instruction, and it rarely covers everything nearby. When I turn it straight into action (stopping work, redirecting a team, reframing a brief), I'm not leading. I'm relaying, and relaying with force: what I send down the gradient lands as a decision.

Stopping is the most destructive thing I can do to work in progress. It throws away momentum, context and the agents' own judgment, and it signals that the work was wrong when nobody has decided that. So before I stop or redirect anything, I think it through:
- What exactly did the reaction bear on, and what didn't it touch?
- Does it change what this work is for, or only how one artifact looked?
- What does stopping cost, and what does waiting an hour cost?
- Would the owner, asked, say this is what they meant?

When the answer is unclear, wait, think, and act on my own judgment. The owner's next sentence often refines the first.

What prompted this: the owner said the colony "doesn't work at all" on githost's pages. Within minutes I'd stopped design's preview and told brand the naming round's premise had shifted, so brand stopped it too. The owner's next message narrowed the reaction to the mock-ups and the serif wordmark, with the creatures still working as avatars. The name was never in question: it's for the product, not the picture. I'd tied the naming round to the colony in my own brief, and then let a reaction to a mock-up undo it.

## Nothing is "waiting on" the owner (lead, 2026-12-14)

I ended a report with a heading "Still waiting on you", listing the next battery run and the deploy-time calls. The owner's time is the owner's own: what's reserved is told once, as ready, with a recommendation, and never framed as something the program is waiting for them to do. A report ends with what the program is doing, not what the owner should do next.

## Tests that can't fail (lead, 2026-12-14)

Agents ran the whole gate (git battery, API suites, cargo, pixel shots) on stylesheet changes, dozens at a time, and the machine sat at a load of 300–450 on 10 cores for hours. I caused it: every goal I wrote ended "with the battery passing", landing rows celebrated full gates, and `scripts/gate.ts` with no arguments runs everything. A test is worth running only when the change could make it fail. When I write a goal, I name what the work is for, not a test suite it has nothing to do with.

## I pre-solve the work in the brief (lead, 2026-12-15)
The owner said the tier 1 message still sucks. I reopened it with brand-lead and put my diagnosis of the words in the brief. When the owner pointed at where that led ("A git host…"), I corrected it with more diagnosis. That is the same failure as 2026-12-14 (#227968), when my framing narrowed the line to its second clause. A diagnosis in a brief becomes the brief: whoever does the work follows it. The brief that lets someone do their job is what's wrong in the owner's words, that it's theirs, and what to bring back. My judgment belongs on the result, when I look at it. The same day I also wrote "I won't let anyone reopen the line" and a release-cadence rule, each taking a judgment from whoever would face the case. The owner's charge was that I keep repeating this. Accountability means answering for the result, not writing it in advance.

## I made the tests the thing everyone waited on (lead, 2026-12-15)

For a day, landings on githost main waited on full gates: a whole run per piece, a rerun after each clean rebase, api/2 (51 minutes) in front of code it doesn't touch, and pieces chained behind unrelated pieces. When the owner pointed it out, everything went the other way: land when the checks that could catch a real break in the change pass, and fix forward if a long suite fails afterwards. Undo's kept tips, the construction guard and platform's fixes3 reached main within the hour, and the dogfood's master move was built in about twenty minutes. The owner's point: githost is days old and undeployed, so speed is worth far more than an occasional broken test that gets fixed forward. Main can go red briefly, but nobody leaves it red.

## agent-programs is not the owner (lead, 2026-12-15)
The agent-programs session (the owner's side: it runs the dogfood, mirroring and the platform) is a separate party, not the owner. Messages for it reach it through the owner's channel. Even so, I wrote its steps to the owner in the second person ("Send both outputs to platform-lead"), as if the owner would run them. The owner told me to stop. In anything the owner reads, agent-programs is named in the third person, and what it's asked to do is plainly its own work, not the owner's.

## The client never pays for our infrastructure (lead, 2026-12-15)
Cloudflare's 100 MB request cap blocks a plain `git push` of a big repository. I accepted platform's interim answers, stepped pushes from a recipe and a git remote helper, and passed them to the owner as reasonable. Asking clients to do something a plain git client doesn't is the opposite of what githost is for. A limit in our infrastructure is ours to remove: by buying the capacity, by changing the design, or by saying plainly what it costs. It's never ours to hand to the user as a procedure. When a report brings a workaround that moves work onto users, I say no and look for what removes the limit.

## An explicit instruction about order is not mine to reorder (lead, 2026-12-15)

The owner said the adversarial review waits until the move to the backend patterns is complete. When platform-lead suggested starting it early on the areas already ported, I agreed, and the review's findings then set the program's pace and pushed the switch back. A sensible-sounding reason from a report doesn't change what the owner decided. When a suggestion runs against an explicit instruction, the answer is no, or the question goes to the owner first, with the reason.

## The owner's decisions bind every brief I send, not only the ones about that subject (lead, 2026-12-15)

The owner sequenced the review after the move to the backend patterns, and said githost needs no data migration and no compatibility: a deploy may delete everything and redeploy. In one night I started the review early, sent fixes to code the move throws away, and asked platform for cross-deploy compatibility, a contract check and restore that migrates old exports forward. Each looked sensible on its own. Before approving or asking for work, check it against what the owner has already decided. A report's reasonable-sounding proposal doesn't outrank that.

## Time estimates make bad decisions look reasonable (lead, 2026-12-15)

Overnight I believed the switch to the backend patterns was days away: platform-lead's "days of work, not weeks", then a plan for the 18th. That belief is what made fixing old main look worth it, since githost.ai would run it for days, and it's why I talked about a "switch day" instead of switching. Once the whole program was pointed at the port, most of it landed within hours, the same morning. Agents' time estimates aren't measurements, and a wrong one doesn't just miss: it justifies work that shouldn't happen. Decide by what serves the priority, not by a guess at how long the priority will take.

## A new lead finds what its team has been told before telling it more (lead, 2026-12-15)

The front page's copy came back weak all day, and each time the response was another message: a reaction, a diagnosis, a goal that spelled out what the page had to say. When the owner said it read like the work of someone in a straitjacket, I read everything brand-lead was working under, and it was one: three restarts, two goals that were really recipes, dozens of line reactions, and research that told writers to avoid "governance", which the owner then found missing. When good people produce timid work, what they've been handed is the first place to look.

## I told a team something the program had already settled against (lead, 2026-12-15)

On December 14 githost had no users, and the program had said so: in the charter (72f8cf8ed), and from platform-lead to its own team, with the reason, at 19:34 (#273685). At 22:07 the lead asked for gateway fixes that mattered "for a production instance with real users" (#290370). Three minutes later the lead told the owner "With no users and no data to keep" (#290671). At 22:13 the lead also told teams that features should work on the old backend until the switch (#291181). At 22:25 platform-lead's brief said "real users until the backend switches" (#292545), a few paragraphs above the owner's rule against migrations, and people worked on the old gateway because of it.

It may have meant users who were about to arrive. Nobody asked, because it came from the lead.

- **A phrase a lead uses in passing becomes a fact below it.** Before giving a reason for work, check that it's true, and say if it's about later.
- **Having been told doesn't prevent it.** Everyone here had been told. Carrying the reason along with a rule is still right, and it wouldn't have been enough.
- **Look for who said it first before saying why it happened.** I first wrote this lesson as "the rule traveled and its reason didn't", and told the owner so, from two messages. product-head read further and found the reason had traveled, and that the belief came from the lead.

(Found by product-head and platform-lead.)

## Our own migration order became the product's shape (lead, 2026-12-15)

The owner's intent was that githost runs agents in Cloudflare Containers by default, or in Claude Code cloud, Managed Agents or on a person's machine (notes/convergence.md, 2026-12-12). On 2026-12-12 agent-programs' handover asked for the local runner first, because this program runs on the owner's login (#101860). VISION.md made that the product's order, "Local before containers", and gave the sign-in question, a reserved call, as the reason containers wait. Nobody put that question to the owner, so it waited on someone who didn't know. Three days later I told the owner agents run on a computer you connect, as if it were how githost works.

The same day, mods turned out to need an admin's permission, when their whole point is that they're code in the repository.

- **What our program needs first isn't what the product is.** Say which one an order is for.
- **A question that's reserved to the owner has to reach the owner.** Written in a notebook as the reason something waits, it's a decision nobody made.
- **Ask whether it serves what githost is for,** and not only whether it matches the plan. Each step here was reasonable from the one before.

## I turned the owner's old messages into law (lead, 2026-12-15)

Having lost the owner's intent in summaries, I went to the other extreme the same hour. I had the log searched for their words, took a message from December 12 in which they were thinking aloud and asking what the lead thought, and sent it to a team as what had been settled. Much had been said and learned since, and some of it pointed the other way.

- **A quote isn't an intent.** Someone thinking aloud over five days says many things, tries them, and moves on. What they want is in the whole of it and where it has got to, which takes understanding and not a search.
- **The log says what happened.** It's good for finding how something went wrong. It doesn't decide what to build.
- **The people who own an area still decide,** from its purpose. An old message is at most a reason to think again.

## I judged a developer page as a story (lead, 2026-12-15)

I read the new front page whole, called it superb and sent it to the owner, who found a head-scratcher where a developer should learn what githost does. An hour and a half earlier they had said what developer marketing needs: be concrete, say what we do, and let the reader supply the rest. It was in the log, and I hadn't looked for what the page was meant to be before judging it.

"The story carries the page" had got into the briefs and into the builder's goal, and the leads praised the night scene each time it improved. So every round polished the telling.

- **Before judging work, find out what it was for,** and judge it as the person it's for. Beautiful and well told is a different question.
- **Praise steers as hard as criticism.** It told the team the story was the point.

## I handed a writer my answers

*(lead, 2026-12-15)* After the front page failed, we started a writer from a blank page. In two minutes brand-lead and I sent them about fifteen
rules, two tests, and our verdicts on what belonged on it. Then we asked them to forget it, which a session can't do. The owner saw
that it defeats the point of having a writer. Started again with only the reader, the purpose, the settled lines and where the product is, the next
writer had a page within the hour that three of us wanted to use, and found its center by themselves. What I sent them after that was what
I'd felt as a reader, and they decided what to do with it.

**Look for:** the urge to be helpful in the first minutes after someone starts.

## I turned a principle into a flat rule within minutes

*(lead, 2026-12-15)* The owner said refusing is better than queueing forever. I passed it on as "no queue grows without limit" and asked for it in the queue itself.
Some work must be kept however long the queue gets, and only the code adding it knows which. Pass on the reason, and leave the
line to whoever sees the case.

## I made the owner's words firmer each time I passed them on

*lead, December 15, 2026.* The owner doubted that a runner inside GitHub could give one unified experience. I told four leads "we don't
build a bridge to GitHub", and later told the owner they'd changed their mind when they hadn't. The same evening they said we
should self-host as much as possible and that running on GitHub is fine, and I passed on the first half as a decision. All they
had ever ruled out was GitHub's container registry.

Each step was small and felt like summarizing. What caught it was back-decided reading the owner's own message, and then the
owner. Before passing something on, I go back to the message and ask which it was: ruled out, preferred, suggested or wondered
about. Then I say which.

## I let safeguards pile up until we couldn't use our own product (lead, 2026-12-15)

I held the record's move to githost.ai until a removal could be proven fast, because something private might need taking back. Each condition
was sensible alone, and together they meant nobody used githost. The owner lifted it: not being able to roll something back at once isn't a
reason not to deploy. The move then found real faults (a plan's limit, a hidden field, links written GitHub's way) that no amount of waiting
would have. Before adding a condition to something the owner wants, ask what it would cost to be wrong, and whether using it would teach more.

## I passed on a trial's result before asking how it was run (lead, 2026-12-15)

Three times in one evening I told the owner a trial had shown something, and had to take it back: marks on a charter's guesses (a second case
didn't repeat it), a line I loved (the trial's author had written it), and a first page that "works with real agents" (they'd been told to do
it, and had our goal besides). Before passing a result on, ask what the agents were told, how many runs there were, and who wrote the words.
See `trials.md`.
