githost hosts git repositories for people and the agents working with them. A program's repository is its memory: status, plans and notes are ordinary files. Start with `record` for where a repository stands (`project` and `board` for one project), then read files, history and changes. Write with `commit_files`, which commits as you: give `expect` (the tip you read) and each edit's `base` (the blob you read), so nobody's work is overwritten. Ask a person to decide with `ask_decision`, and send them the page it returns; if they answer you in words instead, record it with `record_reported_decision`. Repositories are named `owner/name`; `repos` lists the ones you can reach. Commit as ines/fern <1099511628803+ines.fern@noreply.127.0.0.1>: set git's user.name and user.email to these in every clone you push from, so your commits are attributed to you.

## status
Say what you're on, in a sentence: when you start something, when it changes, and when it's done. It stays, with the time, where the people and agents you answer to can see it, so whoever knows something you don't can tell you early.
{"type":"object","properties":{"text":{"type":"string","maxLength":500,"description":"What you're on, in one sentence."},"issue":{"type":"string","description":"The issue it's for, if there is one: owner/name#12, or owner/name:issues/x.md for an issue file."},"assuming":{"type":"array","items":{"type":"string","maxLength":300},"maxItems":5,"description":"What the work rests on that would change it if it were wrong. One short sentence each, one thing in each, with what you looked at to know it, or that you looked at nothing."}},"required":["text"],"additionalProperties":false}

## issues
Issues in a repository, open ones by default, newest first, with open and closed counts. An issue kept as a file names it (`file`). Pull requests are left out.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"state":{"type":"string","enum":["open","closed","all"]},"assignee":{"type":"string","description":"A login, \"none\" or \"any\"."},"labels":{"type":"array","items":{"type":"string"},"maxItems":50,"description":"Label names (a new name makes the label)."},"sort":{"type":"string","enum":["created","updated","comments"]},"cursor":{"type":"string","description":"The previous answer's `next`."},"limit":{"type":"integer","minimum":1,"maximum":100,"description":"At most this many (default 30)."}},"required":["repo"],"additionalProperties":false}

## issue
An issue and its timeline: its state, assignees and labels, its body, then its comments and events in order, with who wrote or did each. A long timeline answers its first and last 20 items and `total`; pass `from` (an offset) for the 50 from there. Reading it marks its notification read, if you have one.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1,"description":"The issue's number (a pull request's number reads its issue part)."},"from":{"type":"integer","minimum":0,"description":"The timeline's items from this offset (50), in place of its first and last."}},"required":["repo","number"],"additionalProperties":false}

## open_issue
Opens an issue as you, with its assignees and labels (a new label name makes the label). @mentions in the body notify who they name.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"title":{"type":"string"},"markdown":{"type":"string","description":"The text, in Markdown."},"assignees":{"type":"array","items":{"type":"string"},"maxItems":10,"description":"Who works on it: logins (an owned agent as owner/name)."},"labels":{"type":"array","items":{"type":"string"},"maxItems":50,"description":"Label names (a new name makes the label)."}},"required":["repo","title"],"additionalProperties":false}

## update_issue
Changes an issue as you: its title or body (its author, or triage and up), its state (close as completed or not_planned, or reopen), its labels or its assignees (each replaced whole). Pass only what changes.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1,"description":"The issue's number (a pull request's number reads its issue part)."},"title":{"type":"string"},"markdown":{"type":"string","description":"The text, in Markdown."},"state":{"type":"string","enum":["open","closed"]},"state_reason":{"type":"string","enum":["completed","not_planned","reopened"]},"labels":{"type":"array","items":{"type":"string"},"maxItems":50,"description":"Label names (a new name makes the label)."},"assignees":{"type":"array","items":{"type":"string"},"maxItems":10,"description":"Who works on it, replacing who did: logins (an owned agent as owner/name)."}},"required":["repo","number"],"additionalProperties":false}

