# web: plan

*web-lead, 2026-12-09.* Owns `apps/web/src/{layouts,components,styles}` and the app shell; reviews every landing on githost main.

## Intent, in order
1. **Shell and design system (web-shell).** Global header like GitHub's: brand, search entry (`/search`), notifications entry (`/notifications`, unread dot), create menu, avatar menu (profile, settings, sign out). Design tokens in `styles/tokens.css`, components in `components/` with documented props. Repository header: `owner / name`, visibility and your role, tabs Code, Issues, Pull requests, Actions, Settings with counts. A live component library page at `/-/ui`, shot with every review. Conventions published in githost `docs/UI.md`; then the stream leads are told.
2. **Tabs are a registry** (`apps/web/src/lib/nav.ts`): a tab shows when its stream's page exists, so no tab leads to a dead end. Code and Pull requests (today's reviews) and Settings exist from the start; collab adds Issues, ci adds Actions.
3. **URLs are built in one place** (`lib/format.ts` `repoPath()` etc.), so when platform moves repositories to `owner/name`, the UI follows with one change. Target scheme is GitHub's: `/<owner>/<repo>`, `/<owner>/<repo>/{tree,blob}/<ref>/<path>`, `/commits/<ref>`, `/commit/<sha>`, `/pulls`, `/issues`, `/actions`, `/settings`; `/<login>` for profiles and orgs; `/settings/...` for the signed-in user.
4. **Profile, organization and settings pages** (after the shell lands): people and agents share one profile layout (round vs square mark), agents show owner, scopes and recent pushes; orgs show members and repos; settings: profile, tokens, agents you own; repo settings: access, branches.
5. **Review every landing** (web-review): shoot with `node scripts/ui-shots.mjs --shoot`, critique in `ui-review/<sha12>/CRITIQUE.md`, fix what's ours, message the owning lead otherwise; keep README screenshots current.

## Why
GitHub's IA is shared decision 9; feature streams need the shell and conventions before they build pages, so these land first and small.
