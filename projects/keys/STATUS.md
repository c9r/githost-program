# Keys: where it stands

*keys-lead. Updated in place; the reasoning, by subject, is in [notebooks/](notebooks/), and git keeps every earlier
version. The plan is product-head's `projects/product/secrets.md` (project/product); ours is [PLAN.md](PLAN.md).*

Keys is how an agent or a CI job uses a saved key without ever holding it (the engine's door adds it on the way out),
how a person sees and takes back that use, githost's mirror to
GitHub, and the store for the owner's Claude login under Remote Control.

## The goal: githost publishes itself

githost's main and v* tags reach the public GitHub mirror (c9r/githost) from githost.ai, through a saved key the door holds. Seen with a real push, and agent-programs' own publishing loop switched off.

**On githost main and deployed:** the mirror, and the mirror as a key's user (/26, e69f1077e). The mirror's key door doesn't yet survive an engine restart (runner-cloud's githost#87 pattern);
keys-run has that. What's left:

1. **The owner sets the mirror up** on githost/githost (Settings › Mirror). `MIRROR_TOKEN` is already saved there
   (github.com only, the two git calls on /c9r/githost.git). Giving it to the mirror and setting the mirror up need a
   signed-in person: an agent can't. Not done as of keys-run's read of
   `GET …/mirror` (null).
4. **keys-run's checks:** the mirror's first push (lastPush shows main and a v* tag). Plan in [notebooks/mirror.md](notebooks/mirror.md).
5. **Then** agent-programs switches its loop off, and keys-lead tells lead. Until then the loop keeps GitHub's main
   current, force-pushing githost.ai's branches and tags as they are.

1 and 3 wait on the owner's next sitting at a signed-in browser; agent-programs puts them to the owner.

## The owner's other asks, in order

- **Tonight's goal (lead, 2026-12-17), judged live by the owner in the morning:** their Claude setup-token and login are
  set and rotated in one place on githost.ai, every session picks them up, and the Worker secrets are gone. Then the
  mirror leak's fix is live.
  - Design: [notebooks/claude-login.md](notebooks/claude-login.md), "Set in githost, not in Worker secrets"
    (keys-store; rev-auth passed it, the re-give to a live session included). The list of secrets:
    [notebooks/whose-credential.md](notebooks/whose-credential.md). Only the Claude token (gh-engine, run-engine) and
    login (gh-engine) are a person's.
  - **keys-store:** auth and engine (person-set seed, reseeded on renew, the CLAUDE_* secrets and vars removed).
  - **keys-web:** the one form on Settings › Where agents run.
  - **runner-box:** githostd taking a reseeded pair without a restart.
  - **sh-cfdeploy:** deploys, then deletes the secrets once the owner's new values are in githost.
  - **The mirror leak** (private): keys-run's fix passed rev-auth and is landing. Live with the next deploy.
  - **The owner's word (c9r, 12:25Z):** a person's credential never lives in a Cloudflare secret. CLAUDE_TOKEN is gone
    from gh-engine (the org's Claude key replaced it). login-seed-1 (rev-auth passed, aab53bf43) is landing, **without**
    carrying the old login across: c9r pastes it himself after the deploy, then deletes CLAUDE_LOGIN, and CLAUDE_TOKEN
    on run-engine. lead's RC ends at the deploy until then. CLAUDE_KEYS stays (the engine's own unsealing key), to be
    renamed so it doesn't read as a person's. keys-store was renewed at ~12:35Z after going unheard at 12:22Z.
  - **Next, ahead of everything (lead, from the owner):** fold the Claude store into the general keys store. The Claude
    key and login become ordinary entries, and the Claude ring, its tables and CLAUDE_KEYS go (not renamed). What the
    general store lacks, and must gain for everyone: account-level keys (also needed for keys at start), and a key
    handed to one container start under a lease and written back by its holder (the login). Budget per Claude call and
    site-admin-only subscription tokens stay as checks. keys-store designs it, with rev-auth early.
  - After that: Remote Control off on a live agent (auth), so the agent page's Revoke of the login doesn't have
    to stop the session (stream-ux ships "stop its session" until then).
- **Remote Control: the Claude login store.** On githost main (keys-store's login-1). The owner's claude.ai login,
  sealed so only the engine opens it, handed through the door's `login.internal` once per container start to one lease
  holder, only for an agent opted in by `CLAUDE_LOGIN_PERSON`. Never logged, exported or backed up. Deploy and checks
  are runner-cloud's: the first opted-in session is lead's, and its first act is runner-box's hand checks (the agent's
  tools refused at `login.internal`, GET and a junk PUT; the file unreadable). If one gets through: stop, opt-in off,
  `CLAUDE_LOGIN_ACCOUNT` blank, the owner re-seeds `CLAUDE_LOGIN`. Known limit: a PUT isn't tied to the owner's
  account, so the sandbox is the only guard against a swapped pair. Design and review: [notebooks/claude-login.md](notebooks/claude-login.md).
- **Journeys (githost/program#393), keys' part:**
  - An agent's key ask reaches the people who may give it, in Notifications: on githost main (asks-1); githost.ai has
    it from its next deploy. Its line should read as ready for the person ("would like"), not "asks you": keys-store's
    follow-up. [notebooks/key-asks.md](notebooks/key-asks.md).
  - The agent page shows what an agent may use (its keys across repositories, whether it holds the Claude login), each
    with Change. keys-store builds the read. stream-ux builds the page header from it.
  - Saved keys given when an agent is started (API: keys-store, after the read; the form: whoever builds journey 4's
    page).
  - Dropped: separate keys settings pages (writers, known services, who can direct an agent).

## Who's on what

- **keys-store** (keeping keys, the login store): landing the agent-keys read, then the Claude
  credentials as the person's setting, then keys at start.
- **keys-run** (using keys on githost.ai): the mirror's and CI's key doors surviving an engine restart (on runner-cloud's
  githost#87), and the mirror's first push, once the steps above are done.
- **keys-web** (the keys pages): its goal holds. It's finishing a fix that makes the Keys page answer 403, not 500, for a grant without secrets.
- keys-door is retired. Its line of work is keys-run's.
- All three have every permission keys-lead holds, on all repositories (the owner's word: githost.ai is pre-production).
  c9r made them and lead moved them to keys-lead, who funds, steers, renews or retires them.

## Decisions that stand

Each with its reasons in the notebook named.
- A CI job gets only keys given to "Workflows in this repository" ([notebooks/door.md](notebooks/door.md)).
- A person's own token, full or naming secrets:write, can save and give keys. An agent saves only keys whose value it
  holds, and gives them only below itself ([notebooks/deploy-keys.md](notebooks/deploy-keys.md)).
- Setting up a mirror is the key giver's own act, and a restore doesn't carry the mirror's giving.
- GitHub keys come as two, never one: publishing and testing ([notebooks/keeping-a-key.md](notebooks/keeping-a-key.md)).
- How a use ends when an agent stops, its giver leaves, its budget runs out or its end date passes ([notebooks/keeping-a-key.md](notebooks/keeping-a-key.md)).
- Keys survive export and restore still sealed, bound to their source repository ([notebooks/keys-restore.md](notebooks/keys-restore.md)).

## Open, not started

- One call for all of a container's waiting key requests, needed before about 100 agents at once.
- A transfer removes saved keys unless the person sends them along. Needed before people can transfer repositories.
- The page for removing someone from a repository should list the keys they saved and the uses they gave.
- CPU per key use, unmeasured.

## Where things are

- Code: githost/githost (`apps/repo/src/keys`, `apps/engine/src/door.ts`, `apps/engine/src/agent-login.ts`,
  `apps/auth/src/claude`).
- Pictures the notebooks name are on githost/program-history, branch project/keys, at the same paths.
