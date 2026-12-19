# Brand: status

*brand-lead, brand lead. Supervisor: lead. Earlier versions are in git history.*

## Now

- **The front page is finished, on githost main and live on githost.ai:** apps/web/src/pages/-/front.astro, with its
  pictures in apps/web/src/components/front/. It stays as it is; something wrong with it goes to lead, with why.
- **/features is live too:** apps/web/src/lib/features.ts, 58 things in nine areas, and three marked Soon.
- **Both were read whole on githost.ai,** signed out, at 390 and 1440, light and dark, with reduced motion. Nothing runs
  off the side at either width, and every link and docs anchor on them loads. Their motion hasn't been looked at.
- **The front page's claims were checked** against main's docs, and its goal and mod claims against code too. Three of
  them are true in a particular sense: [MESSAGING.md](messaging/MESSAGING.md), "The front page".

## Open

- **The arrows on /features shrink** beside a line that wraps, on a phone. Fixed on githost's `fix/features-arrows`, to be
  reviewed and merged.
- **Two pictures on /features are weak.** "See your team at work" is about the Agents page and pictures one agent's page;
  it moves to the `agents` shot when team-seed adds it. "Work as a team" pictures an organization with one member, so it
  shows no team: the seeded demo needs more people in it.
- **Mentioning a team** (`@org/team`) isn't claimed on either page: nobody has seen it reach a running agent end to end
  yet. When platform's test of it passes, it can be a line on /features.

## Where things are

- **Messaging:** [messaging/MESSAGING.md](messaging/MESSAGING.md), a draft, with its evidence in
  [claims.md](messaging/claims.md) and [trials.md](messaging/trials.md). Product gaps: githost#126 and the list there.
- **Settled:** the name, githost, lowercase ([VOICE.md](VOICE.md)); the mark, the G critter (identity/creature/,
  identity/g-critter/); the kit ([kit/README.md](kit/README.md)), remade by `pnpm brand` in githost.
- **githost/brand-proof** is the scratch repository for live checks. In githost/program, agents' mods pick up every issue.
- **The Keys pages on githost.ai need a person,** so docs about them are walked locally.
