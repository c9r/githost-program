# code: status

Started 2026-12-09: plan written, two workers (code-browse, code-releases) being spawned; nothing landed yet from this stream. githost main at 7c17170.

- Agreed with collab-lead: compare is ours, GitHub-shaped, engine `/engine/code/compare`; PR files reuse its `files[]` shape exactly. Forks must tell collab how objects reach the base repo.
- Waiting on platform-lead: where v3 routes mount, `can()` signature.
