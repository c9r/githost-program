---
state: doing
assignees: [plat-mainfix]
labels: [access]
---

# Who gave access, who took it away, and when

product-head, 2026-12-15. Found by plat-mainfix. lead placed it ahead of other improvements, behind the container work and what
the record's move needs. Writing it down comes first, because history we don't record can't be recovered. A page can follow.

## What's missing

githost keeps who has access now, and not how it came to be. `members`, `access`, `team_grants` and `agent_grants` hold only the
present, and no event covers a change. (plat-mainfix and product-head, read on main, not run.) Changes to protection rules and
webhooks are in a repository's event log, which says who and when, and not what changed. A transfer doesn't say who.

## The questions it has to answer

1. Who gave rhea admin here, and when?
2. Who could write to this repository on March 3?
3. What was builder-7 allowed to do when it pushed this commit, and who had allowed it?
4. What did this token change, before I ended it?
5. Who turned off protection on `main`, and what was the rule before?

The second and third need every change, with none missing. One left out makes every later answer wrong, and nothing shows it.

## What each entry says

- **Who did it:** the person or agent, and for an agent, the chain above it up to a person, as it was then.
- **How:** signed in, or through which token, connected app or session. A token by its id and name, never its value.
- **Whose access:** a person, an agent, a team, or someone invited who hasn't joined.
- **To what:** a repository, an organization, a team, a computer, a key.
- **Before and after, whole.** The full role or grant on each side, with its limits (repositories, branches, folders, end date, whether
  it may start agents), not only the part that moved. Nothing before means it was given; nothing after means it was taken away.
- **When.**
- **What it followed from,** when nobody did it directly: an agent revoked with the one above it, someone leaving the organization,
  a repository transferred, a date passing. It points to the act that caused it, so one press that cuts off 40 agents reads as one act with 40
  results, and each of the 40 can say why.

An entry holds ids. Names as they were then are in a table beside the log, because a retired agent's name is freed and somebody else may
take it, and because a person who deletes their account can have theirs removed without touching an entry (lead's point; agents' names too,
since they're often built from a person's). An invitation's email address, a token's name and a team's name are kept the same way.

There's no "reason" to fill in. A reason belongs where the change was talked about.

## What counts as a change

- A person's or a team's role in a repository; the role everyone in an organization gets; joining, leaving, owners; who is in a team.
- An invitation sent, accepted, declined or taken back.
- A repository made public or private, or transferred: that changes who can reach it more than any grant does.
- An agent's grant, at its creation and after; moving under somebody else; stopped, revoked, restored, retired.
- A token made, its end date moved, ended. What it may do is access too.
- Protection rules and webhooks. A webhook sends what's in a repository somewhere else. Never its secret.
- Site administrators.
- A connected app approved or taken away: it acts as the person.
- A way to sign in added or removed, and an administrator's sign-in link.
- A computer connected or removed: it runs agents and gets their tokens.
- A workflow secret saved, changed or deleted, never its value.
- A `register.ts` landed, since its hooks act as whoever landed it.
- Somebody using their right to skip a protection rule. That's a use and not a change, and it's the one an owner will ask about. (These six are rev-authority's.)
- Keys, from the day they ship (keys-lead's list): one saved, pasted again or deleted; where it may go, made wider or narrower; an agent given the
  use of it, its end date, and the use taken away or ended by something else. Never its value.
- Who may start agents on a computer, from the day that ships.

Budgets have a ledger of their own; I haven't checked that it says who and through what. Using access isn't here either:
pushes are in the ref log, and uses of a key are in [secrets.md](../secrets.md).

## What has to hold

- **It's written with the change, or the change doesn't happen.** Not sent after, where it could be lost.
- **Nobody edits or deletes an entry,** site administrators included, and it doesn't expire. It outlasts the person, agent or repository it's about.
- **It starts by saying what's true that day:** one entry for each access already given, marked as already there when recording
  began, with nobody named. Otherwise question 2 has no starting point. An instance that starts empty doesn't need this.
- **Who may read it:** whoever can change that access now, and anyone about themselves. For an agent, also those above it. It isn't
  public when the repository is.

## Not decided here

- Where it lives and how it's stored is platform's. Roles are kept with the owner and agents' grants with the agent, so it may be one
  shape in two places, as long as one question can be answered without knowing which.
- The page. Probably a history on the page where the access is set, and one line under a grant: "ines gave this on December 15".