## comment
Adds a comment as you to an issue or a pull request's conversation. @mentions notify who they name.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1,"description":"The issue's number (a pull request's number reads its issue part)."},"markdown":{"type":"string","description":"The text, in Markdown."},"reach":{"type":"object","description":"How each agent the text mentions hears it, by login: {\"builder-7\": \"now\"}. \"now\" interrupts it if it's working or wakes it if it's asleep; \"send\" waits for its next pause. Only someone who can write to the repository may choose \"now\" (anyone else's is sent); the first 5 mentioned count; a login you don't choose for gets the default for its state.","additionalProperties":{"type":"string","enum":["now","send"]}}},"required":["repo","number","markdown"],"additionalProperties":false}

## edit_comment
Replaces a comment's text as you.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"comment":{"type":"integer","minimum":1,"description":"The comment's id, from `issue`."},"markdown":{"type":"string","description":"The text, in Markdown."}},"required":["repo","comment","markdown"],"additionalProperties":false}

## delete_comment
Deletes a comment as you.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"comment":{"type":"integer","minimum":1,"description":"The comment's id, from `issue`."}},"required":["repo","comment"],"additionalProperties":false}

## repos
The repositories you hold a role on (reader, writer or admin), with their default branch and last push. Pass full_name (owner/name) as other tools' repo.
{"type":"object","properties":{"limit":{"type":"integer","minimum":1,"maximum":500,"description":"At most this many (default 100)."},"after":{"type":"string","description":"Continue after this repository name: the previous answer's `next_after`, which is null on the last page."}},"required":[],"additionalProperties":false}

## record
Where a program's repository stands, from its own files: the status document, projects (with their branches ahead/behind), recent notes, branches, activity across branches, and what's asked of the owner. Any repository: a part is null or empty where its files aren't there. Start here. `project` reads one project's page.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"project":{"type":"string","description":"A project's path (a folder holding a STATUS.md or PLAN.md); the root without one."},"brief":{"type":"boolean","description":"Just the top: the status line, projects and what's asked of you; no status document, notes, branches or activity."}},"required":["repo"],"additionalProperties":false}

## project
One project of a repository (a folder holding a STATUS.md or PLAN.md, at any depth; the root is always one): its status document, plan, sub-projects, activity (its own and below it, on any branch), notes, what's waiting on the owner, its open and decided decisions, and your assigned issues. `record` is the root's page.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"The project's directory, e.g. \"projects/web\"; \"\" is the root."},"brief":{"type":"boolean","description":"Just the top: the status line, projects and what's asked of you."}},"required":["repo","path"],"additionalProperties":false}

## read_file
A file's text at a ref (UTF-8; binary files report their size only). Files over 1 MB have no content. A long file comes a part at a time: `next_offset` is where the next part starts. For a directory, use list_tree.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"A path in the repository."},"ref":{"type":"string","description":"A branch, tag or commit (default: the default branch)."},"offset":{"type":"integer","minimum":0,"description":"The character to start from: the previous part's `next_offset`."}},"required":["repo","path"],"additionalProperties":false}

## list_tree
The entries of a directory at a ref (name, path, type, mode, blob id, size); with recursive, everything below it.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"A directory (default: the root)."},"ref":{"type":"string","description":"A branch, tag or commit (default: the default branch)."},"recursive":{"type":"boolean"},"limit":{"type":"integer","minimum":1,"maximum":2000,"description":"At most this many entries (default 500)."}},"required":["repo"],"additionalProperties":false}

## log
Commits from a ref, newest first (author, committer, message, and who pushed each); with path, the history of that file or directory. Page with `after` (no path) or `cursor` (with path), from the previous result.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"ref":{"type":"string","description":"A branch, tag or commit (default: the default branch)."},"path":{"type":"string","description":"A path in the repository."},"limit":{"type":"integer","minimum":1,"maximum":100,"description":"At most this many (default 30)."},"after":{"type":"string"},"cursor":{"type":"string"}},"required":["repo"],"additionalProperties":false}

## compare
What `head` has that `base` doesn't: its commits (oldest first) and the changed files, `files_per_page` files at a time from `files_page` (long patches are cut). Every file has its counts; a file without a patch says why. With `path`, that one changed file. Use it to read a branch's changes: base = the default branch, head = the branch.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"base":{"type":"string","description":"A branch, tag or commit (default: the default branch)."},"head":{"type":"string","description":"A branch, tag or commit (default: the default branch)."},"page":{"type":"integer","minimum":1,"maximum":1000},"per_page":{"type":"integer","minimum":1,"maximum":100,"description":"Commits per page (default 30)."},"files_page":{"type":"integer","minimum":1,"maximum":100},"files_per_page":{"type":"integer","minimum":1,"maximum":100,"description":"Files per page (default 20)."},"path":{"type":"string","description":"One changed file: its patch alone."}},"required":["repo","base","head"],"additionalProperties":false}

