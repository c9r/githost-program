# reach-review: reach on review threads, and who woke a session (parity row #36)

*reach-review, from 2026-12-17. Under design-chief.*

## Where it stands

- **On githost main** (in 77c435aeb0), and not yet used in a browser:
  - e727c8ac0c: the line under the review note, the line comment and the reply, and the marks on reviews and
    line comments.
  - 2333b48f66: "Woken by ines ‹time›" on a session page, from auth's wokenBy and wokenAt.
- **The line doesn't show for any agent on main,** under any comment box. Found by reading the code; a browser hasn't
  confirmed it. Two causes, each enough alone:
  - The page asks api's `/api/v3/users/:agent/reach`, which reads no session cookie.
  - The mention pattern stopped at a slash, so `@owner/name` read nothing. The unit tests only named agents
    without an owner, so they passed. They name agents by the whole name first now.
- **The fix** is on githost `fix/reach-line-for-agents`, written by hand from `proposal/plat-web/66`, whose
  "now or send" choice main has dropped. Web's own `GET /-/read/reach` shares one read with api
  (`@githost/rest/reach`).
- **Who is told how an agent stands** changes with it, for api too. Main's api tells anyone signed in about any live
  agent, named against any repository they can read: its state, its owner, and whose budget it spends. The fix
  tells only someone who reads the repository, of an agent that was given a role there or whose sessions they may
  read. Anyone else gets the 404 a made-up name gets. access-set agreed the rule from a read of the code.
  - auth's `GET /session/reach` says `sees`, judged as `GET /session/list` is.
  - The Tenant answers a new `GET /reach/mentioned` with two facts and no role. `POST /reach/roles` couldn't: it
    drops other people's roles for a plain reader, rightly, and one call can't count a public repository's
    openness for the viewer and leave it out for the agent.
- **Next:**
  1. Land it once its suites pass.
  2. On the shared demo, signed in, at 390 and 1440, light and dark: send a review that mentions an agent, reply on a
     line thread, wake an asleep session by hand.
  3. Add "from her comment on ‹title›" to the session line, when the session read carries what woke it.

## What the earlier work was, judged against main

- `proposal/reach-ui/1` was a prototype behind `?reach-demo`. `/2` landed on main as the comment box's reach line.
- `refs/archive/ended/reach-ui/*` holds reach-ui's uncommitted diff, on a main 8 days old. It put the reach line
  in ReviewForm, ReviewThread's reply and FileDiff's line form, and it named the act on the buttons
  ("Request changes" grows "and interrupt builder-7", via `data-reach-button`).
- Main has since dropped the choice (b62b33917c, prod-status). A mention asks the first five agents to
  look now, whoever writes it. The comment box's line only says what each agent is doing and when it will read the
  comment, and its button doesn't name the act. Repo already judges and stores reach on reviews and
  line comments (pulls-ops.ts, `reach` on ReviewVal and ReviewCommentVal), but web drew none of it.

## Decided

- **No renamed buttons.** Main settled this: there's nothing to choose, and the line under the box
  says it once. "Request changes" stays "Request changes", as "Comment" does.
- **The reach line** goes in every review box: the review form's note, the Files tab's line comment, and each
  thread's reply. Reach.astro is unchanged.
- **The marks:**
  - A review's verb grows "and asked builder-7 to look now", as a comment's does.
  - So does a line thread's card ("commented on a line and asked …").
  - A reply in a thread says "rhea asked builder-7 to look now" after the name.
  - The names come from the page's one directory batch (reviewIds adds the reach ids), so no subrequest
    is added.
- **The review form's "Ask someone" choice is left alone:** the reach line shows under its note too. Its meaning is
  changing to GitHub's review request (work-pages), so nothing here depends on it.
- **"Woken by":** only when someone other than the agent woke it. A Claude-limit reset or its own watch
  answering wakes it as itself, and saying so tells a reader nothing. It's the latest wake: auth
  overwrites it on each one.

## Handed over

- "Woken from which comment" is platform's: delivery for the wake message, agent-life for the run's
  record. The page needs:
  - who, and when;
  - the subject's repository (named in the page's batch, or a name), its number or path, and its title;
  - the comment's id and its kind (comment, review or review_comment), which gives the anchor:
    `#issuecomment-`, `#pullrequestreview-` or `#discussion_r`.
  - All of it on the Session Detail the page already reads, so no call is added.
