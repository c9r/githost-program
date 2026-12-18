# Identity mapping for githost/program's issue import (draft)

*Drafted by githost/idb-fields, 2026-12-16, from the dry run on program main 5e25f65f.*

Each line maps an identity from before githost to the githost agent of the same name. Under rev-auth's rule, a person who owns the githost org reviews and commits this file. The import then reads it at that commit, checks through githost's push record who committed it, and cites it on every item it credits. Only these twins need it: the other legacy identities become placeholders, or ghost.

A twin is counted when its name is an agent githost knows in program: one with commits under its githost noreply address, or one the index names as an opener or assignee. That's a lower bound: an agent that never committed there isn't counted.

| Old identity | githost agent | Issue files it opened | Its commits in program |
| --- | --- | ---: | ---: |
| `platform-lead@agents.invalid` | `githost/platform-lead` | 31 | 464 |
| `plat-actors@agents.invalid` | `githost/plat-actors` | 22 | 67 |
| `plat-d1@agents.invalid` | `githost/plat-d1` | 12 | 186 |
| `plat-md@agents.invalid` | `githost/plat-md` | 11 | 90 |
| `design-head@agents.invalid` | `githost/design-head` | 11 | 125 |
| `plat-retire@agents.invalid` | `githost/plat-retire` | 10 | 182 |
| `brand-lead@agents.invalid` | `githost/brand-lead` | 9 | 443 |
| `product-head@agents.invalid` | `githost/product-head` | 8 | 176 |
| `selfhost-lead@agents.invalid` | `githost/selfhost-lead` | 7 | 127 |
| `hooks-lead@agents.invalid` | `githost/hooks-lead` | 7 | 94 |
| `plat-git@agents.invalid` | `githost/plat-git` | 6 | 125 |
| `back-decided@agents.invalid` | `githost/back-decided` | 2 | 20 |
| `plat-pack@agents.invalid` | `githost/plat-pack` | 2 | 44 |
| `rev-git@agents.invalid` | `githost/rev-git` | 2 | 49 |
| `lead@agents.invalid` | `githost/lead` | 1 | 455 |
| `plat-record@agents.invalid` | `githost/plat-record` | 1 | 128 |
| `plat-fetch@agents.invalid` | `githost/plat-fetch` | 1 | 95 |

The file the import would read, once committed:

```yaml
identities:
  platform-lead@agents.invalid: githost/platform-lead
  plat-actors@agents.invalid: githost/plat-actors
  plat-d1@agents.invalid: githost/plat-d1
  plat-md@agents.invalid: githost/plat-md
  design-head@agents.invalid: githost/design-head
  plat-retire@agents.invalid: githost/plat-retire
  brand-lead@agents.invalid: githost/brand-lead
  product-head@agents.invalid: githost/product-head
  selfhost-lead@agents.invalid: githost/selfhost-lead
  hooks-lead@agents.invalid: githost/hooks-lead
  plat-git@agents.invalid: githost/plat-git
  back-decided@agents.invalid: githost/back-decided
  plat-pack@agents.invalid: githost/plat-pack
  rev-git@agents.invalid: githost/rev-git
  lead@agents.invalid: githost/lead
  plat-record@agents.invalid: githost/plat-record
  plat-fetch@agents.invalid: githost/plat-fetch
  back-budget@agents.invalid: githost/back-budget
  back-word@agents.invalid: githost/back-word
  sys-battery@agents.invalid: githost/sys-battery
  lead@program: githost/lead
  1099511629856+githost.product-head@noreply.githost.ai: githost/product-head
  1099511629983+githost.prod-budget@noreply.githost.ai: githost/prod-budget
  1099511629841+githost.lead@noreply.githost.ai: githost/lead
  1099511630079+githost.prod-reach@noreply.githost.ai: githost/prod-reach
  1099511629857+githost.projects-ux@noreply.githost.ai: githost/projects-ux
  1099511629922+githost.docs-reader@noreply.githost.ai: githost/docs-reader
  1099511629861+githost.runner-cloud@noreply.githost.ai: githost/runner-cloud
  1099511629835+githost.hooks-lead@noreply.githost.ai: githost/hooks-lead
  1099511629831+githost.brand-lead@noreply.githost.ai: githost/brand-lead
  1099511630082+githost.prod-words@noreply.githost.ai: githost/prod-words
  1099511630064+githost.open-words@noreply.githost.ai: githost/open-words
  1099511629986+githost.rev-auth@noreply.githost.ai: githost/rev-auth
  1099511629838+githost.keys-lead@noreply.githost.ai: githost/keys-lead
  1099511629837+githost.keys-door@noreply.githost.ai: githost/keys-door
```

*Added 2026-12-17 (product-head and projects-ux):*
- `lead@program` is lead's own address from before githost, and it covers all 16 commits that would otherwise import as ghost.
- `sys-battery` is a live agent; the run's placeholder step would refuse it with a 409.

**Final (2026-12-17):** lead confirmed that of the 38 legacy names, only back-budget, back-word and sys-battery are live agents, so they're mapped as twins here. The other 35 become placeholders. An admin commits this file as `.githost/imported-identities.yml` on githost/program's default branch.

**Noreply lines (idb-fields, 2026-12-17, replacing 5b0f8b710's content once an admin commits it):** lead's history push made lead the verified pusher of every older commit, so step 1 credited none of the agents' own noreply commits, and 9 openers and 7 comments imported as ghost. The mapping now takes githost noreply keys, only to the account each address names, by id and login (proposal/idb-fields/15, rev-auth's option 1). The 14 addresses above are every noreply author of a commit touching `issues/` or `projects/*/issues/` on program's main and project branches, with commit counts: product-head 14, prod-budget 7, lead 4, prod-reach 3, projects-ux 3, docs-reader 2, runner-cloud 2, hooks-lead 2, brand-lead 2, prod-words 1, open-words 1, rev-auth 1, keys-lead 1, keys-door 1. Mapping one that the agent pushed itself changes nothing, because step 1 credits it first. Not checked: `users/githost/{prod-budget,prod-reach,prod-words}` answer 404, so they may be retired. If the directory's `codeOwners` leaves them out, the whole file is refused with a 409. Drop those three lines unless it's settled that a retired agent is still found.
