# Deployments (plat-deployments)

The goal: GitHub's Deployments API under GitHub's name, as general repository functionality:
deployments of a commit to an environment, their statuses, and the environments they name, at
GitHub's REST paths and shapes, readable on the repository's pages. Done when it's live on
githost.ai and `pnpm selfhost` records each githost.ai deploy as a deployment of githost/githost's
commit, journey 10's "last deploy" reads it, and `POST /api/admin/instance/deploy` is gone.

## Plan, in slices

1. **The API** (proposal/plat-deployments/1): a `deployments` aspect in RepoDomain (three tables),
   its object routes and client, GitHub's shapes (github-shapes), rest's functions, api's routes at
   `/api/v3/repos/:owner/:repo/{deployments,environments}`, and a `deployments` permission.
2. **The pages**: `/:owner/:repo/deployments`, each environment with its newest deployment and
   state, and a deployment's history of statuses. Ask design-head.
3. **The instance's deploys**: `pnpm selfhost` creates a deployment of the deployed commit of
   githost/githost to the environment `githost.ai` and sets its status (success: held; failure:
   rolled back, with why); `GET /api/admin/instance`'s `deploy` reads the newest deployment there;
   `POST /api/admin/instance/deploy` and BackupDomain's kept record go.
4. Later, each its own slice: `deployment` and `deployment_status` webhooks and workflow triggers;
   Actions' `environment:` making deployments; environment protection rules (reviewers, wait timer,
   branch policies); `auto_merge`.

## Decisions (2026-12-17)

- **Storage: the repository's own object, a `deployments` aspect** with tables `environments`,
  `deployments`, `deployment_statuses`. A deployment is a fact about one repository, so RepoDomain
  owns it (ARCHITECTURE "each fact has one owner"); every route is local SQL after can()'s one
  Tenant call, and a create naming a commit no branch or tag is at adds the engine's reach (1).
  Ids are per repository and never reused (AUTOINCREMENT), as releases' are.
- **A deployment keeps its current state** (its newest status's), so lists, the page and "active"
  are one row each, as GitHub keeps it on the deployment ("a deployment's current status is not
  affected" by status retention).
- **Permission: GitHub's `deployments`** (read, write) as a fine-grained token, grant and job
  permission, with actions `deployments:read` (read role) and `deployments:write` (write role).
  Environments' PUT and DELETE are admin's (`members:admin`), as GitHub's are. A deployment naming
  a new environment makes it, as GitHub does.
- **required_contexts** is checked against the commit's newest statuses and check runs (ci's
  `*_latest` tables, local SQL): absent, every one must pass; a list, each named must; `[]` skips.
  A failure is GitHub's 409.
- **Not yet, and said so in docs/api**: `auto_merge` (accepted, never merges: the deployment is of
  the ref as it is), environment protection rules (PUT refuses a rule it would not enforce, 422),
  the `deployment`/`deployment_status` webhooks, status retention (GitHub drops statuses after 90
  days; we keep them, at most 1,000 a deployment).
- **auto_inactive** follows GitHub's docs: a `success` status marks `inactive` every earlier
  non-transient, non-production deployment in the same environment whose state is `success`.

## Where it stands

Slice 1 is being written.
