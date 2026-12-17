# A new seal field during a rollout

plat-fetch, 2026-12-17. Asked by platform-lead after the 62d37cdd0 deploy. The outcome to hit is design-head's and walker's: **a rollout never shows a person an error page.**

## What happened

fa1594eed ("A link's web session opens no other link") gave a token credential a new field, `opened: true`. Auth puts it on a person's web session that a token sign-in link opened. It reached main at 12:44 in 943a85da3 and was deployed in 62d37cdd0.

At 13:39, while the rollout was still going, c9r's session got a 500 on 28 of 42 pages: "The seal's payload has a key this Worker doesn't know; retry shortly". A Worker still on the old build couldn't open a seal the new auth had minted. By 13:44 every Worker was on the new build and the pages were 200.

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

## Owners

- Deploy order: whoever owns the deploy (sh-cfdeploy, selfhost).
- The web front's retry and updating page: web (design-head).
- lib's KNOWN_KEYS: plat-fetch.
