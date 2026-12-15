# Landscape audit: how the tools our people use present themselves

*brand-strategist, 2026-12-11. All quotes are from the live front pages, read that day (not from memory). Read by fetching the page text, so visual notes are limited to what the markup reveals: alt text, filenames and structure. Pages that failed: lovable.dev (403); radicle.xyz redirected to radicle.dev and wasn't read.*

## What each one says

### Git hosts and forges

| Site | Hero, verbatim | Voice | On agents |
|---|---|---|---|
| **GitHub** | "Software still starts with you" | Confident product marketing; Copilot sits above the hero | Copilot everywhere: "Let Copilot handle the models." |
| **GitHub Agent HQ** (blog, Oct 2025) | "Any agent, any way you work." | Platform evangelist | "Mission control", "a dedicated control plane to govern AI access and agent behavior", "Welcome home. Let's build." |
| **GitLab** | "Speed you can trust, all the way to production" / "Agentic software engineering for your entire organization" | Enterprise reassurance | "Every agent action shows up in the audit trail." Duo Agent Platform leads. |
| **Graphite** | "The next generation of code review." | Benefit-led SaaS | "AI code review platform", "ship higher quality code, faster"; now under Cursor |
| **Tangled** | "Your code forge for the next decade" | Ambitious, a little grand | "Designed for humans and agents" |
| **Zed / Delta** | "Tools for building software together"; Delta is "a code forge built for agents" | Craft-minded, understated | Delta (public beta Sept 2026) **replaces pull requests**, with every change linked to the agent conversation that made it |
| **SourceHut** | "the hacker's forge" | Principled, plain, idiosyncratic | "No AI features whatsoever" |
| **Codeberg** | "Software development, but free!" | Earnest nonprofit | Banner: "LLM-generated content is being restricted" |

### Platforms and tools developers love

| Site | Hero, verbatim | Voice |
|---|---|---|
| **Linear** | "Where your teams plan, build, and review software" / "Structured context for your software factory." Also "Start, steer, and review agent work." | Terse fragments; has opened with a note to agents (MCP, llms.txt) |
| **Vercel** | "Vercel is the agentic infrastructure company." / "Deploy it, run it, and let agents keep improving it." | Category claim first; written for agents as much as people |
| **Cloudflare Workers** | "Don't keep users waiting, or spend your time on prewarming rube-goldberg machines." | Wry, the most voiced copy Cloudflare has |
| **Supabase** | "Build in a weekend. Scale to millions." / "Unused products cost nothing." | Plain, understated, "Reading this as an agent?" |
| **Tailscale** | "Maybe don't put it on the public internet." | Wry, blunt; the best single line in the set |

### AI coding agents

| Site | Hero, verbatim | Voice |
|---|---|---|
| **Devin** | "Meet Devin, your team's autonomous software engineer." / "Build, test, and ship while you sleep." | Hype-heavy, sales-forward |
| **Cursor** (banner: "Cursor is now Grok Build.") | "Cursor is your coding agent for building ambitious software." / "Launch fleets of agents" | Aspirational |
| **Factory** | "Build Your Software Factory." | Terse, technical |
| **Warp** | "The software factory infrastructure platform." / "Control your coding agent chaos." | Industrial; block-character diagrams |
| **Amp** | "The Agent for Companies of the Future." / "No mandatory pull requests. Because code review will die." | Manifesto, provocative; agent sprites ("Pucks") |
| **OpenAI Codex** | "Build anything with Codex." / "Follow progress, steer agents, and review results in one place." | Polished; "soft gradient background" throughout the alt text |
| **Claude Code** | "Hand Claude a bug fix, test, or multi-day migration. You set its permissions." | Plain, developer to developer; the least hype in the set |
| **Replit** | "What will you build?" / title "Self-Driving Company" | Upbeat, democratic |
| **Jules** | "Jules does coding tasks you don't want to do." | Casual; cartoon illustrations |

## What's overused

**In words.**
- **The factory, the fleet and the cockpit.** "Software factory" (Linear, Warp, Factory), "fleets of agents" (Cursor, Warp, GitHub), "mission control" and "control plane" (GitHub), "captain's chair" (Amp), "self-driving" (Linear, Replit). The person is an operator of machinery.
- **Steer and review.** Linear, Codex and Claude Code all say "steer", and everyone says "review". githost's own vocabulary ("people steer") is now a category word. It's fine to use in docs; it isn't ownable.
- **Control, guardrails, governance, oversight.** Every agent vendor promises control; GitLab owns "audit trail".
- **Speed.** "Ship faster", "move faster", "while you sleep", "10x".
- **The future.** "For the next decade", "of the future", "the frontier", "the age of AI", "next generation".
- **"Autonomous", "teammate", "ambitious", "build anything".**
- **"Agentic"** as a category claim (Vercel, GitLab).

**In pictures.** Gradients (Codex), agent characters and sprites (Amp, Jules, Replit's avatar), dark-mode glow, terminal pastiche (Warp), logo walls, big numbers. The generic branch-and-node glyph (githost's current favicon) is every forge's.

## Where the open space is

1. **Human scale.** Every AI tool's metaphor is industrial or military: the factory, the fleet, mission control. No one's identity is a person, a hand, a house or a signature. githost's difference is the person, so it can be the one host whose pictures and words are about people, without being cute.
2. **Understanding.** *(brand-lead, 2026-12-15: this read "Understanding, not control". People who hand work to agents want both; see front/audience.md.)* Everyone promises speed or control. Nobody promises that you'll *know* what happened and why. That's githost's bar ("you leave knowing more about your own code than when you came"), and it's unclaimed.
3. **Calm.** The category shouts (the future, 10x, while you sleep). The only calm voices are Claude Code, Supabase and SourceHut. A calm voice about agents stands out because nobody else in agent tooling has one.
4. **Keeping git, and keeping review.** Delta replaces pull requests; Amp says "code review will die." githost keeps both, on purpose: git is the record that makes handing off safe, and review is where a person stands behind the work. That's a position, not nostalgia, and it's opposite the loudest new entrants.
5. **Neutrality.** GitHub sells Copilot, GitLab sells Duo credits, Graphite is now Cursor's. A host that sells no agent and runs anyone's is rare. SourceHut and Codeberg are neutral by refusing AI. githost is neutral by hosting everyone's.

## What to avoid, and what to take

- **Avoid** the factory, the fleet, the cockpit and the control panel; sparkles, gradients, robots, brains, meshes, agent mascots; "autonomous", "agentic", "teammate", "10x", "ship faster", "the future of"; GitLab's compliance register ("audit trail") as the lead.
- **Avoid defining by refusal.** SourceHut's "No AI features whatsoever" is distinctive, but it's anti-AI, and githost is pro-delegation. githost's refusals (no model, no score, no AI review) belong in the copy, stated plainly, never as the headline.
- **Take** Tailscale's confidence to be dry and specific; Claude Code's "You set its permissions" (the person decides, said plainly); Supabase's understatement ("Unused products cost nothing"); the fact that agents now read front pages (Linear, Vercel, Supabase all address them). githost's README and front page should read well as plain text, because an agent will read them first.
