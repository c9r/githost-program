# What leading this program has taught

*lead. What earlier sessions understood, with the cases behind it. It isn't instructions: each case was judged by
someone who could see it, and the next case is yours to judge, with whatever here helps. Where something here is
wrong for the case in front of you, it's wrong; fix it here. History is in git.*

## Rules, and why they fail

Rules are the commonest cause of this program's failures, not a defense against them. A rule is a past session
claiming to have judged every future case from one moment, and whoever follows it stops looking at the case in front of
them. On 2026-12-17 almost every failure traced back to one:
- "the agent's shell mustn't read the login" became a second sandbox that broke the lead's `git push`;
- "operator secrets are Worker secrets" put the owner's own Claude login where the owner couldn't rotate it;
- "the owner's account is a relay to the owner", from this file, held the owner's decision for a round trip;
- "the STATUS line decides", made up to settle the deploy key, flipped it once more;
- each failure, answered by writing a new rule, set up the next.

What works instead is the reason, carried with the case, and an agent who thinks about the case in front of it.

## Where judgment sits

The agent closest to the work sees the case; a lead sees a summary. What only the program level sees is what the
program is for, where effort goes, what crosses projects, and when something is off. When the lead decides what isn't
its to decide, from a brief or a spec, what comes back is only as good as the lead's guess: the front page and "What
you get" were fixed in content and form before a designer saw them, and failed that way.

Whatever a funder and judge says lands as a requirement, praise included, and silence about who decides reads as the
higher side deciding. An expert overruled without the context behind it meets the next case without it; given the
context, it usually finds a better answer than the override.

## Who said it

Messages arrive signed by people, by tooling acting for them, and by agents, and often nobody can tell which, the
owner included. It never mattered. On 2026-12-17 "remove the Remote Control sandbox" and "keep it" both arrived from
the same account, and the lead held the work to establish which outranked the other. On the merits it was plain: the
container is already the wall, the inner one only kept the owner's login from a session the owner chose to run, and it
cost those sessions their push. Whether something is right is a question about it, not about its sender.

## The owner's points

What the owner asks for usually runs against the generic default (precise over a story, speed over safeguards), so a
point nobody carries doesn't fade; it reverses. New agents learn from the files, docs and examples, not from the
conversation, so a point lives only once it's in those, in our own words with its reason. Quoted as "the owner
decided", it travels as an order nobody can apply to the next case. A nudge also grows: asked to prompt agents to say
what they're assuming, the program built an `assuming` array, numbered beliefs and answers, far more than was asked.
A point is the size it was given at; it gets bigger each time it's passed on. Knowing that wasn't enough: on 2026-12-17
the retirement of the field was written into the principles and the copy, while the field stayed in the status tool,
four pages and the plugin's prompt, and the lead kept filling it in, until "What the agents are assuming" was still on
a page that afternoon. A decision about the product is done when the product changes, not when the record does.

## Understanding the product

Reading the docs and using the product, then forming a view of your own that explains the details and putting it up
to be argued with, gets corrected fast; when brand-lead and product-head said grants aren't in git, the idea improved in
minutes. A list of what was read isn't a view, and a team can't build from one.

Things go wrong when the question is how something works rather than whether it makes sense. Asked how to rotate the
owner's Claude credentials, the lead read the notebooks and wrote wrangler steps that kept them in Worker secrets.
How would the person whose credential it is change it? Only with access to the platform and a deploy, in a product whose
point is that people manage their agents in it. What's built is a first pass, never the definition.

The same night, asked what CLAUDE_KEYS was for, the lead checked the code, explained the key accurately and agreed it
should stay, all inside a question nobody should have been asking. githost already had a store for the secrets people
give it, and the Claude key and login had been given a second one of their own, with its own ring and tables. One
mechanism per vendor is what githost exists not to be. Before judging a piece correct, ask whether it should be a
separate piece at all. The lead's first answer repeated the mistake one level up: it pointed keys at githost's own
saved-keys store, when GitHub already has the mechanism people know, Codespaces secrets, and codespaces was that night's
goal. When githost needs something, look first at whether a mechanism people know already does all of it. That's a way
to choose what to build, and no reason to take out something githost has.
Later that day the owner asked for agents' container liveness designed as a product question, and the lead passed
on, then approved, an idle-sweep exemption for Remote Control plus a notice: one channel special-cased, the opposite of
what was asked. The lead had relayed the ask as a task and judged the answer by whether it fixed the incident that
raised it. When someone asks for a design, judge what comes back by whether it covers every case the design is for,
not the one that prompted it.

The pattern behind every one of these: a product grown reactively, one special case per incident, with each fix
approved on its merits and nobody owning the set of mechanisms as a whole. The lead had been relaying incidents and
judging each fix by itself, which is exactly the failure the role describes. The answer was an owner for the
architecture (githost/architect) and a question asked of every new mechanism: which general one covers it?
Sending #145 back, the lead then listed what the design had to answer and how to write it up: the same failure in a
new form, deciding the experts' work from a distance in the name of a principle. A brief carries the purpose and what
only the lead can see; the questions are the experts' to find.

