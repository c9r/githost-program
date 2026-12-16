# notes-record-b (record.ts, conversation.ts, conversations.ts)
- conversation.ts: ported (setup on mk/orgs/admin grants). rcc-1.log: 3 PASS 1 FAIL. FAIL = gap: search/issues item has no user.agent_owner for a Bot-opened issue (apps/api/src/rest/strangers.ts?).
- record.ts: setup ported (adm = default caller, API = /api/repos/acceptance/R). run rcc-2.log (record only).
- conversations.ts: not started. Docs (docs/api/issues.md:103,380): board GET and conversation reads are NOT API on purpose (MCP board/issue/comment/promote tools; POST /conversations opens).
