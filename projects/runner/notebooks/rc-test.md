# Remote Control server mode under githostd: the test (runner-hosted, 2026-12-16)

lead's decision: the lead runs under githostd on the owner's computer, in Remote Control server mode,
logged in as the owner already is. These steps settle three questions before githostd drives it:

- (a) does `claude remote-control --spawn session` load a plugin and an MCP config?
- (b) can "Enable Remote Control? (y/n)" (and the folder's trust) be answered without a terminal?
- (c) does `--session-id` bring back the same claude.ai/code URL after a restart?

**For agent-programs, who runs it on the owner's side.** Everything happens in a new scratch folder. Nothing reads, prints or copies a credential. No command
touches the owner's own sessions or their `~/.claude` settings beyond what Claude Code itself
records: the scratch folder's trust, and having said yes to Remote Control once. The sessions it
makes appear in the owner's claude.ai session list as **githost-rc-test**. Step 6 archives them.
Send back each step's output, as it came. A session URL is safe to send, though you may cut
the id to its first 8 characters if you prefer. If any output shows anything that looks like a
token, stop and don't send it.

```sh
# 0. Which Claude Code, and a scratch folder that is a repository (githostd's folders are).
claude --version
D="$(mktemp -d)/rc-test"; mkdir -p "$D" && cd "$D" && git init -q && echo "$D"

# 1. A plugin whose SessionStart hook leaves a mark, and an MCP server that leaves one when started.
mkdir -p plugin/.claude-plugin plugin/hooks
cat > plugin/.claude-plugin/plugin.json <<'J'
{"name": "rc-test", "version": "0.0.1", "description": "marks that it loaded"}
J
cat > plugin/hooks/hooks.json <<J
{"hooks": {"SessionStart": [{"hooks": [{"type": "command", "command": "date > $D/plugin-loaded"}]}]}}
J
cat > mcp.ts <<J
import { writeFileSync } from "node:fs";
writeFileSync("$D/mcp-started", new Date().toISOString());
process.stdin.resume();
J
cat > mcp.json <<J
{"mcpServers": {"rc-test": {"command": "node", "args": ["$D/mcp.ts"]}}}
J

# 2. (a) and (b): the flags githostd gives, with no terminal; stdin answers "y" to any question.
#    It runs 40 s, then gets SIGINT, as Ctrl+C.
( printf 'y\ny\ny\n' | claude remote-control --spawn session --name githost-rc-test \
    --plugin-dir "$D/plugin" --mcp-config "$D/mcp.json" > run1.log 2>&1 & p=$!; sleep 40; kill -INT $p; wait $p; echo "exit $?" >> run1.log )
cat run1.log; ls -la "$D"

# 3. If step 2 stopped at a question or at "Workspace not trusted": the same, under a pseudo-terminal
#    (githostd can give it one), still answered from stdin.
( printf 'y\ny\ny\n' | script -q run2.log claude remote-control --spawn session --name githost-rc-test \
    --plugin-dir "$D/plugin" --mcp-config "$D/mcp.json" > /dev/null 2>&1 & p=$!; sleep 40; kill -INT $p; wait $p )
cat run2.log; ls -la "$D"

# 4. Without the two flags, as project files instead: .mcp.json in the folder, approved in its
#    settings. Only if step 2 or 3 refused --plugin-dir or --mcp-config.
cp mcp.json .mcp.json; mkdir -p .claude
echo '{"enableAllProjectMcpServers": true}' > .claude/settings.local.json
( printf 'y\n' | claude remote-control --spawn session --name githost-rc-test > run3.log 2>&1 & p=$!; sleep 40; kill -INT $p; wait $p )
cat run3.log; ls -la "$D"

# 5. (c): the session id from the URL a run printed (claude.ai/code/<id>), brought back.
ID=<the id from step 2, 3 or 4's URL>
( claude remote-control --session-id "$ID" > run4.log 2>&1 & p=$!; sleep 30; kill -INT $p; wait $p )
cat run4.log

# 6. Tidy: archive the githost-rc-test sessions in the Claude app (or leave them, they're idle),
#    and remove the folder.
cd / && rm -rf "$(dirname "$D")"
```

What each answer decides:
- (a) If the plugin or the MCP config doesn't load, githostd can't run the lead in server mode with
  githost's plugin and tools. Then the lead's budget and deliveries need another way in.
  `plugin-loaded` may only appear once the session takes a turn. If so, a message sent from the
  app to githost-rc-test during step 2's 40 s settles it, but only the owner can do that.
- (b) If neither stdin nor a pseudo-terminal answers it, the owner says yes once, by hand, on that
  machine, which is a one-time setup step for the lead's computer.
- (c) If the URL changes, githost's `/<agent>/remote` link has to follow the current session.
  product-head's design already allows for that.
