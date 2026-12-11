import { layers } from "./kit.mjs";
export default {
  id: "02-ground", title: "02 Depth: ground, sheet, glass header, over a diff (Files changed, scrolled)",
  page: "/acceptance/atlas/pull/11/files", scroll: 360, clip: { x: 0, y: 0, w: 1440, h: 640 }, cols: 2,
  variants: [
    { label: "today: one flat plane, hairlines", css: "" },
    { label: "paper on warm stone, frosted header", css: layers({ ground: "oklch(0.93 0.008 75)", sheet: "#fff", glass: "oklch(0.93 0.008 75 / .72)" }) },
    { label: "sheet on a sage ground (the repo's hue)", css: layers({ ground: "oklch(0.9 0.035 160)", sheet: "#fff", glass: "oklch(0.9 0.035 160 / .7)" }) },
    { label: "white sheet on a dark desk, in light theme", css: layers({ ground: "oklch(0.27 0.012 250)", sheet: "#fff", glass: "oklch(0.27 0.012 250 / .78)", rim: "rgb(255 255 255 / .12)", shade: "rgb(0 0 0 / .35)" }) + ".app-header,.app-header a,.repo-header,.repo-header a,.repo-tabs a{color:#f3f1ec!important}" },
    { label: "color field ground (two repo hues), clear glass", css: layers({ ground: "radial-gradient(60% 80% at 10% 0%, oklch(0.86 0.08 60), transparent), radial-gradient(60% 80% at 90% 10%, oklch(0.84 0.07 170), transparent), oklch(0.93 0.01 90)", sheet: "#fff", glass: "rgb(255 255 255 / .35)" }) },
    { label: "dark: near-black ground, charcoal sheet", theme: "dark", css: layers({ ground: "oklch(0.14 0.006 260)", sheet: "oklch(0.2 0.006 260)", glass: "oklch(0.14 0.006 260 / .7)", rim: "rgb(255 255 255 / .08)", shade: "rgb(0 0 0 / .5)" }) },
  ],
};