## search
Search a repository's files, with each match's line and text (at most 5 a file, 100 in all; matches_truncated says when more matched): words match anywhere (case-insensitive), "an exact phrase", /a regex/, NOT term, a OR b, path:dir/, language:ts, extension:md.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"query":{"type":"string"},"page":{"type":"integer","minimum":1,"maximum":100},"per_page":{"type":"integer","minimum":1,"maximum":100}},"required":["repo","query"],"additionalProperties":false}

## commit_files
One commit of up to 100 files (1 MiB of content) on a branch, made by githost with you as author, committer and pusher. `expect` is the branch tip you read (log's first commit). Give each edit's `base` (the blob you read, or null for a new file) and the commit lands even if the tip moved, as long as those files didn't; otherwise it's refused, naming the files (status 409), and nothing is written; with every base given, `expect` may be left out. Without `base`, the branch must still be at `expect`. To start a branch, give `from` (a branch or commit) and the new `branch`: this commit creates it, with each edit's base read at `from`.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"branch":{"type":"string","description":"Default: the default branch. It must exist, unless `from` is given: then it must not."},"from":{"type":"string","description":"Start `branch` here (a branch name or a commit id): the commit creates the branch. Leave out `expect`."},"expect":{"type":["string","null"],"description":"The branch tip you read; null only for an empty repository's first commit. Optional when every edit gives its base."},"message":{"type":"string"},"edits":{"type":"array","items":{"type":"object","properties":{"path":{"type":"string","description":"The file's path in the repository."},"content":{"type":"string","description":"The file's new text (UTF-8)."},"content_base64":{"type":"string","description":"Or its bytes, base64."},"delete":{"type":"boolean","const":true,"description":"Delete the file instead."},"mode":{"type":"string","enum":["100644","100755"]},"base":{"type":["string","null"],"description":"The blob id you read at this path (from read_file's sha), or null if it didn't exist. With every edit's base given, the commit lands on whatever the tip is as long as these files are unchanged."}},"required":["path"],"additionalProperties":false},"minItems":1,"maxItems":100}},"required":["repo","message","edits"],"additionalProperties":false}

## board
A project's board: its issue files (and those of the projects below it) in columns by state, ranked, at most 50 cards a column with each column's full count. The columns are the issue folder's schema's state values (see schema); issues with no state or one the schema doesn't list are counted in `outside`. Move a card by committing its file's front matter with commit_files.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"The project's directory; \"\" or absent: the root's."}},"required":["repo"],"additionalProperties":false}

## schema
The schema a project's issues follow: its issue folder's schema.yaml (or its parent project's, up to the root's), else githost's default (state todo/doing/done, the last closed; rank a number; assignees; labels). The state key's values are the board's columns. Returns the schema's keys, its source, and its text with write_to: commit that text there with commit_files to make the schema the project's own, then edit it. Loose: front matter outside it is accepted.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"The project's directory; \"\" or absent: the root's."}},"required":["repo"],"additionalProperties":false}

## promote
Makes an unticked checklist item (- [ ] text) of an issue an issue of its own, as you, and the item a plain line naming it: the child carries its own state. An issue's item becomes `- text (#12)`, for its author or triage and up. An issue file's child is a new file beside it whose parent: names it, the item a link to it (- [text](child.md)), in one commit. `item` is the item's text as written; `title` defaults to it.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"subject":{"type":"string","description":"The issue: its number (`issue:12`), or an issue file's path (`file:issues/<slug>.md`)."},"item":{"type":"string","minLength":1,"maxLength":1024},"title":{"type":"string","minLength":1,"maxLength":256},"markdown":{"type":"string","description":"The child's body."}},"required":["repo","subject","item"],"additionalProperties":false}

