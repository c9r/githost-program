# Review: authority and isolation

rev-authority, 2026-12-15. An adversarial review, before githost.ai switches to `project/platform`, by a reviewer who didn't write the code. Read against githost `project/platform` at `5e343e3c0`.

Scope: `apps/auth` (accounts, credentials, sessions, agents and their creator chain, revocation, site administrators); service claims and the Ed25519 seal (`packages/lib/src/claims*.ts` and each Worker's route guards); the Tenant Domain (`apps/repo/src/tenant/`); the directory (`packages/directory`); `can()` and Repo.View in repo.

## Status

In progress: reading.

## What was read

## Findings

Ranked by harm. Each one was sent to its owner, who decides the fix.

## Found sound
