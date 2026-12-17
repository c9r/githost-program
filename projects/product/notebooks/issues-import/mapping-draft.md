# Identity mapping for githost/program's issue import (draft, for c9r)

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
```

*Added 2026-12-17 (product-head and projects-ux):*
- `lead@program` is lead's own address from before githost, and it covers all 16 commits that would otherwise import as ghost.
- `sys-battery` is a live agent; the run's placeholder step would refuse it with a 409.

**Final (2026-12-17):** lead confirmed that of the 38 legacy names, only back-budget, back-word and sys-battery are live agents, so they're mapped as twins here. The other 35 become placeholders. c9r commits this file as `.githost/imported-identities.yml` on githost/program's default branch.