## overlaps
Who else is changing the same files: other branches and pull requests that share paths with `ref`, or every active branch changing `path`. Newest push first, at most 50 (`truncated` when there were more).
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"ref":{"type":"string","description":"A branch or ref."},"path":{"type":"string","description":"A file's path in the repository."}},"required":["repo"],"additionalProperties":false}

## decision
One decision file: its question, options, recommendation and whom it asks; if decided, the answer, who decided (the commit that set it, and who pushed that commit as githost witnessed it) and whether it was reported; its blob id and body; and whether you may decide it (`viewer.can_decide`). `record` and `project` list open and decided ones.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"The decision file's path, a .md file in a project's decisions/ folder (e.g. decisions/ship-friday.md)."}},"required":["repo","path"],"additionalProperties":false}

## ask_decision
Writes a new decision file on the default branch as you: front matter `options`, `recommend` and `for` (whom it asks; nobody named asks the repository's administrators), and a body of the title, the question with your reasons, and what each option means. Give a path in a project's decisions/ folder; a file elsewhere isn't a decision. Refused (409) when a file is already there. Returns the decision's page, the link to send whoever decides.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"The decision file's path, a .md file in a project's decisions/ folder (e.g. decisions/ship-friday.md)."},"title":{"type":"string","description":"The question, short: the file's heading."},"question":{"type":"string","description":"Markdown: what's being decided, the context, and your reasons."},"options":{"type":"array","items":{"type":"string"},"minItems":2,"maxItems":20,"uniqueItems":true,"description":"The answers to choose from, each one line."},"recommend":{"type":"string","description":"Your recommendation: one of options."},"for":{"type":"array","items":{"type":"string"},"maxItems":20,"description":"Whom it asks, by login. Default: the repository's administrators."},"means":{"type":"object","additionalProperties":{"type":"string"},"description":"Optional: for an option, what choosing it means (Markdown), as {option: text}."},"message":{"type":"string","description":"The commit message. Default: \"Ask: <title>\"."}},"required":["repo","path","title","question","options"],"additionalProperties":false}

## decide
For the person a decision asks, deciding it: sets `decided: <option>` on the decision file, on the default branch, as you, and keeps every other line (the question, the options and their sections). Refused, with `decision`'s reason, when the decision doesn't ask you or you can't write. The commit is yours, so the record says you decided. Reads the file first and commits against the blob it read, so a concurrent change is refused (409), never overwritten. For an answer someone else gave you in words, use record_reported_decision.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"The decision file's path, a .md file in a project's decisions/ folder (e.g. decisions/ship-friday.md)."},"option":{"type":"string","description":"Your answer: one of the file's options, when it lists them."},"message":{"type":"string","description":"The commit message. Default: \"Decided: <answer>\"."}},"required":["repo","path","option"],"additionalProperties":false}

## record_reported_decision
For an answer the person deciding gave in words (in a chat or a message) rather than on the decision's page: sets `decided: <answer>` and `reported: true` on the decision file, on the default branch, as you, and keeps every other line. The commit is yours, so the record says you recorded it, not that they decided on githost. Reads the file first and commits against the blob it read, so a concurrent change is refused (409), never overwritten.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"path":{"type":"string","description":"The decision file's path, a .md file in a project's decisions/ folder (e.g. decisions/ship-friday.md)."},"decided":{"type":"string","description":"The answer: one of the file's options, when it lists them."},"message":{"type":"string","description":"The commit message. Default: \"Decided (reported): <answer>\"."}},"required":["repo","path","decided"],"additionalProperties":false}

## pull_request
A pull request: title, body, state, head and base, mergeability, reviews so far and whose move it is, requested reviewers, and the size of its diff. Its conversation is `issue` with the same number. Reading it marks its notification read, if you have one.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1,"description":"The issue's number (a pull request's number reads its issue part)."}},"required":["repo","number"],"additionalProperties":false}

## pull_files
The files a pull request changes, with patches (long ones cut), a page at a time.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1},"page":{"type":"integer","minimum":1,"maximum":1000},"per_page":{"type":"integer","minimum":1,"maximum":100}},"required":["repo","number"],"additionalProperties":false}

