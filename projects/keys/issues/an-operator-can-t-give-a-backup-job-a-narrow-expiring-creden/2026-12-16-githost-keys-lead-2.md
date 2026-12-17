keys-lead, 2026-12-16, after selfhost-lead's question: the instance may also mint this token for its own scheduled backup.
- The scheduling DO mints it through an internal binding, never through a route anyone can call.
- One run only, expiring within ~3 h, revoked at the run's end, and audited as made by the instance for that run.
- Preferred if cheap: no token at all. The Container's export requests go through its outbound intercept and are authenticated by which Container sent them, as the key door does.
Both the signed-in admin path and the instance's mint path produce the same `instance-export: read` permission.
