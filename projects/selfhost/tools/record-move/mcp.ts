// One MCP tool call over Streamable HTTP, as Claude Code's `http` MCP client makes it: initialize,
// the initialized notification, then tools/call, with `Authorization: Bearer <token>` on each.
// Answers the tool's result (its first text content parsed as JSON when it is JSON). Node
// built-ins only. sh-sysdog, 2026-12-15.

/** A tool's answer: whether it said it failed, and its first text content (as JSON when it is). */
export interface ToolAnswer {
  readonly isError: boolean;
  readonly value: unknown;
}

interface RpcAnswer {
  readonly id?: number;
  readonly result?: { readonly tools?: readonly { readonly name: string }[]; readonly isError?: boolean; readonly content?: readonly { readonly type: string; readonly text?: string }[] };
  readonly error?: { readonly code: number; readonly message: string };
}

/** The JSON-RPC answer with `id` from a body that is JSON or an event stream. */
function answerOf(contentType: string, body: string, id: number): RpcAnswer | undefined {
  const all: unknown[] = [];
  if (contentType.includes("text/event-stream")) {
    for (const line of body.split("\n")) if (line.startsWith("data:")) all.push(JSON.parse(line.slice(5).trim()));
  } else if (body.trim() !== "") all.push(JSON.parse(body));
  for (const a of all.flat()) if (typeof a === "object" && a !== null && (a as RpcAnswer).id === id) return a as RpcAnswer;
  return undefined;
}

/** One request after the handshake, in a session of its own. Throws on any transport or RPC failure. */
async function mcpRequest(url: string, token: string, method: string, params: Record<string, unknown>): Promise<NonNullable<RpcAnswer["result"]>> {
  let session: string | undefined;
  let next = 1;
  const post = async (message: Record<string, unknown>): Promise<RpcAnswer | undefined> => {
    const r = await fetch(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-protocol-version": "2025-06-18",
        ...(session !== undefined ? { "mcp-session-id": session } : {}),
      },
      body: JSON.stringify({ jsonrpc: "2.0", ...message }),
    });
    session = r.headers.get("mcp-session-id") ?? session;
    const body = await r.text();
    if (!r.ok) throw new Error(`MCP ${String(message.method)} → ${String(r.status)} ${body.slice(0, 200)}`);
    return typeof message.id === "number" ? answerOf(r.headers.get("content-type") ?? "", body, message.id) : undefined;
  };
  const init = await post({
    id: next++,
    method: "initialize",
    params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "record-move", version: "1" } },
  });
  if (init?.result === undefined) throw new Error(`MCP initialize: ${init?.error?.message ?? "no answer"}`);
  await post({ method: "notifications/initialized" });
  const id = next++;
  const answer = await post({ id, method, params });
  if (answer?.result === undefined) throw new Error(`MCP ${method} ${typeof params.name === "string" ? params.name : ""}: ${answer?.error?.message ?? "no answer"}`);
  return answer.result;
}

/** The names of the tools the server lists for the bearer of `token`. */
export async function mcpTools(url: string, token: string): Promise<readonly string[]> {
  return ((await mcpRequest(url, token, "tools/list", {})).tools ?? []).map((t) => t.name);
}

/** Calls tool `name` with `args` at the MCP server `url` as the bearer of `token`. Throws on any failure but the tool's own. */
export async function mcpCall(url: string, token: string, name: string, args: Record<string, unknown> = {}): Promise<ToolAnswer> {
  const result = await mcpRequest(url, token, "tools/call", { name, arguments: args });
  const text = result.content?.find((c) => c.type === "text")?.text ?? "";
  let value: unknown = text;
  try {
    value = JSON.parse(text);
  } catch {
    // plain text
  }
  return { isError: result.isError === true, value };
}