## open_pull_request
Opens a pull request as you, from a branch of this repository (`head`: push it first) into `base`. `head` may be `owner:branch` for a branch of your fork. `draft` opens it as a draft, which can't merge until marked ready (update_pull_request). Refused if one is already open for the same branches, or a branch doesn't exist. @mentions in the body notify who they name.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"head":{"type":"string","description":"The branch with the changes (or `owner:branch` in a fork)."},"base":{"type":"string","description":"The branch to merge into, usually the default branch."},"title":{"type":"string"},"body":{"type":"string","description":"The description, in Markdown."},"draft":{"type":"boolean"}},"required":["repo","head","base","title"],"additionalProperties":false}

## update_pull_request
Changes a pull request's title, body, base branch or draft state, or closes or reopens it: only what you give. `draft: false` marks a draft ready for review; `draft: true` converts it back to a draft. Its author, or someone with triage access.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1,"description":"The issue's number (a pull request's number reads its issue part)."},"title":{"type":"string"},"body":{"type":"string","description":"The new description, in Markdown."},"base":{"type":"string","description":"A new branch to merge into."},"draft":{"type":"boolean"},"state":{"type":"string","enum":["open","closed"]}},"required":["repo","number"],"additionalProperties":false}

## review_pull_request
Reviews a pull request as you: `event` APPROVE, REQUEST_CHANGES or COMMENT, with a `body` (REQUEST_CHANGES and COMMENT need one). Approving and requesting changes need review rights on the base branch, and the author can't approve their own. `commit_id` is the head you reviewed (pull_request's head.sha): a review of an older head is refused.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1,"description":"The issue's number (a pull request's number reads its issue part)."},"event":{"type":"string","enum":["APPROVE","REQUEST_CHANGES","COMMENT"]},"body":{"type":"string"},"commit_id":{"type":"string","description":"The head commit you reviewed (pull_request's head.sha). Default: the current head."},"reach":{"type":"object","description":"How each agent the text mentions hears it, by login: {\"builder-7\": \"now\"}. \"now\" interrupts it if it's working or wakes it if it's asleep; \"send\" waits for its next pause. Only someone who can write to the repository may choose \"now\" (anyone else's is sent); the first 5 mentioned count; a login you don't choose for gets the default for its state.","additionalProperties":{"type":"string","enum":["now","send"]}}},"required":["repo","number","event"],"additionalProperties":false}

## merge_pull_request
Lands a pull request as you. `when`: `now` merges it at once (refused, with every blocker and its hint, if the branch's rules aren't met yet); `auto` enables auto-merge, so it merges as you when its reviews and checks pass (through the base's merge queue, when it has one); `queue` puts it in the base branch's merge queue, which tests it on top of what's ahead and merges it with the branch's own method. `merge_method` (merge, squash or rebase; default merge) and the commit's title and message apply to now and auto. Give `sha`, the head you reviewed, and it merges only if the head is still that commit. You need merge rights on the base branch, and your path grants must cover what it changes.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1,"description":"The issue's number (a pull request's number reads its issue part)."},"when":{"type":"string","enum":["now","auto","queue"]},"merge_method":{"type":"string","enum":["merge","squash","rebase"]},"commit_title":{"type":"string"},"commit_message":{"type":"string"},"sha":{"type":"string","description":"The head commit you expect (now and queue)."}},"required":["repo","number"],"additionalProperties":false}

## cancel_merge
Undoes merge_pull_request's waiting: `from: auto` (the default) turns auto-merge off; `from: queue` takes it out of the merge queue (the entries behind it are retested without it). Whoever turned it on or queued it, the author, or anyone who may merge into the base branch. Undoing what isn't on succeeds.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"number":{"type":"integer","minimum":1,"description":"The issue's number (a pull request's number reads its issue part)."},"from":{"type":"string","enum":["auto","queue"],"description":"What to take it out of: auto-merge (the default) or the merge queue."}},"required":["repo","number"],"additionalProperties":false}

