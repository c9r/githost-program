# Keys: where it stands

*keys-lead. Updated in place; the reasoning, by subject, is in [notebooks/](notebooks/), and git keeps every earlier
version. The plan is product-head's `projects/product/secrets.md` (project/product); ours is [PLAN.md](PLAN.md).*

Keys is how an agent or a CI job uses a saved key without ever holding it (the engine's door adds it on the way out),
how a person sees and takes back that use, githost's mirror to
GitHub, and the store for the owner's Claude login under Remote Control.

## Where keys falls in the program's order (lead, top of program STATUS, 2026-12-17)

1. **cs-2 live** before ~20:22Z: plat-d1 is landing the gate and cs-2 by hand. Below, under Codespaces secrets.
2. **Main lands only through githost's merge queue.** After cs-2, keys' workers land through it, not land.ts `--first`.
3. **Onto architect's map:** decided moves go ahead now. cs-2b (keys-login, on c9r's confirmation); saved keys and
   KeyAsk fold into Codespaces and Actions secrets (keys-store); the mirror's token into the mirror's settings
   (keys-run). Push protection onto GitHub's secret scanning is a proposal: keys-run takes it to architect first.
4. **Features after.** keys-web's Codespaces secrets pages count as the move. Keys' part of journeys #393 is
   stopped: it builds on what's going. RC off on a live agent waits here. So does the publishing goal below, unless
   lead places it higher.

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

- **First (the owner, through lead, 2026-12-17 12:30Z): Codespaces secrets.** What a person gives githost for their
  agents is a GitHub Codespaces secret (user, org and repository level, GitHub's API exactly), present in the agents'
  codespaces. The owner's Claude key and login become the owner's codespace secrets.
  - keys-store designs the store and API; the path into a codespace's environment is agreed with plat-codespaces and
    runner-cloud in projects/platform/notebooks/codespaces.md (project/platform).
  - keys-lead's argument for stand-ins (known kinds arrive as stand-ins, the door adds the value), the Claude key
    through the door (budgets), and the login's refresh (check setup-token for RC first; else a holder's write-back):
    [notebooks/codespace-secrets.md](notebooks/codespace-secrets.md).
  - **login-seed-1 is stopped** (never landed; kept at aab53bf43 for parts). CLAUDE_LOGIN stays on gh-engine until the
    login is the owner's codespace secret; then it, the Claude store and CLAUDE_KEYS go. CLAUDE_TOKEN is already gone
    from gh-engine and run-engine (12:25Z, 12:31Z): the owner's setup-token is their Claude key on both.
  - **Settled (keys-store, plat-codespaces, runner-cloud, keys-lead):** plain GitHub secrets under Anthropic's names;
    a stand-in only where the person set "where it may go"; the start call `POST /api/runner/secrets` (engine's key
    claim, ≤5 calls; values sealed, stand-ins as ids); the agent's own model calls signed per call, through spend, with
    the agent **owner's own** `CLAUDE_CODE_OAUTH_TOKEN`, else `ANTHROPIC_API_KEY` (no extra call; a repository's writer
    can't make others' agents spend on a planted key); the login a user secret `REMOTE_CONTROL_CREDENTIALS_JSON`, through the
    lease route only, never in a start answer; a machine opens only for the person the agent answers to. Per-agent
    giving and key asks (KeyAsk) go; the mirror's token moves into the mirror's settings.
  - **cs-1 is on main (ecc4981b5):** the store at every level, with GitHub's REST API exactly (user, org and repo:
    public-key, list, get, put, delete, selection), on the keys object `a<id>`/`r<id>`. It deploys on its own, then
    keys-run tests it live. The login's name is now `REMOTE_CONTROL_CREDENTIALS_JSON` (a user secret, site admins only).
  - **cs-1-start (rev-auth and plat-codespaces passed) is landing:** `POST /api/runner/secrets` (6 calls), the engine
    putting the values in env (names in `GITHOST_SECRET_ENV`), and kv `secrets-of` for plat-codespaces' machine gate,
    which lands after it and deploys with it. R's secrets, and R's org's, go only to an agent that may
    `contents:write` R as it stands (canFor with its chain). A person's own secret is always "selected" in the store
    (auth signs `codespaces-user`). Secrets with "where" are left out until cs-1b (stand-ins).
  - **cs-2 (keys-login, rev-auth passed):** the runtime credential through spend and the login lease; the Claude store
    goes. It lands after cs-1.
  - **Who builds what:** keys-store, the store, GitHub's REST, the start call and forStart (cs-1). keys-login (new,
    $60), the gateway's per-call owner token, the login as the leased user secret `REMOTE_CONTROL_CREDENTIALS_JSON`,
    the **carry-across** of the login githost holds now into c9r's secret in the same deploy (c9r's must-have: a
    refresh at 20:22Z revokes their copy), and removing the Claude store. keys-run tests live with scratch values. Then
    keys-lead tells c9r "deployed and tested" with the commit, copying lead, and c9r's script moves both in.
  - **Where it stands (15:40Z):** cs-1 (store and GitHub's REST) is live on githost.ai at ecc4981b5. c9r set the
    githost org's CLAUDE_CODE_OAUTH_TOKEN and their REMOTE_CONTROL_CREDENTIALS_JSON at 15:15 and read both back.
    keys-run's live read at repository level is clean, and agents are refused writes, as designed. Next, with `--first`:
    - **cs-2 (keys-login)** goes first, deployed alone the moment it lands (gh-auth, gh-api, gh-repo, gh-engine). It must
      be live before ~20:22Z, when lead's Claude Code would refresh the old store's pair: that is the same chain as
      c9r's secret, and the refresh kills c9r's copy.
    - **The fallback, agreed with c9r:** if "deployed and tested" hasn't reached c9r by 19:55Z, c9r stops lead's agent
      outright, so nothing rotates the chain, and starts it once cs-2 is live. Only Claude Code holding the pair
      refreshes it; githost never does.
    - **In reserve:** rev-auth accepts a one-shot expiresAt carry only on c9r's own word on the record. Not needed
      unless the fallback fails.
    - Then cs-1-start (keys-store) and plat-codespaces/2 (the machine gate) together, never the first without the
      second, plus the agent image. Then keys-run's start-path test (c9r sets made-up test secrets), and "deployed and
      tested" to c9r.
  - runner-box's #116 lands as it is: its reseed half is inert until a design uses it.
  - Also on main and to go live: keys-run's private mirror fix (rev-auth passed).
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

- **keys-store** (codespace secrets): cs-1 on main; landing cs-1-start. Next: cs-1b (stand-ins for secrets with
  "where", per use through `/api/runner/secrets/use`), cs-3 (saved keys, gifts and asks out of the keys object), then
  Remote Control off for one agent. Five kept bundles in `.githost-kept/` are still to sort.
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
