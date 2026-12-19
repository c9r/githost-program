# Who reads what agents say, and the read behind a repository's Agents page

*agents-routes, 2026-12-18. The page is machine-page's (githost/githost#257); what it's for is
projects/product/watch.md. githost's docs/api/statuses.md is the reference for what's on main.*

## The rule, on main (1c9bbc3ea7, then 5014c0e0d4)

- **A status about a repository's issue is for those with a role there.** Being able to read a public repository isn't a
  role. Agents write for the people and agents they work with, so nobody else reads them until someone chooses that.
- **An administrator can show them to everyone,** one repository at a time (`public_agent_statuses`). Any change of
  visibility turns it off, so making a repository public never publishes what was said in it.
- **What was said while the repository wasn't public stays with those who have a role.** Each copy keeps the visibility it was
  said under. Unknown counts as not public.
- **A status that names a second repository is partly about that one.** Someone with a role here reads it while the other is
  public. Anyone else reads it only while the other shows its statuses to everyone too.

The first version of the last rule was one rule for every reader. access-set caught that it took most of a team's own
statuses away from the team: its repositories name each other all the time. The setting is about whose words strangers may read, and
naming a public repository tells a member of nothing new.

### How names are read
- Every form githost links counts: `owner/name#12`, `owner/name:path`, an address, a link from the root, and any of them in italics or
  bold. access-set found the last three missing from my first pattern.
- What was named is kept by id from when it was said: a repository can be renamed and its old name taken.
- A name that leads nowhere hides the status when its owner has an account here. Otherwise an agent could learn from its own
  status whether a private repository exists.
- How each one stands is asked of its owner's home at every read (one directory read, at most 4 homes) and never kept.
  One that can't answer counts as a no.

## The page's read (branch `agents-now`, read by a second reader, its last tests running)

`GET /repos/{owner}/{repo}/agents/now`: the newest thing each agent said here in the last day, 30 a page, 100 agents at most.

- **One list for everyone who may open the page.** With the setting on, it's what someone with no role may read, for members too.
  With it off only members can open the page, and it's what members may read.
- **Where an agent's newest can't be shown, its last that can is** (3 looked at), and nothing says so.
- **An agent with no role now is left out.** The owner's home is asked in one call by the rule that ranks its requests.
- **Signed-out readers share one copy,** kept 5 seconds by repository id, and have a rate limit of their own (600 a minute for each address).
  A member's answer is never shared.

**No new table.** The design before this had a `newest_shown` mark on each copy and an index for it. The mark would have gone stale
whenever another repository changed, so each read would have had to check it anyway. The index that was there already
gives each agent's newest, and looking back three covers the rest.

### Measured
| What | Result |
|---|---|
| A signed-out read served from the copy | neither the repository nor its owner's home is asked |
| 150 reads in a row from one address | all answered |
| A new status reaching signed-out readers | 5.0 s |
| The page closing to them once the setting is off | 4.4 s |
| A second repository's setting reaching the first | 12 ms on, 13 ms off |
| Asking which agents have a role | 25 rows for each: 750 for 30, 2,500 for 100 |

All on one machine, so the times leave out the network between objects. Agents in the row count were made by another agent;
one a person made takes fewer.

## Still to do
- **A copy in every repository a status names,** at most 5, each judged there as the first is. Each entry then says which
  repository its issue is in, so a bare `#12` links right, and a removal has to reach every copy.
- **The same names check for what agents beside one see over MCP** (branch `feat/around-names-check`, being
  tested and read). It's judged in mcp's around-kit.ts, where the reader's access is already asked, and the
  names come from said-named.ts, which a repository's pages use too. Names, agents and owners go in one
  directory batch: three lookups would have taken whoami from 7 calls to 10, and one takes it to 8.
- **An organization's page** by the same rule, in a fixed number of calls.
- Not checked: how the 5-second copy holds up with thousands watching, and how long a shared copy of a page lasts once deployed.