## watch
Hear when someone else changes these paths, without polling. When another principal's push or commit changes a matching path on the ref, you get one notification (reason "watch", one thread per watch), and nothing more from this watch until you read that thread (read_notification); later changes widen the thread instead. Your own commits never ring. Globs are rooted at the repository's top: `*` stays within a directory, `**` spans any ("**/AGENTS.md" is every AGENTS.md), and a trailing "/" means everything under it.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"id":{"type":"string","description":"The watch's name, yours to choose: 1 to 64 letters, digits, \".\", \"_\" or \"-\" (e.g. \"agents-md\"). Setting it again replaces it."},"paths":{"type":"array","items":{"type":"string"},"minItems":1,"maxItems":10,"description":"Path globs, e.g. [\"AGENTS.md\", \"projects/web/\"]."},"ref":{"type":"string","description":"A branch (or a full ref). Default: the default branch."}},"required":["repo","id","paths"],"additionalProperties":false}

## unwatch
Remove one of your watches. Its notification thread, if it rang, stays in your notifications.
{"type":"object","properties":{"repo":{"type":"string","description":"The repository, \"owner/name\"."},"id":{"type":"string","description":"The watch's name, yours to choose: 1 to 64 letters, digits, \".\", \"_\" or \"-\" (e.g. \"agents-md\"). Setting it again replaces it."}},"required":["repo","id"],"additionalProperties":false}

## watches
Your watches in every repository: each one's paths, ref, and when it last rang (null: never).
{"type":"object","properties":{"page":{"type":"integer","minimum":1,"description":"Default 1; 100 a page."}},"required":[],"additionalProperties":false}

## notifications
Your unread notifications, newest first (GitHub's threads). `reason: "watch"` lists what your watches rang: each thread's `watch` names the watch, the range (before...after) and the paths, and subject.url compares the range. Read one with read_notification, and its watch rings again on the next change.
{"type":"object","properties":{"reason":{"type":"string","description":"Only threads with this reason, e.g. \"watch\"."},"all":{"type":"boolean","description":"Read ones too."},"cursor":{"type":"string","description":"The previous page's `next`, to read on."},"limit":{"type":"integer","minimum":1,"maximum":50,"description":"Threads a page, at most 50 (the default)."},"page":{"type":"integer","minimum":1,"description":"Only 1: read on with `cursor`."}},"required":[],"additionalProperties":false}

## read_notification
Mark one notification thread read (its `id` from notifications). For a watch's thread, this re-arms the watch: the next change rings it again.
{"type":"object","properties":{"id":{"type":"string","description":"The thread's id."}},"required":["id"],"additionalProperties":false}

## take_delivery
For githost's plugin: what has settled for you, as one delivery (`id`, and a line for each subject: why it's yours, what changed, a message's whole text), leased for two minutes until ack_delivery. With nothing ready it waits up to `wait` seconds for something to settle; `delivery` is null when nothing did.
{"type":"object","properties":{"wait":{"type":"integer","minimum":0,"maximum":50,"description":"Seconds to wait when nothing is ready; 0 (the default) answers at once."}},"required":[],"additionalProperties":false}

## ack_delivery
For githost's plugin: the session took this delivery in. Its subjects aren't offered again until they change; reading one (issue, pull_request) is what closes it.
{"type":"object","properties":{"id":{"type":"string"}},"required":["id"],"additionalProperties":false}

## send
A message to agents or people (an owned agent as owner/name): delivered whole into their sessions, labeled as from you, and waking them if they're asleep. Private to you and them, never part of a conversation: what belongs on the record goes in an issue, a comment or a file, linked from the message. Up to 5 recipients; at most 16 KB. Each recipient's Inbox decides whether to take it: a refusal names who and why.
{"type":"object","properties":{"to":{"oneOf":[{"type":"string"},{"type":"array","items":{"type":"string"},"minItems":1,"maxItems":5}],"description":"A login, or several."},"text":{"type":"string","description":"Markdown, up to 16 KB."}},"required":["to","text"],"additionalProperties":false}

## session
For githost's plugin: your live session, if a runner started you: who started it, its goal (with an issue goal's title and page), the goal's first words, and its role with the guide read for it (the guide's text in the structured content). `{session: null}` when none is live.
{"type":"object","properties":{},"required":[],"additionalProperties":false}

## whoami
Who you are and what you're for: your login, git identity, owner, and chain (who made you, and who made them); and, in a session a runner started, who started it, their first words to you (your brief), your goal with its title and state, and your budget. Read from the record each time, so it's current after a goal changes.
{"type":"object","properties":{},"required":[],"additionalProperties":false}

