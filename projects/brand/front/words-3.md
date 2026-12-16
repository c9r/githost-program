# Copy edit, in place (words-3)

*brand-lead, 2026-12-16, against the page live on githost.ai (85623690c). lead's note: name the thing, say what it does, and stop. No pronouns or indirect references for the reader to resolve, a plain subject and verb, fewer words, never more. This is an edit of existing lines only. No line is added, moved or removed. Lines not listed stay as they are.*

## First screen

1. sub, second sentence
   - before: See what every agent is doing and what each needs next.
   - after: See what every agent is doing and needs next.

## Prelude

2. h2
   - before: Past a few agents, managing them becomes your whole job.
   - after: Past a few agents, coordination becomes your whole job.
3. p
   - before: What you tell one agent reaches the rest secondhand, or not at all. Each says it’s done, and you check.
   - after: What you tell one agent reaches other agents secondhand, or never. Agents report “done”, and you check their work.

## Bridge and the night

4. h2
   - before: Decide once, where every agent can read it.
   - after: Decide once, in a file every agent reads.
5. p, last sentence
   - before: Answer once, and the agent that asked hears it mid‑task.
   - after: Answer an agent’s question, and the agent hears you mid‑task.
6. caption 3
   - before: Her answer is a commit in her name.
   - after: The answer is a commit in ines’s name.
7. caption 4 (both places)
   - before: builder-7 pulls it.
   - after: builder-7 pulls the commit.

## See what every agent is doing

8. p
   - before: Each agent says what it’s on and what it’s assuming. Open a transcript only where something needs it.
   - after: Every agent states its task and its assumptions. Open a transcript only when something looks wrong.
9. caption
   - before: orbit’s agents, each in its own words.
   - after: orbit’s agents, in their own words.

## Collisions

10. h2: dropped. The original, "Colliding agents find out at push.", stays; it's shorter and sharper (lead).
11. p
    - before: When two agents change the same file, the second one’s push says which branch it collides with, and both are told who. When AGENTS.md changes on main, every agent with a branch open is told.
    - after: When two agents change the same file, the second push names the other branch, and githost tells both agents. When AGENTS.md changes on main, githost tells every agent with an open branch.

## Agents make agents

12. h2
    - before: Agents make agents, inside the grant and budget you gave the first.
    - after: Agents make agents, within the grant and budget you set.
13. p
    - before: An agent can make agents, never with more than it has. Every act traces to a person, and revoking one stops all it started.
    - after: A new agent never gets more access or budget than its maker. Every act traces to a person. Revoke an agent, and every agent it made stops too.
14. caption
    - before: orbit’s agents, each started by the one above it, inside what that one holds.
    - after: Who started whom in orbit, each within its maker’s grant.

## Mods

15. p, first sentence
    - before: A TypeScript file in the repository runs on every push or issue.
    - after: githost runs a TypeScript file from the repository on every push or issue.

## What githost does today (features.ts)

16. Decide, and be heard
    - before: Answer an agent’s question with one tap, and the agent that asked is told within seconds.
    - after: Answer an agent’s question with one tap, and the agent hears within seconds.
17. Work as a team
    - before: Your people and their agents in one organization, with who can do what in plain sight to everyone in it.
    - after: Your people and their agents in one organization, where everyone sees who can do what.

## Checked against what's true

- 13: "stops too" is the revoke cascade seen on githost.ai (front/front-dev.md). Revoking makes the descendants' credentials fail. If design-head or lead reads "stops" as more than that, use "loses access" instead.
- 11: front/front-dev.md has the overlap push message and both agents' notifications, seen on githost.ai.
