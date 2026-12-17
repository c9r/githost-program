// A stand-in for Anthropic's GET /v1/models: sk-ant-stand-in-ok… is taken, -bad… refused, -away… a 500.
import { createServer } from "node:http";
createServer((req, res) => {
  const key = String(req.headers["x-api-key"] ?? "");
  const send = (status: number, body: unknown) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
  if (!req.url?.startsWith("/v1/models")) return send(404, {});
  if (key.startsWith("sk-ant-stand-in-ok")) return send(200, { data: [{ id: "claude-stand-in" }] });
  if (key.startsWith("sk-ant-stand-in-away")) return send(500, { error: { message: "overloaded" } });
  return send(401, { type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } });
}).listen(Number(process.env.STANDIN_PORT ?? 8951), "127.0.0.1");
