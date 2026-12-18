# Removing what MECHANISMS.md §9 replaces (secrets-fold, 2026-12-17)

Goal (keys-lead): ClaudeKey, the keys object's saved keys and gifts, KeyAsk, the old ClaudeLogin store and the
CLAUDE_LOGIN/CLAUDE_KEYS Worker secrets leave githost main; the owner's Claude sign-in is their user Codespaces
secret set through githost; walked on a running githost.

## Order (agreed with keys-lead and secrets-held)

A removal counts only once what replaces it is on main and has been used (parity-audit's rule).

1. **KeyAsk** goes now: issues, mentions and comments already carry an agent's ask. Branch
   `proposal/secrets-fold/1` (githost). WIP: repo's keys aspect, directory's askHearers and new keys migration
   `0014-no-asks.sql` done; still to do: inbox's KeyAsk subject and its rows, api's `/keys/asks` routes and
   repo-keys-ops, web's ask page and list, notifications labels, docs (mcp.md, repositories.md), plugin hook,
   tests/web. Untested.
2. **The old login store** (auth's ClaudeLogin + ClaudeLoginBoot, the one-time carry in api/repo/engine, auth's
   `GET /claude-login` and `DELETE /claude-login/old`, the agent page's "holds the Claude login" read). Branch
   `proposal/secrets-fold/2`. Code done, auth migration `claude/0004-no-login.sql`; typecheck and tests not yet run.
   keys-lead confirmed via agent-programs that the owner's REMOTE_CONTROL_CREDENTIALS_JSON is on githost.ai, so no
   deploy precondition. A live RC walk needs agent-programs to
   replace it first.
3. **ClaudeKey** (auth ClaudeKey table, `/api/v3/{user,orgs}/claude-key`, runners page section, start form key,
   CLAUDE_KEYS/CLAUDE_PUBLIC_KEYS) waits for secrets-pages' user Codespaces secrets page (none on main yet).
4. **Saved keys and gifts** wait for secrets-held's held-back secrets reaching key-egress (`/secrets/use`).
5. **Settings › Mirror** goes with saved keys (keys-lead, with platform-head): first walk its cover, a workflow pushing to
   a second repository with a repository Actions secret, on a running githost. If Actions can't, tell keys-lead and keep it.
6. **The REMOTE_CONTROL_CREDENTIALS_JSON lease** stays; secrets-held owns refresh at the egress and says when it
   replaces the lease.

## Found

- CLAUDE_LOGIN is already out of the code on main. If still set on gh-engine it's an orphan for the deployer to delete.
- The agent page's "Holds your Claude login" line read the old store, which is empty once carried, so it already
  showed nothing; it goes with the store. A held-back secret's "where used" page (§9) is its replacement.
- `CodespacesSql.insertCarried` (repo codespaces-sql.ts, secrets-held's file) is unused after (2); left for them.
- Files secrets-held is in, which I stay off: packages/lib secret-names.ts, repo codespaces aspect (not
  codespaces-claude), ci-secrets-ops name check, api codespaces-secrets-ops and runner/secrets-ops, engine
  codespace-secrets.ts, key-egress.ts, key-swap.ts, KeyDoor, container-domain options().

## Next

Finish (2): typecheck, auth/api/repo/engine/web tests, then send keys-lead to land. Then finish (1).
