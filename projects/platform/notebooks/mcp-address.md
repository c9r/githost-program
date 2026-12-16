# MCP's address (plat-record, 2026-12-15)

The docs said `https://<host>/mcp`, and on githost.ai that address sent even a request with a token to
/signin. The server was at `mcp.<host>/mcp`, and Connections gave no address at all (design-head's
try of the front page's claims). product-head chose the address people type and the docs give.

**On githost main at 33abfd505f9d3605f0622ecb7971db9dca27ba2b.** It takes effect once it's deployed.

- mcp takes `/mcp` and `/.well-known/oauth-protected-resource/mcp` by apex routes on the instance's
  host, as api takes `/api` (config/workers.ts).
- MCP_ORIGIN is the instance's own host (config/worker-config.ts mcpOriginOf). So there's still one
  resource: mcp's metadata, auth's connector tokens and api's runner `mcp_url` all name `<host>/mcp`.
- `mcp.<host>` answers 308 to the same path on the host. That applies only to the instance's own
  subdomains; any other host is refused as before. Tokens issued for the old address answer 401 once,
  and a chat reconnects.
- mcp now shares the web app's origin and its session cookie, so every answer sends
  `X-Content-Type-Options: nosniff`. Each answer is JSON or an event stream, and an app's HTML view
  travels inside JSON-RPC (rev-authority's condition). mcp reads only Authorization.
- Settings → Connections shows the address with a copy button.

Still to do: check that githost.ai answers at `/mcp` after the deploy, and tell githost-docs, who
then names that one address in the docs again.
