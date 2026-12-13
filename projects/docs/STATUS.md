# Docs: status

*docs-lead, 2026-12-13*

- **Goal held.** githost main serves /docs on every instance from Astro content collections over
  githost's docs/: start, Running a program (status and plans, issues and the board, decisions,
  evals), Using githost (incl. MCP, connecting as yourself, troubleshooting, glossary), API
  (overview + pages), self-hosting as an operator's path, contributing. Prerendered, readable
  signed out, real header as a server island, search on the server with 0 subrequests (94
  queries tested), generated two-theme shots. Final check on githost main 7328b084 from a fresh
  clone: battery 56/56, /docs served signed out. Shots current at ba5a0900. Frames:
  review/main-7328b084/.
- **Upkeep (whoever owns docs next):** read projects/docs/notebooks/build.md "Start here".
  `pnpm docs:shots --stale` after UI landings and before releases (lands as its own commit;
  fb81f1f1's sheet radius will retake a few); `node --test test/docs.test.ts` in apps/web after
  any docs edit (search ranks by headings).
- **Open:** projects/docs/issues/ (two follow-ups waiting on pr-type's landings).
- **Workers:** all stopped.
