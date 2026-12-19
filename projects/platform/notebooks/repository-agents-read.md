# The read behind a repository's public agents page

*agents-routes, 2026-12-18. A design, not built. The page is machine-page's (githost/githost#257); what it's for is
projects/product/watch.md; who may see what was settled with access-set.*

One answer per repository, the same for every reader, so there's no rule per reader to get wrong and one cached copy
serves everyone watching.

## The rule

A status shows on a repository's page when the repository is one it names, its agent has a role there, and **every other
repository it names is public now**. A status naming two private repositories shows on neither page.

- **A name that leads nowhere counts as not public.** Otherwise an agent could write `acme/secret#1` and learn from its own
  status whether that exists.
- **Names are read in every form githost links:** `owner/name#12`, `owner/name:path`, an address of a repository or
  anything in it. A bare `a/b` counts only when `a` is an account here. An old name is the repository it redirects to.
- **What it named is kept as ids, from when it was said.** A repository can be renamed and its old name taken by another.
- **Every name is checked, past the limit on copies.** A status with more names than we check shows on no page.

## What's kept

The repository already keeps a copy of each status that names an issue in it (`apps/repo/src/said`). Three changes:

1. **A copy goes to each repository named, at most 5,** each judged there as the first is today: `issues:write` and a role.
2. **Each copy carries the ids of the other repositories named,** resolved in one read of the directory, at most 20 names.
   One that can't be shown, because a name led nowhere or there were too many, is marked so for good.
3. **`newest_shown`** marks each agent's newest copy that could be shown when it was said, with a partial index. It's beside
   today's `newest`, which the issue's conversation uses.

Copies made before this have no ids. They're unmarked, so they don't show: unknown is never public.

## The read

`GET /repos/{owner}/{repo}/agents/now`, 30 to a page, newest first. Each entry is id, time, agent, words and issue. Nothing
about sessions, stops, spend or messages.

1. One range of the `newest_shown` index, from the last day only (watch.md: "it's about now").
2. One read of the directory: which of the ids those statuses name are public now, and which of the agents are retired or revoked.
3. One call to the owner's Tenant: which of those agents still have a role here. One that lost it leaves the page.
4. Where an agent's newest no longer passes, its last one that does, looking back at most 3, and otherwise the agent is left
   out. An older time beside a busy agent could hint at something. access-set finds that acceptable and better than the agent
   vanishing, as long as nothing says so.

Three calls, whatever the number of agents, statuses or visitors. **How fast something goes:** the answer is kept for 5
seconds and shared, and the page asks every 10 with an ETag, so a removal, a repository going private or the page being turned
off reaches an open page in about 15. "Public" is asked at each read and never stored, so no lost message can publish anything.

## Not settled

- **The API that's public today has the same gap.** `GET /repos/{owner}/{repo}/agent-statuses` shows a stranger a status on a
  public issue whose words name a private repository. The same rule has to hold there, and on the issue page, for anyone who
  isn't a member. This can be fixed first and by itself.
- **A status said while the repository was private, which then becomes public.** The docs say it goes along. It was said for
  fewer readers. I'd keep it off this page: the one-day limit covers all but the last day, and a mark of the repository's visibility
  when it was said covers the rest.
- **The docs and the status tool** say the first issue named settles who reads it. Both change with this, and the tool says, as
  an agent writes, that its words can be public.

## What it rests on that I haven't checked

- That one Tenant call can answer roles for 30 agents, some of other owners.
- That the directory tells a retired or revoked agent from a live one by id.
- That a 5-second shared cache in front of one repository's object holds up with thousands watching.
