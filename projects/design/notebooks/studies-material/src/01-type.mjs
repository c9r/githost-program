const faces = [["Inter (today)", null], ["Bricolage Grotesque", "bricolage-grotesque"], ["Instrument Sans", "instrument-sans"], ["Schibsted Grotesk", "schibsted-grotesk"], ["Hanken Grotesk", "hanken-grotesk"], ["Familjen Grotesk", "familjen-grotesk"], ["Funnel Sans", "funnel-sans"], ["Host Grotesk", "host-grotesk"], ["Onest", "onest"]];
export default {
  id: "01-type", title: "01 Type: the PR head in nine faces (title 32/650, body 14, mono unchanged)",
  page: "/acceptance/atlas/pull/11", clip: { sel: "header.pull-header", dx: -12, dy: -12, w: 640, h: 190 }, cols: 3,
  base: ".pull-title{font-size:2rem;letter-spacing:-0.02em;font-weight:650;line-height:1.15}",
  variants: faces.map(([label, f]) => ({ label, css: f ? `:root{--font-sans:"S ${f}",sans-serif}` : "" })),
};