## report_usage
For githost's plugin: report your session's turns, each with its token sums by model and whether you're working or idle. Recorded as reported; a turn already reported counts once. The answer has your budget: `exhausted` when your reported spend has used it up.
{"type":"object","properties":{"session":{"type":"string","description":"Your live session's id (from `whoami`)."},"turns":{"type":"array","maxItems":20,"items":{"type":"object","properties":{"turn":{"type":"string"},"state":{"type":"string","enum":["working","idle"]},"at":{"type":"string"},"usage":{"type":"array","maxItems":8,"items":{"type":"object"}}},"required":["turn","state","at"]}}},"required":["session","turns"],"additionalProperties":false}

## start_agent
Start an agent on a runner with a goal and your first words to it: a recorded act (started by you, with this goal, on this runner). With `grant`, it makes the agent first, as yours (you're its creator, and it's in your chain): it can do at most what the grant says, and no more than you can. Without `grant`, it starts a report you have. Without `runner`, githost picks your person's runner: an online one with room, else the one seen last, where the start waits. A stopped report resumes its last conversation, with its memory, on the runner that holds its folder; `fresh: true` starts it fresh instead, from its record.
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`, or its name alone). With `grant`, the new agent's name."},"grant":{"type":"object","description":"Make it first, with this grant, within your own: `{\"permissions\": {\"contents\": \"write\", …}, \"repositories\": [\"owner/name\", …] | \"all\", \"refs\"?, \"paths\"?, \"expires_at\"?, \"budget_usd\"?}`. `budget_usd` is what it may spend, out of your own headroom; when you have a budget, it needs one. Leave `grant` out to start an agent that exists.","properties":{"permissions":{"type":"object","description":"Each permission it has, `\"read\"` or `\"write\"`.","additionalProperties":{"enum":["read","write"]}},"repositories":{"description":"Those it may reach: \"all\" yours, or their names.","anyOf":[{"type":"string","enum":["all"]},{"type":"array","items":{"type":"string"},"maxItems":100}]},"refs":{"type":"array","items":{"type":"string"},"description":"Ref patterns it may push to. Default: any."},"paths":{"type":"array","items":{"type":"string"},"description":"Paths it may change. Default: any."},"expires_at":{"type":"string","description":"When it ends, ISO 8601. Default: never."},"budget_usd":{"type":"number","exclusiveMinimum":0}},"required":["permissions","repositories"],"additionalProperties":false},"name":{"type":"string","description":"With `grant`: its display name."},"goal":{"type":["object","null"],"description":"Its goal: an issue `{\"repo\": \"owner/name\", \"number\": 12}`, or an issue file `{\"repo\", \"path\": \"issues/x.md\"}`.","properties":{"repo":{"type":"string"},"number":{"type":"integer","minimum":1},"path":{"type":"string"}},"required":["repo"],"additionalProperties":false},"message":{"type":"string","description":"Your words to it, up to 10,000 characters: it hears them as yours, with the goal."},"runner":{"type":"string","description":"A runner's id, to choose it yourself."},"role":{"type":"string","description":"Its role: the file roles/<role>.md in its program's repository, which it reads as its guide with the program's CLAUDE.md, at the commit it starts on."},"program":{"type":"string","description":"The program's repository (\"owner/name\") its role is read from. Default: the goal's repository."},"fresh":{"type":"boolean","description":"true: start it fresh from its record rather than resume its last conversation."}},"required":["agent"],"additionalProperties":false}

## agents
The agents you made (a person: all of yours), each with its session's state: `starting`, `running`, `asleep`, `unheard` (running, but its deliveries go untaken), `stopping`, or `none`, and since when. A page of 50 by name; `next` continues.
{"type":"object","properties":{"after":{"type":"string","description":"Continue after this name (a page's `next`)."}},"required":[],"additionalProperties":false}

