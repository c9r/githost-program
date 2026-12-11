// Study 11: long titles, 1440 and 390. Science Gothic at length vs the text face's display weight.
import { fwd } from "./fwd.mjs";
const T = "Make the merge queue respect required checks on protected branches when the base moves during a batch";
const narrow = "#X{width:390px;padding:16px} #X .cols{display:block} #X .col-side{display:none} #X .choices{grid-template-columns:1fr} #X .diff{display:none} #X .meta{font-size:13px}";
const wide = "#X .col-main .diff{display:none} #X .col-side .rows,#X .col-side .chips,#X .col-side .people{display:none}";
const mt = (w, s, t = "-0.015em") => `#X .title{font-family:var(--font-text);font-variation-settings:normal;font-weight:${w};font-size:${s}px;letter-spacing:${t};line-height:1.15}`;
const sg = (wd, w, s) => `#X .title{font-variation-settings:'wdth' ${wd};font-weight:${w};font-size:${s}px;line-height:1.08}`;
const base = { title: T, personStyle: "sun", vars: { "key-container": "oklch(0.88 0.19 118)", "on-key-container": "oklch(0.2 0.05 118)", page: "#f8f9f8" } };
export default {
  variants: [
    fwd("11a", "Science Gothic wdth 72 / 750, 30px: two lines at 1440", { ...base, css: wide + sg(72, 750, 30) }),
    fwd("11b", "Science Gothic wdth 58 / 700, 32px: condensed", { ...base, css: wide + sg(58, 700, 32) }),
    fwd("11c", "Mozilla Text 650, 28px, -0.015em: the text face's display weight", { ...base, css: wide + mt(650, 28) }),
    fwd("11d", "Mozilla Text 750, 30px, -0.02em", { ...base, css: wide + mt(750, 30, "-0.02em") }),
    fwd("11e", "390: Science Gothic wdth 72 / 750, 24px", { ...base, css: narrow + sg(72, 750, 24) }),
    fwd("11f", "390: Science Gothic wdth 58 / 700, 24px", { ...base, css: narrow + sg(58, 700, 24) }),
    fwd("11g", "390: Mozilla Text 650, 22px", { ...base, css: narrow + mt(650, 22) }),
    fwd("11h", "390: Mozilla Text 750, 23px", { ...base, css: narrow + mt(750, 23, "-0.02em") }),
  ],
};
