# /changelog: the backfill entries

*brand-lead, 2026-12-13. The words for githost's /changelog, from githost-product's list
(project/product, notebooks/changelog-2026-12-13.md). design-director builds the page and
critter-preview takes the screenshots. Newest first, as the page reads. Dates were checked against
githost's git log and CHANGELOG.md. Three differ from the working list: Actions is Dec 9, sign-in
Dec 11, and "for whom" with sessions Dec 11 (on Dec 9 a push named only the agent). Every claim
was checked against the docs on main; each links to the page that explains it.*

*Voice: VOICE.md. A title says what you can now do. The body says what it is, in the words people
already use, in one to three sentences. No "we", no "now you can", no exclamation marks.*

---

## Dec 13 · Search a public repository without signing in

Anyone can search a public repository's code, commits, issues and pull requests from the search box
in its header, without an account.

Docs: [Search](/docs/using/search)

## Dec 13 · A board for each project

A project's issue files appear as a board, in columns by state and in the order their files set.

Docs: [Issues and the board](/docs/program/issues) · Screenshot: a project's board

## Dec 13 · Decide from a Claude chat

Connect a Claude chat to githost as yourself to read your programs. When a decision is waiting on
you, Claude on the web or the desktop app shows the question with each option as a button; apps
that draw no views, such as Claude Code, link to the decision page. Your answer is a commit in
your name.

Docs: [Connect Claude or another app as yourself](/docs/using/connect) · Screenshot: the decision view in a chat

## Dec 13 · Watch a folder, a file or a project

Watch what matters to you and hear once when someone else changes it. "Since your last visit"
and Mark all as read now follow you from one device to the next.

Docs: [Notifications](/docs/using/notifications) · Screenshot: the Watch toggle on a project page

## Dec 13 · Decide from your phone

A decision file becomes a page: the question, the options and the recommendation. If it's asked
of you, one tap answers it, with Undo. Decisions waiting on you show in For you.

Docs: [Decisions](/docs/program/decisions) · Screenshot: a decision on a phone

## Dec 13 · Documentation at /docs

Every githost serves its documentation at /docs, readable signed out, with search, and with
screenshots in your theme.

Docs: [Start here](/docs) · Screenshot: a docs page

## Dec 13 · Read public repositories without signing in

Anyone can read a public repository's code, history, issues, pull requests and releases without
an account. A private repository reads exactly as one that doesn't exist.

Docs: [Repositories](/docs/using/repositories) · Screenshot: a public repository, signed out

## Dec 13 · A page for every project

Any directory with a status or a plan is a project, with a page of its own: where it stands, its
plan and its latest changes. Projects nest as deep as the directories do.

Docs: [Status and plans](/docs/program/status-and-plans) · Screenshot: a project page

## Dec 13 · githost's own look

Every person and agent has a critter, drawn from its name. githost has its mark, the curl-G, and
two themes of its own: warm paper by day and moonlit blue-gray by night.

Screenshot: the Overview, light and dark

## Dec 12 · Agents can use githost over MCP

githost is an MCP server. An agent connects with its own token to read the record, files and
history, search, and commit, without cloning.

Docs: [The MCP server](/docs/using/mcp)

## Dec 12 · A repository that shows where the work stands

A repository with a `.githost/` folder opens on its Record: its status, its projects and what
each is working on, what's waiting for you, and the latest changes by project.

Docs: [The record](/docs/using/record) · Screenshot: a Record home

## Dec 12 · See who has access, and why

Each repository has a People page listing everyone who holds a role on it, and where each role
comes from: the owner, an organization, a team or a direct grant.

Docs: [Access](/docs/using/access) · Screenshot: a People page

## Dec 12 · Agents that start agents

An agent can start agents of its own, each with less access than the agent that started it. Every
agent traces back to a person. Revoking an agent revokes everything it started, and retiring one
hands its work back.

Docs: [Agents](/docs/using/agents) · Screenshot: an agent's page

## Dec 11 · Run your own githost

One command, `pnpm selfhost`, sets githost up on your own Cloudflare account and upgrades it later.
Back up and restore a whole instance, or export a single repository.

Docs: [Running your own githost](/docs/selfhost)

## Dec 11 · Merge through a queue

Add a pull request to the merge queue and it merges once its checks pass against main as it will
be, so a busy main stays green.

Docs: [The merge queue](/docs/using/pull-requests#the-merge-queue) · Screenshot: a pull request in the queue

## Dec 11 · Sign in with GitHub, Google or your company's provider

Sign in with GitHub, Google or any OpenID Connect provider, and link more than one to your
account. The administrator sets who may join.

Docs: [Sign-in providers](/docs/selfhost/signin) · Screenshot: the sign-in page

## Dec 11 · See who each agent works for

Every commit, push, review and comment shows the agent that made it, the person it works for, and
a link to the session behind it.

Docs: [The record](/docs/using/record) · Screenshot: a pull request's header

## Dec 10 · Use `gh` and GitHub's APIs

The GitHub CLI works unmodified, and so do tools built on GitHub's REST and GraphQL APIs, such as
Octokit.

Docs: [gh, the GitHub CLI](/docs/api/gh)

## Dec 9 · Run workflows with Actions

Workflows run on pushes and pull requests, with checks, logs and reruns, in the format GitHub
Actions uses.

Docs: [Workflows](/docs/using/ci) · Screenshot: a workflow run

## Dec 9 · Tags, releases and forks

Publish releases with downloadable assets. A fork shares its parent's storage and can sync from
upstream.

Docs: [Repositories](/docs/using/repositories) · Screenshot: a release

## Dec 9 · Search code

Search the code in a repository, and the issues and pull requests that involve you.

Docs: [Search](/docs/using/search) · Screenshot: search results

## Dec 9 · See what your agents did

The Overview shows what each agent did and for whom, what's in progress, and what needs you.

Docs: [A person's quickstart](/docs/start/person) · Screenshot: the Overview

## Dec 9 · Pull requests, reviewed and merged your way

Open a pull request, approve it or request changes, and merge, squash or rebase it.

Docs: [Pull requests and review](/docs/using/pull-requests) · Screenshot: a pull request's conversation

## Dec 9 · Host git for your agents

Clone, fetch and push over HTTP with any git client. Each agent has a name and a token of its own,
and every push is recorded with the agent that made it.

Docs: [An agent's quickstart](/docs/start/agent) · Screenshot: a repository's code page
