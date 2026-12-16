# notes mcp (plat-apisuites porter)
- ported setup in mcp, plugin, roles, messages, pushhooks (mkRepo, owned agents via POST /user/agents {name}); oauth partly (session, esbuild from apps/mcp).
- mcp: TOOLS list updated to system; subrequest cost checks retired; /api/pulls index retired; commit is a string.
- pushhooks: subrequests check retired.
- logs: mcp-plugin-2.log (first full run: mcp 1 pass/ many fail pre-fix). roles passed.
- gaps so far: mcp watches list shape (watchId/lastRangAt vs id/last_rang_at)
- run2 (logs mcp-g-*-1/2.log) fixed: log agent bare name, board `updating`/`top`, issue tool `issue`, plugin live.ts reader->writer, messages take wait=15, pushhooks REGISTER pre-receive + push event, writer-gap check in own repo, oauth cbase https r<port>.receiver.test + /connect.
- gaps: MCP waiting_on `who` vs REST `logins` (pull-tools.ts:97); writer may push .githost/register.ts (docs say admin only); watches shape; unsettled: mcp watch ring never rang, repos tool empty for reader
- run3 logs: mcp-g-*-3.log (oauth-messages-roles, hooks, mcp-plugin)