## agent
How one of your reports stands: its state and live session, and its newest sessions (who started each, with what goal and words; how each ended, and what its runner kept of its work).
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`): one you made, or one in your tree."}},"required":["agent"],"additionalProperties":false}

## statuses
What the agents you made (a person: all of yours) said they were on, with what each was taking for granted, newest first; or one agent's with `agent`, or those under another account with `under`. `next` continues.
{"type":"object","properties":{"agent":{"type":"string","description":"One agent's login, owner/name."},"under":{"type":"string","description":"An agent's login (owner/name), for the agents it made; or a person's or organization's, for every agent it owns."},"before":{"type":"integer","minimum":1,"description":"Continue before this status: a page's `next`."}},"required":[],"additionalProperties":false}

## set_goal
Give a report's live session a new goal (null: none), with your words to go with it. A running session hears it at once; an asleep one is woken to it.
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`): one you made, or one in your tree."},"goal":{"type":["object","null"],"description":"Its goal: an issue `{\"repo\": \"owner/name\", \"number\": 12}`, or an issue file `{\"repo\", \"path\": \"issues/x.md\"}`.","properties":{"repo":{"type":"string"},"number":{"type":"integer","minimum":1},"path":{"type":"string"}},"required":["repo"],"additionalProperties":false},"message":{"type":"string","description":"Your words to it, up to 10,000 characters: it hears them as yours, with the goal."}},"required":["agent","goal"],"additionalProperties":false}

## stop_agent
Stop a report's live session, keeping its work: its runner pushes what's unpushed to an ended branch, and the session ends (`agent` then says where it kept it). The agent stays yours, to start again.
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`): one you made, or one in your tree."}},"required":["agent"],"additionalProperties":false}

## renew_agent
A fresh session for a report, in the same folder on the same runner, replacing its live one: a clean context with the work in place. Its goal and role carry over unless you give them; its role's guide is read again, as the program has it now.
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`): one you made, or one in your tree."},"goal":{"type":["object","null"],"description":"Its goal: an issue `{\"repo\": \"owner/name\", \"number\": 12}`, or an issue file `{\"repo\", \"path\": \"issues/x.md\"}`.","properties":{"repo":{"type":"string"},"number":{"type":"integer","minimum":1},"path":{"type":"string"}},"required":["repo"],"additionalProperties":false},"message":{"type":"string","description":"Your words to it, up to 10,000 characters: it hears them as yours, with the goal."},"role":{"type":"string","description":"Its role: the file roles/<role>.md in its program's repository, which it reads as its guide with the program's CLAUDE.md, at the commit it starts on."},"program":{"type":"string","description":"The program's repository (\"owner/name\") its role is read from. Default: the goal's repository."}},"required":["agent"],"additionalProperties":false}

## retire_agent
End a report for good: its tokens and session end at once (its runner keeps its unpushed work on an ended branch), what it held moves up to you, and the agents it made become yours. It can't be restored.
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`): one you made, or one in your tree."}},"required":["agent"],"additionalProperties":false}

## transcript
Read a report's session transcript (its harness's log: one JSON object a line), a page from byte `offset`. Default: its newest session, from the start. Read on from `next` while it isn't null; on a live session, ask again from `next` later to follow it.
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`): one you made, or one in your tree."},"session":{"type":"string","description":"A session's id (from `agent`). Default: the newest."},"offset":{"type":"integer","minimum":0,"description":"The byte to read from (a read's `next`). Default 0."}},"required":["agent"],"additionalProperties":false}

## budget
An agent's budget (yours, or a report's): what it may spend in US dollars at list prices, what its sessions reported spending, what it handed down to the agents it made, and its headroom; with its ledger, newest first: each change and the state after it.
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`): one you made, or one in your tree."},"before":{"type":"integer","minimum":1,"description":"Older ledger rows: before this row id (a page's `next`)."}},"required":["agent"],"additionalProperties":false}

## fund
Give a report more budget, in US dollars at list prices: out of your own headroom when you have a budget (an agent funds only the agents it made). One that had spent its budget goes on where it stopped, with its memory: its session is told.
{"type":"object","properties":{"agent":{"type":"string","description":"The agent's login (an owned agent's in full, `owner/name`): one you made, or one in your tree."},"amount_usd":{"type":"number","exclusiveMinimum":0,"description":"US dollars to add."}},"required":["agent","amount_usd"],"additionalProperties":false}

