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
| Branches | plat-web | project/platform 3dac8f240 | e1f3f72bd | regressions asked: repo header, Deleted branches | 3 fixes | sheets/branches/ |
| /pulls, /issues, /issues/5 | web-collab | 4e04f0ec3 | e1f3f72bd | same (signed) after fixes; hint waits on the platform sync (main's c8cb59b1c); agent naming with design-head | done | sheets/collab/ |
| /orgs, teams, runners (lists, pages, register) | web-account | d028c9ae4 | e1f3f72bd | same (signed); runner pages at 390 wait on the platform sync (main's 4dcf4caf9) | none | sheets/account-orgs-runners/ |
| /orgs/acceptance/people | web-account | d028c9ae4 | e1f3f72bd | order by login coming in web-account/4 | sort | sheets/account-orgs-runners/ |
| front, /notifications, /notifications/[id] | web-home | ac427affa | e1f3f72bd | same; 3 intended changes to design-head (recommend accept); unread count asked | 1 question | sheets/home/ |
