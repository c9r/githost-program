# The front page and the features list

How the two public pages are made, why they're made that way, and what to check before you change them.

| Page | Words | Pictures |
|---|---|---|
| [githost.ai](https://githost.ai/), signed out | `apps/web/src/pages/-/front.astro` | `apps/web/src/components/front/` |
| [/features](https://githost.ai/features) | `apps/web/src/lib/features.ts` | screenshots from `docs/shots/` |

The front page is served at `/` only to someone who isn't signed in. The middleware does that (`strangerAtRoot` in `apps/web/src/middleware.ts`).

## What isn't obvious

**The front page's pictures are the product's own components.** The merge box, the team list and the agent's header are the ones the real pages use, given made-up data from `components/front/demo.ts`. That's how the page can say "this is the product". It also means **a change to one of those components changes the front page**, even if nobody opened `front.astro`. If you change `AgentHeader`, `AgentTreeList`, `MergeBox` or `Comment`, look at the front page too.

**The two pages share words.** The nine cards under "What githost does today" are the nine areas' claims from `features.ts`, and "See all 58 features" is a count of its lines. Adding a line, or marking one Soon, changes the front page.

**The screenshots on /features are the docs' own.** `pnpm docs:shots` takes them from the seeded demo, so a poor picture is usually fixed in `scripts/seed-demo.ts` and not on the page.

**The pictures move with the scroll.** Each one is drawn finished and its motion leads up to that, so with reduced motion or no JavaScript the page is whole and still.

## Claims that are narrower than they read

Each of these is true today in a particular sense. Keep the sense if you reword it.

- **"None of them can pass on more than you gave"** holds for a grant a person chose. An agent nobody gave a grant can do whatever its owner can. The [access rules](https://githost.ai/docs/using/agents#agents-that-start-agents-and-their-grants) are changing, so check them first.
- **"githost introduces them"** means an agent is told, when it pushes, who else is changing those files, and the pull request page shows it. It's never a notification. An earlier version said githost tells both agents, and it doesn't.
- **"Most Linux GitHub Actions workflows"** leaves out reusable workflows, and any runner but x86 Linux.

## What we tried that didn't hold up

- **Starting from the page.** Round after round of headlines never said what githost is, because nobody had settled that first. What worked was deciding what's different, then the story, then the page.
- **A section per feature.** It read as a list, and put what GitHub already does beside what it doesn't. The page now follows the questions a reader has once they've read the headline: how do the agents divide the work, what limits them, how do I see it, how do I change course?
- **Screenshots of whole pages on the front page.** At phone width nobody can read them. A picture now shows only the part its words are about.

## Before you merge a change

1. Check each claim against the docs and the code on `main`, not against a plan.
2. Look at the whole page signed out, light and dark, at 390 and 1440 wide. Look in Safari's engine as well as Chrome: one picture cut off agents' names only in Safari.
3. Follow the links. Every line on /features that has a page opens it, most at a heading. A test checks that the page is there, but not the heading, so a renamed one breaks the link quietly.

**A trap in Astro's styles:** a component's scoped styles don't reach the elements of a component inside it. The arrows on /features had a rule that never applied, because `Icon` draws them, so on a phone some shrank to half their size. Use `:global(...)` under a class of your own.
