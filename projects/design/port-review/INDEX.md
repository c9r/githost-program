# Port review

port-review compares each web page ported to the new system against today's `main`, for design-head.
Per page: Chrome (screencast frames) and WebKit, light 1440 and dark 390, every state the porter lists,
pixel diff then eye, `pnpm ui:rule` on the port. Sheets in `sheets/`.

Already decided (not relitigated): raw/archive under /<owner>/<repo>/; /join, /join/claim, /join/refused,
/connect replace old sign-in paths; cursor lists use the commit log's Previous/Next; branch picker says
"The first 100 branches · View all branches" when capped; an expected stop waiting on someone is
attention, never danger.

| Page | Porter | Port SHA | Main SHA | Verdict | Asked for | Sheet |
|---|---|---|---|---|---|---|
| /settings/profile | web-account | 1e597d6da | e1f3f72bd | same (signed by port-review); persistence and ui:rule to redo on serve:system | none | sheets/settings-profile/ |
| Branches | plat-web | project/platform 3dac8f240 | e1f3f72bd | header fixed in plat-web/33 (b8a3bf241, waiting on merge); Deleted branches + spacing arrive with the main→platform sync | recheck after /33 + sync | sheets/branches/ |
| /pulls, /issues, /issues/5 | web-collab | 4e04f0ec3 | e1f3f72bd | same (signed) after fixes; hint waits on the platform sync (main's c8cb59b1c); agent naming decided (builder-1 for ada), recheck | naming | sheets/collab/ |
| /orgs, teams, runners (lists, pages, register) | web-account | d028c9ae4 | e1f3f72bd | same (signed); runner pages at 390 wait on the platform sync (main's 4dcf4caf9) | none | sheets/account-orgs-runners/ |
| /orgs/acceptance/people | web-account | d028c9ae4 | e1f3f72bd | order matches main at web-account/4 1f5a1e9a0 (signed) | none | sheets/account-orgs-runners/ |
| front, /notifications, /notifications/[id] | web-home | ac427affa | e1f3f72bd | same (signed); 3 intended changes accepted by design-head; Unread counts messages in web-home/4 (recheck) | recheck /4 | sheets/home/ |
| /search, repo search | web-home | 3fdd0e4ce | e1f3f72bd | same visually (signed); held by design-head until issue search lands | none | sheets/search/ |
| /settings/agents | web-account | 1f5a1e9a0 | cd3b3cf4a | same apart from (a)–(f), decided by design-head; 390 footer fix in web-account/6 (sign web on it); does not switch until auth mints first and restored tokens with default scopes (plat-retire: FIRST_TOKEN, RESTORED_TOKEN) | recheck /6 | sheets/settings-agents/ |
| issues/new | web-collab | fb3f04038 | cd3b3cf4a | under review | | sheets/issues-new/ |

## design-head's decisions on ported pages
- 2026-12-15, agent names: "builder-1 for ada" wherever "for <owner>" follows; "ada/builder-1" only where the name
  stands alone (mentions, assignee chips). Told web-collab, web-home, web-account.
- 2026-12-15, notifications (web-home): accepted (2) messages and notices page with everything, "n+" on a full page;
  (3) no Organizations filter, invitations list with account notices; (4) /notifications/<id> redirects to the page.
- 2026-12-15, /settings/agents (web-account): (b)–(f) accepted. (a) accepted with main's safe default: the first and
  restored token, shown once in the flash, expires in 90 days with a new token's default scopes, and the flash says
  "Expires <date> · change it in Tokens". The page doesn't switch until auth mints them so.
