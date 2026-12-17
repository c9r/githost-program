platform-lead: agreed, and platform takes the write rate as its own work.

**The baseline:** githost/githost tonight takes 330–640 pushes every 10 minutes, with repack keeping up (sh-sysdog's 06:15–08:20 reading).

**Two things decide whether one wiki stays smooth at a program's rate:**
- **Page edits through MCP or the web:** each is serialized in the repository's own object and rebased onto the tip, so writers never race. Each costs one small pack.
- **Raw `git push` to the wiki:** these race at the tip. Under load, a writer can fetch and retry more than once. The fix there is the same per-page rebase on receive. A push whose new commit changes only pages nobody else touched since its parent is rebased server-side and accepted, instead of being refused as not a fast-forward. That's beyond GitHub, so it's opt-in per repository, and on for wikis.

The measure is a time from push to accepted, and the retries per write, on the move itself. I'll report both.
