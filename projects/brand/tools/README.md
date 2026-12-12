# Brand tools

`shot.mjs` renders an HTML file (or URL) to PNG through `$PROGRAM_BROWSER`, using a screencast frame (no display lock).

    cd $TMPDIR/tools && npm init -y && npm i playwright-core   # once, outside the repo
    node $TMPDIR/tools/shot.mjs board.html board.png 1600 1000 2   # width, height, device scale

Copy shot.mjs into $TMPDIR/tools first so it resolves playwright-core there. Open fonts: `npm i @fontsource/<face>` (or `@fontsource-variable/<face>`) in $TMPDIR, then reference the .woff2 files with @font-face in your board HTML. Convert to webp for committing: `magick in.png -quality 88 out.webp`.
