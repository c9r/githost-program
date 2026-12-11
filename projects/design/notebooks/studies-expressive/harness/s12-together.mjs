// Study 12: everything forward from the crit, together: hi-vis plate decision, suns and gears, glyph states,
// signage heads + numerals, Mozilla Text titles, ink only for the act.
import { fwd } from "./fwd.mjs";
const plate = "#X .decision{border-radius:0;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px)} #X .choice{border-radius:3px} #X .btn-key,#X .decision .btn{border-radius:3px} #X .decision .btn{color:var(--on-key-container)}";
const title = "#X .title{font-family:var(--font-text);font-variation-settings:normal;font-weight:700;font-size:30px;letter-spacing:-0.02em;line-height:1.15}";
const L = { "key-container": "oklch(0.88 0.19 118)", "on-key-container": "oklch(0.2 0.05 118)", page: "#f8f9f8", "rows-bg": "#eff1ee", "thread-bg": "#f2f4f1", "file-head-bg": "#eff1ee", "hunk-bg": "#eff1ee", "ref-bg": "#eceeea", "btn-bg": "#e6e9e4", "line-soft": "#e2e5df" };
const D = { "key-container": "oklch(0.88 0.19 118)", "on-key-container": "oklch(0.2 0.05 118)", page: "#101211" };
export default {
  variants: [
    fwd("12a", "together, light, chosen Approve", { personStyle: "sun", chosen: 0, vars: L, css: plate + title }),
    fwd("12b", "together, light, at rest", { personStyle: "sun", chosen: -1, vars: L, css: plate + title }),
    fwd("12c", "together, dark, chosen Let builder-7 decide", { theme: "dark", personStyle: "sun", chosen: 2, vars: D, css: plate + title }),
    fwd("12d", "together, dark, at rest", { theme: "dark", personStyle: "sun", chosen: -1, vars: D, css: plate + title }),
  ],
};
