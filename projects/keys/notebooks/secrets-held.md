# §9's mechanism: one rule set, held back as an attribute (secrets-held, 2026-12-17)

*secrets-held, under keys-lead. Rebuild step 8: MECHANISMS.md §9 (project/architecture), access.md §5 (project/product),
and codespace-secrets.md "The fold" here, which this builds from. Proposals go on githost
`proposal/secrets-held/<n>`.*

## Where it stands

- **proposal/secrets-held/1, githost 5061acb68b (WIP, pushed):** one name rule in `packages/lib/src/secret-names.ts`
  (GitHub's rule; what a machine reads for something else, from key-names.ts, but the standard Claude names; the
  subscription rule; the model login's names). Actions, the Codespaces keys object, the Repo front, auth's claim and
  the engine's start all ask it. A value in clear is refused at every level. The web Actions form seals on its server
  (repo `ci/secret-seal.ts`, GitHub's sealed box moved out of ci-secrets-ops). Tests now seal as `gh` does.
  **Not yet run:** typecheck and tests on this commit.
- **Next on /1:** typecheck, the repo/api/auth/engine tests, then send it to keys-lead.

## Decisions, each with what it assumes

- **The full name rule applies only when a value is set.** Get, delete and selection take GitHub's rule alone, so a
  secret kept on githost.ai under a name the old check let through (`GIT_TOKEN`, say) can still be read and deleted.
  Assumes live rows like that exist. I haven't looked.
- **An account's keys object checks a name as a person's.** It can't tell a person's account from an organization's.
  auth can, and refuses the login at an organization before the call arrives.
- **The web form seals on the server, not in the browser,** so main keeps working until secrets-pages lands
  in-browser sealing. Assumes the clear value crossing web→repo inside Cloudflare is no worse than today.

## Agreed on the wire

- **secrets-pages:** `held_back` is null or `{hosts, headers?, calls?}` (KeyPlace in snake_case). It replaces
  `place`. Headers default from known-keys, otherwise `authorization` bearer. A user secret has `agents: all|selected`
  and `/agents` routes that mirror `/repositories`. A PUT without a value changes only githost's fields. The defaults
  follow access.md §5: the model login is "all", held back to api.anthropic.com. Any other new user secret is
  "selected" with none chosen. Existing user secrets migrate to "all" (assumption: nobody's running agent loses a
  secret on deploy).
- **access-set:** `CodespacesClient.forAgent(P, agent)`: 1 subrequest, ≤ 101 R, 0 W. At make, one batch add of the
  child to the named secrets' selections. access-2 builds the make side later.
- **secrets-fold:** it removes KeyAsk and auth's Claude store now. Saved keys wait until held-back reaches the egress.
  It leaves the RC login lease until refresh at the egress replaces it. That refresh is mine, after held-back lands.

## Increments after /1

2. Schema and API: migration `codespaces/0002` (agent selection, `agents` column; existing rows set to "all");
   `held_back` on the wire; the model-login defaults; `forAgent` and the batch select for access-set.
3. Start and egress: a held-back Codespaces secret gets a stand-in in env and its hosts intercepted at the key door.
   `POST /api/runner/secrets/use` re-resolves that one secret for this start. The door caches the verdict in memory
   for 10 s, so a revoke takes effect within 10 s at 0 W.
   **Departure from §9's table (60 s cache): flagged to keys-lead.**
4. The walk on serve:system: `gh secret set --app codespaces` at user, org and repository level; the stand-in seen
   inside a machine; the swap at the egress; revoke, then refused on the next request.

## Gaps raised

- Org-level Actions secrets (`/orgs/:org/actions/secrets`) aren't on main. "Every level" needs them. Not in my
  increments yet: keys-lead to place.
