import { layers } from "./kit.mjs";
const ember = `.btn-primary,.actions .btn{background:linear-gradient(180deg,oklch(0.66 0.16 48),oklch(0.58 0.17 42))!important;color:#fff!important;border:0!important;border-radius:999px!important;box-shadow:inset 0 1px 0 rgb(255 255 255 / .35),0 4px 12px -4px oklch(0.6 0.17 45 / .7)}`;
const ink = `.btn-primary,.actions .btn{background:#1d1c1a!important;color:#fff!important;border:0!important;border-radius:999px!important;box-shadow:inset 0 1px 0 rgb(255 255 255 / .2)}`;
export default {
  id: "06-overview-ground", title: "06 Overview: ground and sheet color, and the color of acting",
  page: "/", clip: { x: 0, y: 0, w: 1440, h: 620 }, cols: 2,
  variants: [
    { label: "today", css: "" },
    { label: "white sheet on warm stone, ink capsules", css: layers({ ground: "oklch(0.925 0.009 75)", sheet: "#fff", glass: "oklch(0.925 0.009 75 / .72)" }) + ink },
    { label: "sage ground, ember capsules (acting is warm light)", css: layers({ ground: "oklch(0.9 0.03 165)", sheet: "#fff", glass: "oklch(0.9 0.03 165 / .72)" }) + ember },
    { label: "white sheet on a dark desk, ember", css: layers({ ground: "oklch(0.26 0.01 60)", sheet: "oklch(0.995 0.003 80)", glass: "oklch(0.26 0.01 60 / .8)", rim: "rgb(255 255 255 / .1)", shade: "rgb(0 0 0 / .4)" }) + ember + ".app-header a,.app-header .brand,.signature *{color:#f3efe8!important}" },
    { label: "dark: warm near-black, ember", theme: "dark", css: layers({ ground: "oklch(0.15 0.008 60)", sheet: "oklch(0.205 0.008 60)", glass: "oklch(0.15 0.008 60 / .72)", rim: "rgb(255 255 255 / .07)", shade: "rgb(0 0 0 / .5)" }) + ember },
    { label: "dark: blue-black (the 'dev tool' default; check)", theme: "dark", css: layers({ ground: "oklch(0.15 0.02 260)", sheet: "oklch(0.2 0.02 260)", glass: "oklch(0.15 0.02 260 / .72)", rim: "rgb(255 255 255 / .07)", shade: "rgb(0 0 0 / .5)" }) + ink.replace("#1d1c1a", "#e9e7e3").replace("color:#fff", "color:#111") },
  ],
};
