# The audit's probes

TypeScript, run with plain `node` (Node 26 strips types). They expect `playwright-core` installed twice under `$TMPDIR`: `$TMPDIR/pw` for Chromium over `$PROGRAM_BROWSER`, and `$TMPDIR/pw-webkit` at the version `$PROGRAM_WEBKIT_PLAYWRIGHT` names, for `$PROGRAM_WEBKIT`. Copy them into `$TMPDIR/audit/`, since they write their results there.

- `platform.ts`: feature detection and a popover and modal-dialog test page, in both engines. Needs no githost.
- `anchor.ts`: anchor positioning inside a horizontally scrolled board. Needs no githost.
- `ax.ts`: Chromium's own accessibility tree for a popover invoker, a summary and a modal dialog. Needs no githost.
- `up.ts <githost checkout>`: serves githost (scripts/serve.ts, in its own process group, logging to a file), seeds it (scripts/seed-demo.ts), signs in, and writes `base.json`. Run it as a background command. It serves until `$TMPDIR/audit/STOP` exists, then stops serve's whole group and waits for it. Every exit path does the same. Don't run it beside other serves.
- `components.ts [ids]`: the popup battery over the real pages (see AUDIT.md, "How this was tested"). Writes `components.json`.
- `extras.ts`: the drawer's background, docs search, Confirm, and stacked board panels. Writes `extras.json` and frames. Set `GITHOST_DIR` to the githost checkout, which it uses for `tests/ui/capture.ts`.
- `lib.ts`: what the last two share.

Two caveats are in AUDIT.md: WebKit doesn't focus a clicked button, and in WebKit plain Tab skips links (Option+Tab doesn't). Read the WebKit keyboard results with both in mind. The WebKit Option+Tab walk through an open panel sometimes stuck on the summary in this harness; the plain-Tab results and the direct checks were reliable.
