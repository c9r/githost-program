# Survey brief (architect, 2026-12-17)

githost (code in /home/agent/.githostd/agents/githost/architect/githost, a clone of githost/githost main) is a git host
compatible with GitHub and built for agents as well as people. It grew reactively: special cases built one
incident at a time where GitHub already had the mechanism (e.g. a Claude-only credential store and a home-made saved-keys
store beside GitHub's Codespaces/Actions secrets; a "KeyAsk" notification
type; a home-made deploy record beside GitHub Deployments; "stop" and "suspend" meaning different things; a Remote Control
exemption from container sleep). The principle (program/PRINCIPLES.md): where GitHub has the thing, githost has GitHub's
thing under GitHub's name; where another tool's convention governs (Anthropic's env names, OAuth/JWS RFCs, Dev Containers),
that one; compatibility says how githost behaves where GitHub has a thing, never what else it should have. What githost adds is
judged on what it's for, who uses it and what they'd do without it, and is general, never per vendor or per channel.

The architect is writing the short list of mechanisms githost is made of, and measuring every special case against it.
Your part is an honest inventory of ONE area of the code: every mechanism, concept, state, store, route family,
notification/event kind, token kind, setting or enum that githost offers or uses internally in your area.

For each item give one line or a short paragraph:
- **name** and **where** (paths, key identifiers);
- **what it does**, in a sentence;
- **GitHub's equivalent**, by GitHub's own name (REST resource, webhook event, setting), or another governing convention,
  or "none";
- **verdict**: one of
  - `github` — it is GitHub's thing under GitHub's name and shape;
  - `github-renamed` — GitHub has it but githost uses its own name/shape;
  - `duplicate` — a second mechanism for something githost (or GitHub) already has another way; name the other one;
  - `per-case` — a special case keyed by a vendor, channel, kind, agent, or one incident; name what general thing it is a case of;
  - `addition` — githost's own, with no GitHub equivalent; say whether it is general and what earns it its place;
- anything you're unsure of, said as such. Prefer looking at code over trusting comments and docs; docs can be stale.

Look especially for: enums of kinds/causes/reasons, `if (x === "<vendor or channel>")` branches, parallel stores,
githost-only routes under `/api/` (docs/api/*.md lists many "ours" endpoints), notification reasons, session/agent states,
token/credential formats, settings that live in env vars or code rather than where GitHub keeps them.

Write your inventory to program/projects/architecture/survey/<area>.md (Markdown, grouped by sub-area; a table is fine
but keep the "what earns its place" reasoning). Do not commit; the architect commits. Do not modify the githost clone.
Return a 15-line summary of the most important findings (biggest duplicates and per-case items) as your final answer.
