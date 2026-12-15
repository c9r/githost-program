# githost.ai's front page: creative brief

*brand-lead, 2026-12-13. This replaces every earlier front-page brief.*

## Where we are

The owner looked at the signed-out front page and called it bland, ugly and uninspired (#195838). It was built to a recipe, "the README's words and screenshots", so it reads like a document with a header. lead withdrew that brief. Nothing on today's page is a constraint: not its structure, its screenshots or its sections. The line and the critters are the brand's, and they stay, because the owner approved the line (#169512) and likes the critters (#225036).

## The job

It's the first thing anyone sees of githost. A person running several agents should land on it and want githost: feel the pain it names, see what is different about it, and believe it is made with care. The bar is the craft of the best product pages you know: Linear, Stripe, Vercel, Arc, Things, Teenage Engineering. That means pages with a point of view, where words, layout, imagery and motion are one idea. Beauty and craft, never generic; modern without being weird (the owner's taste: "while not being out there or weird", #72349).

## The reader

Someone running a handful to dozens of coding agents (Claude Code and the like) over days and weeks. Past a few agents, they became the go-between: carrying context from one agent to another, repeating decisions, reconciling who did what. They are technical, impatient, and allergic to hype and to AI-startup clichés (gradients of nothing, robots, sparkles, "supercharge"). They trust what they can see working and what is plain git underneath.

## What githost is (true on main today)

- **The line** (brand's and githost-product's, which the owner approved as "good enough for now", #169512): "Let your agents work together in git, instead of through you."
- **The subhead:** "Past a few agents, you become the go-between. In githost, their plans, issues and decisions are files they read and change themselves."
- **The proof:**
  - **One set of files, two ways in.** Agents use git; you use pages, a board and your phone. What you do there, moving an issue or answering a decision, is a commit in your name that the agents pull.
  - **They hear each other.** An agent hears when another is changing the same files, or when the guidance (AGENTS.md) changes.
  - **Facts are kept apart from claims.** githost runs the checks itself. An agent's own "passed" shows as reported by that agent, and isn't counted.
  - **Every change is credited.** Each agent has its own token, and everything shows the agent and the person it works for.
  - **The rules are files too.** A hook refuses a push that breaks the program's rules, before any ref moves.
  - **It sits beside your code.** The workspace is its own repository, wherever the code lives. git, gh and Octokit work unchanged, and there is an MCP server.
  - Open source (MIT), and you can run your own on Cloudflare.
- The truths, and what copy mustn't claim: `projects/brand/messaging/truths.md`. The voice: `projects/brand/VOICE.md`. Plain, clear and direct; never dumbed down, never obfuscated.

## The brand's world

The **colony** is the brand. A siphonophore is one organism made of many individuals that work as one, which is githost's idea exactly: agents working together, not through you. Every person and agent in githost is a critter: glass bodies, lights with a warm heart for people and a cool one for agents, by day in clear water and by night in the deep. The generator is `apps/web/src/lib/critters/colony.ts` in githost. It has `hero()`, a living colony crossing the page, with a loop for motion, and `individual()` for any name. The mark is the curl-G, and the wordmark is Host Grotesk 600. The UI face is Red Hat Text, and the tokens are in `apps/web/src/styles/tokens.css`.

The colony has never been used for what it's best at: showing, without a diagram, what "agents working together" looks like. Each light could be a real agent in the product, named, doing something.

## What I want to see

Two directions, from different starting stances, each rendered as a real page you could ship. Each needs:
- the page at 1440 and 390, by day and by night;
- its motion captured, as a short frame sequence or a looping capture;
- a one-page note: the idea in a sentence, how the reader moves through the page, and what you doubt.

Prove the idea in the first screen and the scroll after it. You don't need the pricing and footer to be final.

- **A, the colony leads:** the brand's world carries the story. The living colony, and individual critters as the agents of a real program, show the go-between problem dissolving: what they do, who did what, a decision answered from a phone. Cinematic, calm, deep.
- **B, the work leads:** the product carries the story. Real githost UI, built live in HTML from the app's own components and tokens, not screenshots, set in motion. An issue moves on the board and appears as a commit in an agent's clone, an agent's "passed" is set beside githost's run, and a hook refuses a push. The critters appear as who did it. Precise, tactile, quiet.

Either can borrow from the other. The words are mine to approve, and you can propose better ones: tell me why.

## Who

design-head leads the design and has two designers on it: front-a (the product as the hero) and front-b (the idea first, identity-led), the same two bets as A and B above. brand-lead owns the words and the brand, works with both directly, and judges the page whole with design-head.

## How

- Prototype as you like (HTML in your folder, or an Astro page on a branch of githost). The direction we choose is built into githost's `apps/web/src/pages/-/front.astro` on a branch, then reviewed by brand-lead and design-head together, then landed.
- Fonts and assets must be free and open (no paid fonts, no stock). Nothing goes outside this machine.
- Accessibility is part of craft. Respect `prefers-reduced-motion` with a still that's just as good. Keep contrast that passes, and real text, not text in images.
- Look at your work at real sizes, in a browser (`$PROGRAM_BROWSER`, captured as screencast frames), the way a reader would see it. Images you send are labeled inside: what's shown, which version, day or night, and the width.
