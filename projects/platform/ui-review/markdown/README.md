# Markdown fixture frames (plat-md, 2026-12-13)

githost main at 51e00c21 (fidelity and references), rendering `tests/markdown/fixture/README.md`.
Each frame: githost's repository page (`#readme`) on the left, and the same HTML in GitHub's README
box styled by github-markdown-css 5.9.0 on the right (GitHub's own API isn't called, so nothing
leaves the machine). At 1440 and 390, light and dark. Made with `tests/ui/markdown-frames.ts`.

Images named `http://127.0.0.1:8941/…` come from the local image host (`tests/images/service.ts`)
through the image proxy: the picture swaps with the theme, the SVG is the blue circle, `/gone`
answers the "Image unavailable" placeholder.

References (#1, @octo-agent, the commit id) stay text in a README, as on GitHub: they link only
in conversations (issues, comments, release notes).

## githost's own README (readme/)

githost main at b80dedd0, rendering githost's `README.md` with the images it names, the same way:
githost on the left, github-markdown-css 5.9.0 on the right (light at 1440, dark at 390). The logo's and the hero's `<picture>`
swap with the theme, the header is centered, and the screenshot grid keeps `width="420"`.
