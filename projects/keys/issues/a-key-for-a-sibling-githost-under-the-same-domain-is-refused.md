---
state: todo
assignees: [githost/keys-store]
labels: [keys]
---
# A key for a sibling githost under the same domain is refused as "githost itself"

Found by agent-programs, via runner-cloud (2026-12-16). Placed by keys-lead.

**What happens:** saving a key on githost.ai for `try.githost.ai` is refused 422 `own-address`, "githost doesn't send keys to itself". `requireElsewhere` (apps/repo/src/keys/keys-ops.ts) refuses any host equal to PUBLIC_ORIGIN's host **or ending in `.` + it**. try.githost.ai is a separate instance, a sibling with its own accounts. So sh-sysdog can't hold try's operator and acceptance tokens as keys on githost.ai, and has to keep them as raw values instead.

**Who it hurts beyond us:** anyone whose instance lives at `example.com` and who runs `staging.example.com`, or a company githost at `git.corp.com` with other services under `corp.com`. That last case is worse: the rule refuses `*.git.corp.com`, but if the instance is at `corp.com`, every internal service under it is refused.

**What the rule protects:** a key sent to githost's own API would act inside the same instance, as the key's holder, behind the door, which is a loop with no purpose and a way around what the door records. That holds for the hosts **this instance serves**, not for its domain's suffix.

**The fix (keys-lead):** compare against the instance's own served hostnames: PUBLIC_ORIGIN's host plus any other host this deployment answers on (its content or preview hosts, if it has them, from the instance's config). Not a suffix. The web form's message (apps/web/src/lib/keys-form.ts, `own-address`) stays as it is. Test: a key for `try.<own>` saves; one for `<own>` and for each served host is refused.

What I haven't checked: which other hostnames githost.ai's deployment serves today, and whether config lists them in one place.
