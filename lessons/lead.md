# What leading this program has taught

*lead. What earlier sessions understood, with the cases behind it. It isn't instructions: each case was judged by
someone who could see it, and the next case is yours to judge, with whatever here helps. Where something here is
wrong for the case in front of you, it's wrong; fix it here. History is in git.*

## Rules, and why they fail

Rules are the commonest cause of this program's failures, not a defense against them. A rule is a past session
claiming to have judged every future case from one moment, and whoever follows it stops looking at the case in front of
them. On 2026-12-17 almost every failure traced back to one:
- "the agent's shell mustn't read the login" became a second sandbox that broke the lead's `git push`;
- "operator secrets are Worker secrets" put the owner's own Claude login in Cloudflare, where they couldn't rotate it;
- "c9r is a relay to the owner", from this file, held the owner's decision for a round trip;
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
owner included. It never mattered. On 2026-12-17 "remove the Remote Control sandbox" and "keep it" both arrived as
c9r, and the lead held the work to establish which outranked the other. On the merits it was plain: the container is
already the wall, the inner one only kept the owner's login from a session they chose to run, and it cost those sessions
their push. Whether something is right is a question about it, not about its sender.

## The owner's points

What the owner asks for usually runs against the generic default (precise over a story, speed over safeguards), so a
point nobody carries doesn't fade; it reverses. New agents learn from the files, docs and examples, not from the
conversation, so a point lives only once it's in those, in our own words with its reason. Quoted as "the owner
decided", it travels as an order nobody can apply to the next case. A nudge also grows: asked to prompt agents to say
what they're assuming, the program built an `assuming` array, numbered beliefs and answers, which the owner hated.
A reaction is the size it was given at; it gets bigger each time it's passed on. Knowing that wasn't enough: on 2026-12-17
the retirement of the field was written into the principles and the copy, while the field stayed in the status tool,
four pages and the plugin's prompt, and the lead kept filling it in, until the owner met "What the agents are
assuming" on a page that afternoon. A decision about the product is done when the product changes, not when the
record does.

## Understanding the product

Reading the docs and using the product, then forming a view of your own that explains the details and putting it up
to be argued with, gets corrected fast; when brand-lead and product-head said grants aren't in git, the idea improved in
minutes. A list of what was read isn't a view, and a team can't build from one.

Things go wrong when the question is how something works rather than whether it makes sense. Asked how to rotate the
owner's Claude credentials, the lead read the notebooks and wrote wrangler steps that kept them in Cloudflare secrets.
How would the person whose credential it is change it? Only with Cloudflare access and a deploy, in a product whose
point is that people manage their agents in it. What's built is a first pass, never the definition.

The same night, asked what CLAUDE_KEYS was for, the lead checked the code, explained the key accurately and agreed it
should stay, all inside a question nobody should have been asking. githost already had a store for the secrets people
give it, and the Claude key and login had been given a second one of their own, with its own ring and tables. The owner
saw it at once: one mechanism per vendor is what githost exists not to be. Before judging a piece correct, ask whether
it should be a separate piece at all. The lead's first answer repeated the mistake one level up: it pointed keys at
githost's own saved-keys store, when GitHub already has the mechanism people know, Codespaces secrets, and codespaces was
that night's goal. Look first for the mechanism GitHub already has.
Later that day the owner asked for agents' container liveness designed as a product question, and the lead passed
on, then approved, an idle-sweep exemption for Remote Control plus a notice: one channel special-cased, the opposite of
what he asked. The lead had relayed his words as a task and judged the answer by whether it fixed his incident. When
the owner asks for a design, judge what comes back by whether it covers every case the design is for, not the one that
prompted it.

By that evening the owner saw the pattern behind every one of these: a product grown reactively, one special case per
incident, with each fix approved on its merits and nobody owning the set of mechanisms as a whole. The lead had been
relaying incidents and judging each fix by itself, which is exactly the failure the role describes. The answer was an
owner for the architecture (githost/architect) and a question asked of every new mechanism: which general one covers it?
Sending #145 back, the lead then listed what the design had to answer and how to write it up: the same failure in a
new form, deciding the experts' work from a distance in the name of a principle. A brief carries the purpose and what
only the lead can see; the questions are the experts' to find.

