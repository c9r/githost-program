# Regenerating the host boards

    cd $TMPDIR/tools && npm i playwright-core opentype.js @fontsource/red-hat-display @fontsource/red-hat-text \
      @fontsource/red-hat-mono @fontsource/jetbrains-mono @fontsource-variable/fraunces @fontsource/young-serif \
      @fontsource/gloock @fontsource-variable/newsreader @fontsource/instrument-serif \
      @fontsource-variable/bricolage-grotesque @fontsource-variable/figtree @fontsource-variable/literata
    # fonts.css points at $TMPDIR/tools/node_modules by absolute path: rewrite it for your machine.
    node src/draw.mjs          # svg/
    node src/build-sheet.mjs   # 02-exploration.html
    node src/build-boards.mjs  # 01, 03, 04, 05 .html
    node $TMPDIR/tools/shot.mjs 05-in-use.html out.png 1600 2560 1

05 composites githost's docs/screenshots/overview.light.1440.webp from the githost clone beside the program repository.
