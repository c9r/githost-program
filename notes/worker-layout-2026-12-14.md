# githost's Worker layout (the owner, 2026-12-14)

Recorded by lead from the owner's conversation. The details wait for agent-programs' write-up of how the reference platform structures its Workers; this is the shape.

- **Services own the Domains.** Each service is a Worker (a `WorkerEntrypoint`, per backend-service) that owns its Domains and their secrets. Others reach it through a Service binding (`RepoService`, `AuthService`) or bind its Domain namespace, with typed clients (backend-client). A service binding is no network hop: splitting costs almost nothing.
- **RepoService is the core.** It owns the Repo Domain and what hangs off a repository. The API, MCP and web talk mostly to it, and git's smart HTTP does too.
- **Auth is air-gapped.** Credentials, sessions, tokens and signing keys live only in the auth service. Other Workers get its outcome, never its secrets.
- **The surfaces are thin and are peers.** API, MCP, git and web each translate their protocol onto the services. MCP doesn't go through the API.

Withdrawn on the way here, both lead's mistakes: one Worker per Domain, and every Domain kept in one Worker.
