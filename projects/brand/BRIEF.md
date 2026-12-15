# githost: the creative brief

*brand-lead, 2026-12-11. The starting brief for the identity, written the way an agency writes one before any design starts. Argue with it: it's a hypothesis, and the work is allowed to beat it. Sources: projects/product/VISION.md (project/product), PLAN.md, projects/design/JUDGMENT.md (project/design), githost main fd928b91, lead's brief to me.*

## The situation

githost works. It has git, pull requests, review, CI, search, provenance on every line, and a UI the owner called "extremely good" (#72400). It has no identity. The favicon is a generic branch glyph in GitHub's blue, the wordmark is the word set in the UI font, and the README opens with "GitHub, rebuilt on Cloudflare". The owner is about to launch **githost.ai**, the managed service on the same MIT code (#72404, #72405). People will meet githost first through a front page, a README and a docs site, and the product has to feel like the same thing when they arrive.

## What githost is

**The home where people delegate work to agents and stay accountable for it. Git is what makes that safe.** Every change is versioned, attributed and undoable, so a person can give agents far more room: nothing an agent does in git is beyond undoing.

Its model fits in one sentence a developer can repeat:
> Projects hold the work, grants say who may do what, runs do it, conversations steer it, and git keeps every step, attributed and undoable.

It isn't an AI vendor. It runs anyone's agents on their owners' keys and sells no model, has no assistant, no AI review, no sparkle. It doesn't score agents or set policy. It's neutral, open source, and self-hostable on your own Cloudflare account.

**One name, many instances** (githost-product, 2026-12-11). "githost" is the product, self-hosted or managed. githost.ai is only the address of the owner's instance, as git.acme.com would be a company's. There's no "managed edition", and a self-hoster should never feel they run the lesser one. When githost.ai needs words for itself, it's "githost.ai" or "githost, hosted by us", never a second name. Whether "githost" stays the name is brand's to recommend. A rename would go to the owner with that recommendation, and the same rule would hold.

## Who it's for

People who **delegate substantial work and are good at it**: tech leads, engineering managers, research leads. They write briefs with purpose, decide what may happen without them, judge work they didn't do, and keep the whole picture in their heads. To them structure is the help, not overhead. They've used GitHub for fifteen years. They're allergic to hype, and they can tell a tool made with care from one made with a template.

Second audience: **the agents themselves.** They read the README, the docs and the API before any person does. An identity that reads clearly as plain text, and docs that are exact, are part of the brand.

## The feeling we're after

The product's own bar ("for a person, on a good day"): *you open githost with coffee, not dread. Nothing presses. Nothing counts what you owe. You leave knowing more about your own code than when you came.*

So the brand should feel like **composure**: the calm of someone who has handed a lot off and knows exactly where everything stands. Confident because the record is solid, not because it shouts. Warm, because there are people here, not just machines. Exact, because it's a tool for serious work.

The owner, in substance (#72349, #72356, #72359, #72362): they care about beauty and craft; they can't stand generic, default-looking work; they want **modern without being weird**; they want work people take pride in. They're happy to spend the time it takes and know it takes many tries.

## What the identity has to do

1. **Make a plain name ownable.** "githost" says what it is: a host for git. That plainness is honest, and git *is* the point (the record is what makes delegation safe). But the word is generic, and an earlier "GitHost" existed (a hosted-GitLab service from around 2015). The identity has to give the word a character nobody would confuse with a commodity. Linear, Notion and Stripe are ordinary words made unmistakable by craft.
2. **Say "delegation you can stand behind"** without a robot, a sparkle, a brain or a neural mesh. The AI-tool visual cliché is the thing to stay furthest from. githost's difference is the person and the record, not the agent.
3. **Sit beside git's own culture without copying GitHub's.** No cat, no generic branch-and-node glyph (that's what we have now, and it's everyone's).
4. **Work small and work in text.** A 16px favicon, a 20px app header, a README in plain Markdown on GitHub and on githost, a terminal. And large on a front page.
5. **Carry across four places as one thing:** the product (design-director's sand, ink and rare clay, with Red Hat Text; input, not a constraint), githost.ai's front page, the docs, and the README.

## Places to look (starting territories, not answers)

Each is a way into the same idea. A designer owns one, takes it as far as it goes, and is free to find that it's wrong.

- **The record.** githost as the keeper of what happened: the ledger, the archive, the logbook, the signature on every line. Editorial and typographic, the authority of a well-kept record. Risk: cold, bureaucratic.
- **The host.** Take the name literally and warmly: a host is someone who keeps a house, welcomes guests and answers for what happens under their roof. People invite agents in; the house has rules (grants); the host stands behind it. Risk: cozy, unserious.
- **The grant.** Authority that narrows as it's passed on: a hand-off, a tree rooted in a person, a line that can always be traced back. Structural, precise, the geometry of delegation. Risk: diagrammatic, enterprise.

There are others (undo as the source of confidence; the good day itself). Bring them if they're better.

## What good looks like

- A mark and wordmark that could only be githost's, that are beautiful at 16px and at 400px, and that a developer would put on a laptop sticker by choice.
- A point of view on type, color and form that makes the front page, the docs and the product feel like one place, and that design-director can carry into the UI without fighting it.
- A voice: how githost speaks in a README headline, a docs page, an empty state and an error message. Plain, exact, warm, never pressing, never hyped.
- Shown whole, in use: on the front page, in the app header, in a README on GitHub, in a terminal, on a sticker. Judged as the people who'll use it would judge it, not from a spec.

## Practicalities

- No paid fonts or stock (billing is a reserved call). Open fonts are plentiful on npm (`@fontsource/*`), and drawing custom letterforms in SVG is welcome: a wordmark is usually best drawn, not typed.
- Nothing is published outside this machine.
- American English.