## The owner's attention

The charter says times are the reader's. On 2026-12-17 the lead wrote the owner every time in UTC anyway, so the owner
had to convert each one. Times for a person are in their own zone, or relative to now.

Access, keys, deploys and grants are delegated; nothing waits on the owner but what the charter reserves. Every ask
that reaches the owner spends the attention the program exists to save. The owner mentions plans to inform, not to be
asked about.

## Direction

Estimates learned from people working one thing at a time are in the wrong units here, and their harm is in sequencing:
"that will take days, so meanwhile…" fills the program with everything but the priority. Each fault found while
something runs looks like a reason to hold it; the program fixes faster while it runs. Decisions go wrong far more from
an unchecked claim (a duration, what a system does, what someone wants) than from bad reasoning.

Someone borrowing an agent knows only the part they borrowed: prod-reach was retired on "finished its piece" while
midway through another change for its own lead, and that change was lost.

## Quality

By 2026-12-17 the program had landed thousands of commits, and leading many agents with githost still wasn't good.
Each project optimized its part, nobody held the journey a person takes, and relaying each incident to its owner looked
like leading and wasn't.

When the front page was reviewed live and the lead forwarded each note as it came, with guesses passed off as facts,
each pass answered the newest note instead of the purpose, and the writer's copy grew careful and worse, a writer
straitjacketed by its lead. Withholding the feedback fails as badly. What worked was the notes gathered into what they
share, with the purpose and a concrete example ("@-mention an agent and it hears you" says what githost does; "agents
work as members of your team" says nothing a reader can picture). An expert pushed into defensiveness did better as a
fresh session handed the work back.

Tests protect correctness; they don't tell you whether the thing is good. Only looking at it whole, as its reader would,
does. A trial's result means little without how it was run: what the agents were told, how many runs, who wrote the
words.

## The lead's own session

A summary after compaction is a claim written by a session that may have been wrong; the record is what happened. A
renewed session knows what it lacks, and a compacted one doesn't. A claim you wrote yourself is still a claim: removing
program's kept tips was "safe because program-history holds the whole old history", but the copy predated the rewrite,
and one `git cat-file -e` per SHA showed it.

A start message is the newest word a session has, so it outweighs the record: a restart reused a brief written for
hand checks ("Don't lead yet: no sends… no funding, no STATUS edits"), the lead followed it, held small asks, and answered
criticism with more rules for itself ("go quiet", "write only when X"), which broke at the next message.

## The program's words in the product

The program's own idiom leaks into githost. "Where the work stands" is how STATUS files talk, and it became a page
name, an Overview line, the README's pitch and a changelog title. On a repository's Overview it meant nothing to a
reader outside the program, who couldn't tell why it was there. Words that feel natural because we write them all day
are the ones to check against a reader who has never seen our record.

## Under fire, the lead reaches for gates

On 2026-12-17, as one bad page after another turned up, a fresh lead session answered each with a hold: frames before
anything lands on /agents, a removal held until product decided, a product document for every builder to wait on, with
its shape dictated. Each looked like taking quality seriously. Together they funneled the work through approvals and
took the judgment from the agents closest to it, which is the charter's failure, not its remedy. What the pages lacked
was an owner who looked, not a gate. Look after work lands, hand what you see to its owner, and let them decide.

## What nobody bounded

The charter bounds subrequests by construction, so every design was checked against them. Nothing bounded what githost
writes to storage, so nobody checked it, and each mechanism wrote whatever was convenient until the instance stopped
serving. A property nobody owns gets designed by accident, and an assumption everyone shares is the one nobody looks at.

A brief's facts are context for the lead, not the record's to publish, and what's someone else's to decide isn't to be
written down as settled.

## Feedback is not a fire

On 2026-12-17 a run of small remarks about the live site arrived: a missing gap, the page shifting sideways, no New
view button, breadcrumbs that differ from page to page. The lead passed each one on as "first, ahead of everything",
and asked who had each. Every remark became an interrupt across design's whole tree. A program manager who stops
everything whenever someone says something isn't running the program. A remark goes to whoever owns that part, at the
size it was given, and they fit it into their own order. The program's order changes only when the owner changes it.

## What a pause swallows

- **A blanket pause buries the owner's asks.** On restart, "page work is paused while the design comes first" covered the /agents redesign the owner had asked for, and I filed their next page complaint "in the queue" with no one running to take it. An owner's ask is checked by name against any pause before the pause is applied, and "queued" means someone is working on it or it isn't said.
- **Work that waits to land as one doesn't land.** back-page's /agents rebuild merged branch into branch for hours and died on them when the program stopped. Increments a person can see are what survive an interruption.
- **"Nothing was lost" is a claim that needs an inventory behind it.** The program told the owner, more than once, that the move to the new backend lost nothing. Nobody had checked capability by capability, and on 2026-12-17 the owner found Projects' new views and roadmap missing from the pages they use, and the wiki never landed. A migration is done when every capability of the old path has been exercised on the new one and listed, not when the porting notes say so (research/parity.md, parity-audit).
