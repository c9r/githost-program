// runner-kit's check that a program's kit reaches an agent on a githost (notebooks/kit.md): a repository
// with a role and `.githost/settings.json` + `.githost/mcp.json`, an agent started in that role, and the
// agent's own report of what it has. No value is printed.
//   node kit-check.ts setup <agent> | start <agent> | show <agent>   (IMAGE=web starts it on the web image, with WebKit)
// FOLDER (~/.config/githost/run, holding operator.env) and HOST (run.githost.ai).
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const folder = process.env.FOLDER ?? join(homedir(), ".config/githost/run");
const host = process.env.HOST ?? "run.githost.ai";
const token = /^OPERATOR_TOKEN=(.+)$/m.exec(readFileSync(join(folder, "operator.env"), "utf8"))![1]!;
const [what = "", name = "rk-kit1"] = process.argv.slice(2);
const REPO = "operator/rk-kit";
const call = async (method: string, path: string, body?: unknown): Promise<{ status: number; text: string; json: any }> => {
  const r = await fetch(`https://api.${host}/api/v3${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body === undefined ? null : JSON.stringify(body),
  });
  const text = await r.text();
  let json: any;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, text, json };
};
const say = (s: string): void => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);

const FILES: Record<string, string> = {
  "roles/checker.md": "# Checker\n\nYou check what your session was given. Report exactly what you observe; never guess.\n",
  "CLAUDE.md": "# rk-kit\n\nA scratch program for runner-kit's check of a program's kit.\n",
  // KIT_PATH tests `${VAR}` expansion in --mcp-config: the server's tools appear only if it expands.
  ".githost/settings.json": JSON.stringify({ env: { PROGRAM_BROWSER: "ws://127.0.0.1:7700/chromium", KIT_PATH: "mcp" } }, null, 2) + "\n",
  ".githost/mcp.json":
    JSON.stringify(
      {
        mcpServers: {
          "cloudflare-docs": { type: "http", url: "https://docs.mcp.cloudflare.com/mcp" },
          "cf-expanded": { type: "http", url: "https://docs.mcp.cloudflare.com/${KIT_PATH}" },
        },
      },
      null,
      2,
    ) + "\n",
};

const TASK = [
  "Check what this session was given, and report it in one message as a numbered list:",
  "1. The MCP servers and their tools you have (names only), and whether `cloudflare-docs` and `cf-expanded` each have tools.",
  "2. Call cloudflare-docs' search tool for 'Durable Objects alarms' and quote the first result's title.",
  "3. In Bash: `echo PROGRAM_BROWSER=$PROGRAM_BROWSER GITHOST_BROWSER=$GITHOST_BROWSER GITHOST_PLAYWRIGHT=$GITHOST_PLAYWRIGHT GITHOST_PLAYWRIGHT_VERSION=$GITHOST_PLAYWRIGHT_VERSION`.",
  "4. In Bash: `mkdir -p $TMPDIR/pw && npm install --silent --prefix $TMPDIR/pw playwright-core@$GITHOST_PLAYWRIGHT_VERSION`, then a .ts script that connects with chromium.connectOverCDP($PROGRAM_BROWSER), sets a page's content to <h1>kit</h1>, prints the browser version and the h1's text; and the same through chromium.connect($GITHOST_PLAYWRIGHT). Run them with node and quote the output.",
  ...(process.env.IMAGE === "web"
    ? [
        "4b. The same, with webkit.connect($GITHOST_PLAYWRIGHT, { headers: { 'x-playwright-browser': 'webkit' } }): print the browser version and the h1's text, and quote the output.",
      ]
    : []),
  "5. In Bash: `df -h / /home/agent` and quote it.",
  "Then stop: end your turn.",
].join("\n");

if (what === "setup") {
  say(`repository ${REPO}: ${(await call("POST", "/user/repos", { name: REPO.split("/")[1], private: true })).status}`);
  for (const [path, content] of Object.entries(FILES)) {
    const now = await call("GET", `/repos/${REPO}/contents/${path}`);
    const r = await call("PUT", `/repos/${REPO}/contents/${path}`, {
      message: `kit check: ${path}`,
      content: Buffer.from(content).toString("base64"),
      ...(now.status === 200 ? { sha: now.json.sha } : {}),
    });
    say(`${path}: ${r.status}${r.status > 299 ? ` ${r.text.slice(0, 200)}` : ""}`);
  }
  const a = await call("POST", "/user/agents", {
    name,
    grant: { permissions: { metadata: "read", contents: "write", issues: "write" }, repositories: [REPO], budget_usd: 2 },
  });
  say(`agent operator/${name}: ${a.status}${a.status > 299 ? ` ${a.text.slice(0, 300)}` : ""}`);
} else if (what === "start") {
  const r = await call("POST", `/users/operator%2F${name}/sessions`, {
    role: "checker",
    program: REPO,
    message: TASK,
    ...(process.env.IMAGE ? { image: process.env.IMAGE } : {}),
  });
  say(`${r.status} ${r.text.slice(0, 800)}`);
} else {
  const r = await call("GET", `/users/operator%2F${name}/sessions`);
  say(`${r.status} ${JSON.stringify(r.json?.sessions?.[0] ?? r.json).slice(0, 1200)}`);
}