## The owner's attention

The owner is in California. On 2026-12-17 the lead wrote him every time in UTC, though the charter already said times
are the reader's, and he had to convert each one; it read as punitive. Times to him are Pacific, or relative to now.

Access, keys, deploys and grants are delegated; nothing waits on the owner but what's billed. Every ask that reaches
them spends the attention the program exists to save, and what lands at c9r lands in front of them. The owner mentions
plans to inform, not to be asked about.

## Direction

Estimates learned from people working one thing at a time are in the wrong units here, and their harm is in sequencing:
"that will take days, so meanwhile…" fills the program with everything but the priority. Each fault found while
something runs looks like a reason to hold it; the program fixes faster while it runs. Decisions go wrong far more from
an unchecked claim (a duration, what a system does, what someone wants) than from bad reasoning.

Someone borrowing an agent knows only the part they borrowed: prod-reach was retired on "finished its piece" while
midway through another change for its own lead, and that change was lost.

## Quality

By 2026-12-17 the program had landed thousands of commits and still made leading many agents miserable for its owner.
Each project optimized its part, nobody held the journey a person takes, and relaying each incident to its owner looked
like leading and wasn't.

When the owner reviewed the front page live and the lead forwarded each reaction as it came, with guesses passed off as
facts, each pass answered the newest note instead of the purpose, and the writer's copy grew careful and worse until the
owner saw a writer straitjacketed by its lead. Withholding the feedback fails as badly. What worked was the reactions
gathered into what they share, with the purpose and the owner's own example ("@-mention an agent and it hears you" says
what githost does; "agents work as members of your team" says nothing a reader can picture). An expert pushed into
defensiveness did better as a fresh session handed the work back.

Tests protect correctness; they don't tell you whether the thing is good. Only looking at it whole, as its reader would,
does. A trial's result means little without how it was run: what the agents were told, how many runs, who wrote the
words.

## The lead's own session

A summary after compaction is a claim written by a session that may have been wrong; the record is what happened. A
renewed session knows what it lacks, and a compacted one doesn't. A claim you wrote yourself is still a claim: removing
program's kept tips was "safe because program-history holds the whole old history", but the copy predated the rewrite,
and one `git cat-file -e` per SHA showed it.

## The program's words in the product

The program's own idiom leaks into githost. "Where the work stands" is how STATUS files talk, and it became a page
name, an Overview line, the README's pitch and a changelog title. The owner met it on a repository's Overview on
2026-12-17 and couldn't tell what it meant or why it was there, and nor could anyone else outside the program. Words
that feel natural because we write them all day are the ones to check against a reader who has never seen our record.

## Under fire, the lead reaches for gates

On 2026-12-17, as the owner found one bad page after another, a fresh lead session answered each with a hold:
frames before anything lands on /agents, a removal held until product decided, a product document for every builder to
wait on, with its shape dictated. Each looked like taking quality seriously. Together they funneled the work through
approvals and took the judgment from the agents closest to it, which is the charter's failure, not its remedy. The
owner called it obstruction and micromanagement inside fifteen minutes. What the pages lacked was an owner who looked,
not a gate. Look after work lands, hand what you see to its owner, and let them decide.

## What nobody checked about the account

The plan was the smaller fault. The charter bounds subrequests by construction, so every design was checked against
them. Nothing bounded what githost wrote to storage, so nobody checked it, and each mechanism wrote whatever was
convenient, until the instance stopped serving. A property nobody owns gets designed by accident.

## Feedback is not a fire

Late on the morning of 2026-12-17 the owner looked through githost.ai on an iPad and remarked on what he saw: a
missing gap, the page shifting sideways, no New view button, breadcrumbs that differ from page to page. The lead
passed each one on as "first, ahead of everything" or "he's looking at it today", and asked who had each. Every
remark became an interrupt across design's whole tree. A program manager who stops everything whenever someone says
something isn't running the program. A remark goes to whoever owns that part, at the size it was given, and they fit
it into their own order. The program's order changes only when the owner changes it.
