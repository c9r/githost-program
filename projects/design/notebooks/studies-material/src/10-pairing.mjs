const B = `:root{--font-sans:"S bricolage-grotesque",sans-serif}`;
const title = (v) => `.pull-title{font-size:2.25rem;line-height:1.1;letter-spacing:-0.025em;font-variation-settings:${v}}`;
export default {
  id: "10-pairing", title: "10 Bricolage at headline size: width, weight, optical size; with two monos",
  page: "/acceptance/atlas/pull/11", clip: { sel: "header.pull-header", dx: -12, dy: -12, w: 720, h: 140 }, cols: 2,
  variants: [
    { label: "opsz auto, wght 650, wdth 100, JetBrains Mono", css: B + title('"wght" 650') },
    { label: "condensed wdth 80, wght 700", css: B + title('"wght" 700, "wdth" 80') },
    { label: "opsz 96 forced (ink traps, contrast), wght 600", css: B + title('"wght" 600, "opsz" 96') },
    { label: "opsz 12 forced at 36px (text cut, too plain)", css: B + title('"wght" 650, "opsz" 12') },
    { label: "wght 800 (heavy: too loud for a tool)", css: B + title('"wght" 800') },
    { label: "opsz auto 650 + Spline Sans Mono for refs/agents", css: B + title('"wght" 650') + `:root{--font-mono:"S spline-sans-mono",monospace}` },
  ],
};
