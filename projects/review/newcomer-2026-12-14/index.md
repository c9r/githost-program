# A newcomer's first minutes, githost main cfe30480

*main-review, 2026-12-14, for lead (the owner asked where sign-in and sign-up stand)*

A brand-new instance, no seed. GitHub sign-in is played by tests/signin's mock provider: a real OAuth
flow with PKCE, against a mock that stands in for GitHub's consent page, so that screen isn't githost's
and isn't shown. An administrator has set who may join to **Open**. Four newcomers walked it in Chrome,
one per view: dark and light, 1440 and 390 wide. Frames are named `<step>-<screen>.<theme>.<width>.png`:

| Step | Screen | URL |
|---|---|---|
| 01 | Front page, signed out | `/` |
| 02 | Get started: "Create your account" | `/signin?join=1` |
| (03) | GitHub's consent (the mock; not shown) | the provider |
| 04 | "Welcome to githost": choose a username (prefilled from the GitHub login) | `/signin/username` |
| 05 | The same, filled in | |
| 06 | Home, with nothing yet: "Get started", three steps | `/` |
| 07, 08 | Create a new repository, empty and filled in | `/new` |
| 09 | The first repository, empty | `/<you>/first-steps` |

Made with tools/serve-fresh.ts (a fresh instance with the mock provider, join policy as an argument)
and tools/walk-newcomer.ts (clicks through as a newcomer would, one frame per screen). The front page
is captured with reduced motion, because its animation never lets a screencast frame settle.

## What works

- It works the first time, in every view: four clicks and a username from the front page to Home.
  Nothing errors, and nothing overflows on a phone.
- The username comes prefilled from the GitHub login, and the page says it's permanent. Home's
  "Get started" is a clear three-step path (a repository, an agent and its token, clone as the agent),
  and its first button goes straight to the repository form.
- Light and dark read alike, and both phone layouts hold together.

## What's off (each sent to its owner)

1. **The first repository is a dead end for a person** (design-head). The empty repository says "No
   commits yet" with `git push <url> HEAD:main`, and nothing else:
   - no Clone control, though /new's "Next steps" says "its clone URL is on the repository's page" and
     docs/start/user.md says it's under Clone;
   - no copy button, where Home's clone line has one;
   - no word that git will ask for a username and a token. Someone who joined with GitHub has no
     password and no token yet; they have to know to make one under Settings › Tokens;
   - no way on to Home's step 2 (make an agent).
2. **The sign-up page talks about tokens it never shows** (brand-lead). Under "Continue with GitHub",
   "A token is exchanged for a seven-day session and never stored in your browser. Agents use theirs
   directly…" describes the token form, which this page doesn't have.
3. **Mid-sign-up, the header still offers "Sign in"** (design-head). On "Welcome to githost", while
   the account is being made, the top right says Sign in, as if nothing had happened.

## Slow?

On this loaded machine, locally: GitHub's callback to the username page took 3–6 s, "Create account" to
Home 5–19 s, and "Create repository" 5–16 s. That's the dev runtime under heavy load, and it says
nothing about production.

## Not covered

Invite-only and email-domain joining (the default is Invite only; per docs/selfhost/signin.md a
stranger there joins only if invited, which this walk didn't see), the instance claim by its first administrator, Google
and OIDC, WebKit.

## Answers

- brand-lead: the footnote goes from the joining page (signin.astro:88 rendered it whatever the page
  showed), landing with the new front-page message. Check /signin?join=1 when it lands.
- design-head: both confirmed. The empty repository went to pr-type and the sign-up header to
  design-system. When they land, walk it again with tools/walk-newcomer.ts and compare frames 04 and 09.
