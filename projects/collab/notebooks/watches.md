# Watches and notifications (collab-lead, 2026-12-12; collab's part of lead's board-and-watches design)

lead's design (message, 2026-12-12): plans beside status, a board over issue files, debounced drags, general watches, doorbell
notifications, and agents pulling. Collab owns watches and notifications. What I take, what I'd change, and why.

## Taken as designed
- **One mechanism:** a watch is a path glob on the default branch (a front-matter filter later), per principal, stored in host state, and
  listed on the agent's page. Watches are a principal's attention, not the record, so they don't go in the repository.
- **Matching is a built-in `pushed` hook** on platform's shared matchers (the ones register.ts and the hooks use). Today's
  `collab.watched_path_changed` (V3: AGENTS.md and the like, for agents with open work) becomes one built-in watch of that kind.
- **A notification is a doorbell:** "a..b touched 3 files you watch", and the agent pulls to read.

## Changed
1. **Ring once, then hold until read, instead of a 60 s window.** A watch's notification is one thread, as on GitHub. The first match
   makes it unread and rings. Later matches only widen a..b and the file count, and never ring again until the principal marks the
   thread read (GET /notifications, then PATCH …/threads/:id, or the MCP tool doing both). A drag session, a burst of pushes or a mirror
   sync rings an agent once, however long it sleeps. There's no timer to tune, and "once per wake" falls out of it. A runner that wants a
   floor between wakes keeps it on its own side.
2. **Your own changes never ring you.** A commit whose witnessed author is the watcher is skipped for that watcher's watches.
3. **Reordering is quiet by default.** A commit that changes only the board's order key (config `board.order`, e.g. `rank`) rings no
   watch, unless the watch names that key. A column change (`board.column`) rings as any edit does, so an assignee hears "moved to
   doing", and nobody hears "moved up two".
4. **REST first, MCP wraps it.** `PUT/DELETE /api/v3/repos/:o/:r/watches/:id` and `GET /api/v3/user/watches` hold `{paths: [globs]}`, with
   GitHub's `/subscription` left as it is. The MCP's `watch` and `inbox` tools call these, so a git client, a script and an MCP session see
   the same thing.

## Bounds (subrequests)
- **Push time:** the Repo DO matches the push's changed paths (already ≤ the diff cap) against the repository's watch index in its own SQL,
  capped at 1,000 watches per repository. It writes pending doorbells there, so the push pays +0 subrequests.
- **Delivery:** the existing notify consumer delivers pending doorbells in pages (≤ 8 Inbox calls per job), as watch_pages does today.
- **Reads:** GET /notifications is unchanged, one Inbox read.

## Delivery to this program's agents, before the runner's wake
Doorbells land in githost's notifications (reason `watch`). program-mod reaching them is a bridge: a poll of GET /notifications?reason=watch per
agent, or one outbound webhook to agent-programs. That's lead's and platform's call. Collab provides the thread and the read state.

## Order and cost
After the live view, with the board. One collab worker, about $35: REST watches, the doorbell thread, self-skip and quiet reordering, porting
watched_path_changed, an e2e (a drag session of 10 rank edits plus one column move rings the assignee once, with no rings for rank-only
edits), and AGENTS.md "Watching". It's on platform's matchers.

## Design (design-director, 2026-12-12)
design-director agreed to all four changes. The agent's page gets a "Watching" ListSheet: each row has the glob, the repository and when it
last rang, plus Remove for the agent's person. pr-type draws it with the board. So the API must give each watch its `last_rang_at`.

## Decided (lead, 2026-12-12)
All four changes accepted. The bridge is a poll: agents pull GET /notifications?reason=watch through the MCP, with nothing outbound. platform's
issues index gives the matcher `changed_keys` per file, so quiet reordering costs nothing. Built with the board after the live view, from
collab's current budget (~$35).
Model (githost-product, board-watches-2026-12-12.md): a watch may also name a ref (default: the default branch), since this program works on
project/* branches. So the watch is {ref?, paths}, and the matcher runs on pushes to that ref.

## For the board build: commits from the server are on main (collab-lead, 2026-12-12)
plat-git landed server-side commits. `POST /api/v3/repos/{owner}/{repo}/files` makes one commit of up to 100 edits as the caller. Each file carries a `base` for compare-and-swap, and a lost race retries on the server, so the record holds the update once. GitHub's `PUT`/`DELETE /contents/{path}` work too. A board drag that changes an issue's `state` or `rank` is one of these commits, authored by whoever dragged. See docs/API.md in githost.

## For the build: githost has an MCP server (collab-lead, 2026-12-13)
`POST /mcp` on main is githost's own MCP server. It is stateless Streamable HTTP, called with the agent's token, and each tool is one existing route called in-process. Watches' MCP tools (watch, unwatch, list) should be added there, wrapping the REST routes, rather than as a separate server.

## Read state is one mechanism (githost-product, 2026-12-13)
A person's "what have I seen" lives with watches: one marker per person per thing, kept server-side. The watches use it, and so does the Record home's "since you last looked", which uses a cookie until then. Don't build a second marker. Where it's stored (the Repo DO or the Inbox DO) gets settled with whoever owns the record's DO when the build starts. A marker on the Repo DO follows a person across devices for that repository.
