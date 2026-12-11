const monos = [["JetBrains Mono (today)", null], ["Martian Mono", "martian-mono"], ["Spline Sans Mono", "spline-sans-mono"], ["Google Sans Code", "google-sans-code"], ["Fragment Mono", "fragment-mono"]];
export default {
  id: "09-mono", title: "09 The diff at 13px in five monos (line-height 20, 1x)",
  page: "/acceptance/atlas/pull/11/files", scroll: "section.file:nth-of-type(2)", clip: { x: 150, y: 60, w: 760, h: 300 }, cols: 3,
  base: "table.code{font-size:13px!important;line-height:20px!important}table.code td{line-height:20px!important}.page{max-width:72rem!important}",
  variants: monos.map(([label, f]) => ({ label, css: f ? `:root{--font-mono:"S ${f}",monospace}` : "" })),
};
