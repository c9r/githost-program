# Secrets pages (parity row #5)

*secrets-pages, for keys-lead. Newest first.*

## 2026-12-18: where it stands

**Branch:** githost `proposal/secrets-pages/1`. It's pushed and unfinished: no typecheck yet, no web-suite steps, not walked.

**What it is.** GitHub's Settings › Secrets and variables, Codespaces and Actions:
- a person: `/settings/codespaces`, `…/secrets/new`, `…/secrets/NAME/edit`;
- an org: `/orgs/ORG/settings/secrets/{actions,codespaces}[/new|/NAME]`;
- a repository: `/OWNER/REPO/settings/secrets/{actions,codespaces}[/new|/NAME]`.

Code: lib `apps/web/src/lib/secrets/` (secrets.ts calls the REST API, secrets-page.ts handles the POST), components `components/secrets/`, island `islands/SealedValue.tsx`.

**Decisions, and what each rests on:**
- **The pages call githost's own REST API in GitHub's shapes** (`locals.api`), not the DO clients that keys-web/21 used. The pages and `gh secret` then agree by construction, and secrets-held's wire changes show up without a second client. Each page makes 1 call for the list, ≤6 for a form and 1 for a save. *Assumes* a signed-in session counts as the "full credential" the user and org routes ask for. Not checked yet.
- **The value is sealed in the browser.** It uses libsodium's sealed box (tweetnacl + blake2b, `lib/secrets/seal.ts`), which is the construction `sealOpen` opens. The textarea has no `name`, so without JS nothing is sent and the page says why. This follows the plain-`{value}` PUT going away (secrets-held).
- **Wire shape agreed with secrets-held:**
  - `held_back: null | {hosts}`;
  - a person's `agents: all|selected` plus `selected_agent_ids`, and `/user/codespaces/secrets/:name/agents`;
  - a PUT without a value changes only githost's fields.

  Reads fall back to main's `where` until their branch lands.
- **Held back is offered on Codespaces secrets only.** *Assumes* secrets-held doesn't add it to Actions. Ask them.
- **A model login keeps its defaults.** A new `ANTHROPIC_API_KEY` / `CLAUDE_CODE_OAUTH_TOKEN` whose choices were left as the form starts sends no agents or held_back fields, so the server's default applies (all agents, held back to api.anthropic.com).
- **Repositories and agents are chosen from checkboxes:** the first 100 of `/user/repos`, `/orgs/:org/repos` and `/user/agents`, with the chosen ones listed first. Past 100, the API's selection routes are the way.
- **The old repo Actions settings page keeps variables and pull_request_target.** Its secrets part now points to the new page, because it posted plaintext values.

**Gaps:**
- Org-level Actions secrets have no API on main (`/orgs/:org/actions/secrets`). The page exists but will 404 until someone builds the API. secrets-held raised it with keys-lead.
- GitHub's read-only "organization secrets available here" list on repository pages needs `…/organization-secrets`, which isn't on main.

**Next:**
1. Typecheck and astro check.
2. Budgets in tests/web/budget.ts, and web-suite steps in tests/web/run.ts.
3. Build on secrets-held's branch, run githost locally, and walk as a person, an org owner and a repo admin: add, update, select, refuse, remove.
4. Screenshots in light, dark and narrow.
