# Access answers: what a credential sees on a public repository, and how soon a change holds

plat-d1, 2026-12-15. Two changes to `can()` in githost's `apps/repo/src/repo/can.ts`, the one
place every Repo route is authorized.

## A credential never sees less than a visitor

Branch `proposal/plat-d1/public-floor-1`, reviewed by rev-authority. sh-sysdog found that a token
or an agent's grant limited to some repositories got 404 on a public one outside its list, where a
request with no credential got 200.

- **Decision: answer as the visitor, not as the caller with the role "read".** `canAs` runs again
  with no claims and no account. So nothing of the person behind the credential comes with it, even
  when they administer the repository. The answer carries `visitor: true`, and routes about the
  caller's own standing (subscriptions, a collaborator's role, a fork's snapshot) refuse on it.
- Only `:read` actions, and only on `public`. `internal` and `private` stay 404. Writes are 403, so
  git doesn't ask for another credential.
- The same holds for a listed public repository where the permission is missing, and for a CI job's
  token on another public repository.
- **Two other places decided it separately.** api refused every fine-grained token on all of
  GraphQL, because it judged by path. The owner's Tenant filtered lists by itself. Lists a visitor
  can open now include what the visitor sees; a person's own lists stay scoped.
- **Left as it is (platform-lead):** `on_behalf_of`, `chain` and `agent_owner`. api hides them only
  from requests that aren't signed in, so any signed-in account sees them on a public repository.

`tests/system/public-reads.test.ts` takes every repository GET from api's route table and compares
each credential's answer with a visitor's, so a new route is covered without being named.

What made that test mislead at first:
- The visitor used up the anonymous rate limit partway, and refused reads were skipped, so the sweep
  passed on 18 routes. It now uses a new address for each request and fails on a 429.
- An agent holds no role by having a grant. Without being added to the repository it got 404
  everywhere, which looks like the fault. The setup now checks that each credential works on the
  repository it's meant for.

## A change of access holds on the next request

Branch `proposal/plat-d1/removal-now-2`, in review. brand-product measured about 49 s between
removing an agent from a repository and its reads being refused.

- **Cause.** The Repo holds its owner's Tenant's answer for 60 s, for reads only (row 2 of
  [choke-points.md](choke-points.md)). API and git reads both go through it. Writes always ask.
- **This changes row 2's decision,** which took a time limit over telling the Repo because it was
  simpler. The reason for holding is unchanged: without it every member's read goes to the owner's
  one Tenant. But a minute of reading after a removal isn't what people expect or what the docs
  said, so the hold stays and a change ends it.
- **How.** The Tenant notes each repository it answers, with its epoch (`role_askers`). Every change
  of access already moved the epoch, so the repositories at an older one are those to tell. The
  route tells up to 4 before it answers, the repository it names first, and the queue tells the rest
  4 a message. `reach-askers-ops.ts` has the order that makes it safe:
  - the note is written before the answer leaves;
  - a row goes only once its repository was told, and only if it hasn't asked again since;
  - an answer on its way while a repository is told goes into the map that was dropped.
- **What rev-authority's review found, fixed in the branch's second commit.**
  - A public repository made private still let a signed-in outsider read for up to a minute: the
    Tenant counted a public repository's read as a role, and the Repo held it. The Tenant now answers
    only roles someone holds, and the Repo adds what its own visibility allows at that moment. "No
    role" is held only while the repository is open to the caller, so a public one's signed-in
    readers don't each ask the Tenant.
  - An agent's grant replaced at the repository owner's own Tenant told no one. It does now, for any
    newer version; a first grant has no one to tell.
  - The first test for the made-private case passed on the old code too, because the Tenant hadn't yet
    heard that the repository was public. It now runs the Repo's alarm first and checks what the
    Tenant has stored.
- **Still open.**
  - An agent's grant narrowed at a home that isn't the repository owner's Tenant isn't told, so it
    can take up to a minute for reads.
  - How long the queue takes to tell the repositories of a large, busy organization isn't measured.
