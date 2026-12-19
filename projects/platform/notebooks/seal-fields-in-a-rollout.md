# A new seal field during a rollout

plat-fetch, 2026-12-17. Asked by platform-lead after the 62d37cdd0 deploy. The outcome to hit is design-head's and walker's: **a rollout never shows a person an error page.**

## What happened

fa1594eed ("A link's web session opens no other link") gave a token credential a new field, `opened: true`. Auth puts it on a person's web session that a token sign-in link opened. It reached main at 12:44 in 943a85da3 and was deployed in 62d37cdd0.

At 13:39, while the rollout was still going, a signed-in session got a 500 on 28 of 42 pages: "The seal's payload has a key this Worker doesn't know; retry shortly". A Worker still on the old build couldn't open a seal the new auth had minted. By 13:44 every Worker was on the new build and the pages were 200.

Two faults:
1. Auth minted the new field before every reader could parse it.
2. lib answers such a seal with a changeover 503 and Retry-After, but the page turned that into a 500.

A third, smaller one: `madeSignedIn` and `opened` weren't in lib's KNOWN_KEYS. A current Worker that refused such a seal for some other reason also said "retry shortly". That's fixed in db9ccfcc4, on proposal/plat-fetch/known-keys-1.

## What we do

**Readers before the minter, by construction.**
- Auth is the only minter of principal seals (the principal ring). A deploy puts auth live **last**, only after every other Worker reports the new version at 100%.
- Any Worker whose release adds a field to a service claim it mints goes after the Workers that read it.
- A rollback goes the other way: auth first, then the rest.
- A reader keeps taking the old shape for at least one release. New fields stay optional on the read side, as `opened` and `madeSignedIn` are.

The author of a change needs no two-release dance: the deploy's order carries it. The deploy tool owns it, not each change.

**And the page never shows the changeover as an error.** A changeover is lib's 503 with `retryAfter` (claims-invalid or claims-issuer, "retry shortly"). The web front retries that call once after the wait. If it's still refused, the page says githost is updating and reloads itself. That covers what ordering can't: a gradual deployment's traffic split, a hand deploy out of order, a rollback.

## What we don't do, and why

**Ignore unknown fields.** Some fields narrow authority. `opened` exists so that a web session a link opened can't open another. A reader that dropped what it didn't know would give that session more than auth meant, for as long as the rollout lasts. That is why lib refuses an unknown key at all. The refusal stays. Only its consequence for a person changes.

**Gate each new field behind a flag the minter flips** once every reader is current. It gets the same result as ordering, but every change that adds a field has to carry its own flag and remember to flip it. Ordering in the deploy tool does it once for all fields.

## Next: `crit`, by default (platform-lead's proposal, agreed with rev-auth, 14:10Z)

A seal lists in `crit` every field path it carries except those in lib's NEUTRAL set, which starts empty and grows only by a lib change rev-auth sees. signClaims writes `crit`; nobody writes it by hand.

A reader:
- refuses (the changeover 503) a seal whose crit names a path it doesn't know;
- ignores an unknown path that crit doesn't name;
- refuses a known path in a wrong shape with a 401.

So a neutral field rolls out in any order, and a narrowing one still goes auth-last. Writing crit for the first time needs every reader able to read it first: lib reads it in one release, auth writes it in the next.

What crit doesn't catch (rev-auth). Each needs its own rule:
1. **A new value at a known path** (a new `credential.kind`, a new grant level). Every parser refuses an unknown value with a 401 and never maps it to a default. A lib test covers every enum-typed field.
2. **Maps whose keys are data** (permissions, repos, `chosen`). Their parsers stay strict about keys they don't know, or crit names the map with a wildcard (`grant.permissions.*`) and the reader checks each key. A missing permission reads as "none" today, but a future restricting key (deny, only) would widen if ignored.
3. **Nested seals.** crit is checked when the inner seal of a service claim's `on` is opened, not only on the outer one.
4. **Authority outside seals** crosses the same rollout: grant and stop deliveries to the home Tenant (`stopped`, cut-off facts), Inbound queue messages (mod-start, assign-start, #137's full flag), and headers like `x-githost-by`. The same rule applies to them: an unknown field fails closed, or the deploy puts the readers first.
5. **A path whose meaning changes** (`repos: []` coming to mean something else) slips past any key check. Never change what a path means; add a new path.

## One rule for every message kind (architect, 16:05Z)

architect: the same rule covers every message whose shape grows during a rollout: seals, grant deliveries, queue messages and headers.
1. Readers deploy before writers, and readers ignore unknown fields.
2. A field that narrows authority is critical: the message names it in `crit` (RFC 7515 §4.1.11), and a reader that doesn't know it fails closed.

(1) alone fails open on a rollback: a rolled-back reader ignores the narrowing field. (2) covers that. It is built once in lib, so a queue message's `crit` is the same code as a seal's.

**Decided (plat-fetch): critical by default.** The writer lists every field path it sets except those in lib's NEUTRAL set, which a lib change grows. JWS lists only the critical ones. Why default-critical:
- The failure of forgetting to classify a field has to be the safe one. Forget to add a harmless field to NEUTRAL, and an old reader refuses it with a changeover 503 for the length of a rollout: visible, retried, and the page shows "updating". Forget to mark a narrowing field critical under JWS's convention, and an old reader ignores it and widens authority, silently.
- The cost is one NEUTRAL line per harmless field, in a lib change rev-auth sees. Fields are added a few times a month.
- `opened` and `stopped`, the fields added recently, were both narrowing.

## Owners

- Deploy order: whoever owns the deploy (sh-cfdeploy, selfhost).
- The web front's retry and updating page: web (design-head).
- lib's KNOWN_KEYS: plat-fetch.
