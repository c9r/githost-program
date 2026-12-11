import { layers } from "./kit.mjs";
import { readFileSync } from "node:fs";
const dockT = readFileSync(new URL("./dockcss.txt", import.meta.url), "utf8");
const dock = (bg, shadow, extra = "") => dockT.replace("${bg}", bg).replace("${shadow}", shadow).replace("${extra}", extra);
const B = `:root{--font-sans:"S bricolage-grotesque",sans-serif}.pull-title{font-size:2.25rem;line-height:1.1;letter-spacing:-0.025em;font-variation-settings:"wght" 600,"opsz" 96}table.code{font-size:13px!important}`;
const band = (h, a = .22) => `.page{background:radial-gradient(70% 160px at 18% 0%,oklch(0.8 0.14 ${h} / ${a}),transparent 70%),var(--sheet)!important;box-shadow:inset 0 2px 0 oklch(0.7 0.15 ${h} / .55),0 0 0 1px var(--shade),0 12px 32px -16px var(--shade)!important}`;
const rim = "inset 0 1px 0 rgb(255 255 255 / .8),0 0 0 1px rgb(0 0 0 / .07),0 18px 40px -16px rgb(30 20 10 / .35),0 22px 60px -18px oklch(0.7 0.17 150 / .6)";
const agentsGlass = `.mark.square{background:linear-gradient(160deg,rgb(255 255 255 / .95),rgb(205 210 220 / .6))!important;color:oklch(0.3 0.03 250)!important;box-shadow:inset 0 0 0 1px rgb(60 70 90 / .35),inset 0 1px 0 #fff;border-radius:6px!important}`;
export default {
  id: "12-synthesis", title: "12 Synthesis: three whole compositions (Files changed, 1440x900)",
  page: "/acceptance/atlas/pull/11/files", scroll: 0, cols: 3,
  variants: [
    { label: "stone ground, glass slab, state edge light, lit dock", css: layers({ ground: "oklch(0.925 0.009 75)", sheet: "#fff", glass: "rgb(250 248 244 / .76)" }) + B + band(150) + dock("rgb(250 248 244 / .74)", rim) + agentsGlass },
    { label: "the lightbox: a white sheet on a dark desk", css: layers({ ground: "oklch(0.25 0.008 60)", sheet: "oklch(0.995 0.003 80)", glass: "oklch(0.25 0.008 60 / .8)", rim: "rgb(255 255 255 / .1)", shade: "rgb(0 0 0 / .4)" }) + B + band(150) + dock("rgb(40 38 36 / .72)", "inset 0 1px 0 rgb(255 255 255 / .12),0 0 0 1px rgb(255 255 255 / .06),0 20px 60px -16px oklch(0.6 0.16 150 / .6)", ".rf-choice{background:rgb(255 255 255 / .08)!important;color:#f3efe8}.review-form *{color:#f3efe8}section.review-form textarea{background:rgb(0 0 0 / .3)}") + ".app-header a,.app-header .brand,.repo-header a,.repo-header *{color:#f3efe8!important}" },
    { label: "dark: warm near-black, smoked glass", theme: "dark", css: layers({ ground: "oklch(0.15 0.008 60)", sheet: "oklch(0.205 0.008 60)", glass: "oklch(0.15 0.008 60 / .72)", rim: "rgb(255 255 255 / .07)", shade: "rgb(0 0 0 / .5)" }) + B + band(150, .14) + dock("rgb(34 32 30 / .72)", "inset 0 1px 0 rgb(255 255 255 / .1),0 0 0 1px rgb(255 255 255 / .06),0 20px 60px -16px oklch(0.6 0.16 150 / .55)", ".rf-choice{background:rgb(255 255 255 / .06)}section.review-form textarea{background:rgb(0 0 0 / .3)}") },
  ],
};
