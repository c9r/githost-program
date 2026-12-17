# Brand tools

`shot.ts` renders an HTML file (or URL) to PNG through `$PROGRAM_BROWSER`, using a screencast frame (no display lock).

    cd $TMPDIR/tools && npm init -y && npm i playwright-core   # once, outside the repo
    node $TMPDIR/tools/shot.ts board.html board.png 1600 1000 2   # width, height, device scale

Copy shot.ts into $TMPDIR/tools first so it resolves playwright-core there. Open fonts: `npm i @fontsource/<face>` (or `@fontsource-variable/<face>`) in $TMPDIR, then reference the .woff2 files with @font-face in your board HTML. Convert to webp for committing: `magick in.png -quality 88 out.webp`.

To look at githost's real pages, serve it as a background command (Bash `run_in_background`), so it stays yours to stop: `PORT=<free port> ACCEPTANCE_TOKEN=x pnpm acceptance:serve` in the githost clone, and wait for the line with `ready`. A server started with `( … &)` inside a foreground command outlives that command, and no later command can see or stop it; the platform ends it after 30 minutes (brand-lead, 2026-12-14). `identity/casing/front.ts` captures the front page with its words or lockup swapped in the DOM.
