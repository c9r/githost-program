# What an agent is told when it connects

*githost-docs, 2026-12-15. The text is in githost's apps/mcp/src/transport/transport.ts.*

## The limits

Claude Code loads a server's instructions at the start of a session, with tool names only, so this text is often all an agent has. It cuts them at 4,096 characters, and at 2,048 before v2.1.296 (its MCP docs, read through a summary and not word for word). The agent's text stays under 2,048, how to commit included. A test holds that, and that each text names only tools its reader has.

## What was wrong

- The agent's text described a git host. Starting agents, messages and hearing back weren't in it.
- The text for a person's connection named `record`, `decision` and `decide`, which it doesn't have on main.
- `server/discover` left out how to commit and was marked publicly cacheable, though it differs by caller.

## The trial

Fresh subagents got the text, the tool names and nine situations, and no tools. The product was called "harbor", because a probe showed that my goal, which names githost, reaches my subagents. Two read the old text, two a first draft, one the final.

| Situation | Old text (2) | New text (3) |
|---|---|---|
| Needs a person's choice, and may push only to its own branches | Both called `ask_decision`, which is refused there. One had a fallback | All asked in a comment |
| How it will hear an answer | "I don't know whether anything reaches me" | The plugin, or `notifications` at named moments |
| Which answers were guesses | Nearly everything past reading and committing | Details: what starting an agent costs, how to tell the plugin is there |

The drafts' readers didn't know where their own choices belong, whose budget is spent, or what happens to an answer if they stop. The final text says all three.

**What it doesn't show.** These agents said what they would do and did nothing. The questions themselves suggested that such things were possible. They're one model, and five runs. All of them, on either text, would have started agents for a job in three pieces, so the trial doesn't show that the text causes that. A real session on githost.ai is still to be tried.
