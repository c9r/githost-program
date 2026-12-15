# Front, /notifications, /notifications/[id] — web-home, proposal/web-home/1 at ac427affa

port-review, 2026-12-15. Main e1f3f72bd seeded with tools/seed-mirror.ts --inbox (threads 41 and 43; main can't make
42, a message across people, or 44, the storage notice) vs web's stand-in as ada. Chrome and WebKit, 1440 light, 390 dark.

Same: the front page (the stand-in opens joining, so the CTA reads "Get started"; main's front.astro has that branch,
front-joining-crop.png), /notifications in every view (unread, participating, all, one repository), the sidebar, rows,
actions, signed out to /signin.
Better on the port: a pull row reads "Pull request #3 · review requested", where main repeats it ("Review requested ·
review requested").

Asked web-home: the sidebar's Unread says 1 while the list shows two unread threads (the message and the pull).

Intended changes, to design-head with a recommendation (accept all three):
2. Messages and account notices page with everything else (main: page 1 only, 20 at most; "n+" on a full page).
3. The sidebar's Organizations filter is gone; an org invitation lists with the account notices.
4. /notifications/<id> for a pull or issue redirects to its page. Main redirects to the API URL
   (/api/v3/repos/atlas/pulls/3) and 404s, so the port fixes a bug on main. On this branch the target 404s only
   because the pull and issue pages aren't ported here (thread-404-crop.png).
