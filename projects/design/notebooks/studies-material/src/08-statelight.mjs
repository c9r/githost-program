import { layers } from "./kit.mjs";
const stone = layers({ ground: "oklch(0.925 0.009 75)", sheet: "#fff", glass: "rgb(252 250 246 / .7)" });
const dark = layers({ ground: "oklch(0.15 0.008 60)", sheet: "oklch(0.205 0.008 60)", glass: "oklch(0.15 0.008 60 / .72)", rim: "rgb(255 255 255 / .07)", shade: "rgb(0 0 0 / .5)" });
const band = (h, a = .22) => `.page{background:radial-gradient(70% 160px at 18% 0%,oklch(0.8 0.14 ${h} / ${a}),transparent 70%),var(--sheet)!important;box-shadow:inset 0 2px 0 oklch(0.7 0.15 ${h} / .55),0 0 0 1px var(--shade),0 12px 32px -16px var(--shade)!important}`;
const pill = (h) => `.pull-state{display:inline-flex!important;align-items:center;gap:8px;padding:4px 14px 4px 6px;border-radius:999px;background:linear-gradient(180deg,oklch(0.97 0.04 ${h}),oklch(0.92 0.07 ${h}));box-shadow:inset 0 1px 0 #fff,0 0 0 1px oklch(0.75 0.1 ${h} / .5),0 6px 18px -6px oklch(0.7 0.15 ${h} / .6)}`;
const recolor = (word, h) => `.pull-state .ps-icon{color:oklch(0.5 0.14 ${h})!important;background:oklch(0.93 0.05 ${h})!important}`;
export default {
  id: "08-statelight", title: "08 State as light: the PR head lit by its state",
  page: "/acceptance/atlas/pull/11", clip: { sel: "header.pull-header", dx: -40, dy: -40, w: 760, h: 210 }, cols: 3,
  variants: [
    { label: "today: tinted icon chip", css: stone },
    { label: "the sheet's top edge lit green (open)", css: stone + band(150) },
    { label: "state as a lit glass capsule", css: stone + pill(150) },
    { label: "same edge light, amber (blocked)", css: stone + band(75, .3) + recolor("", 75) },
    { label: "same edge light, plum (merged)", css: stone + band(320) + recolor("", 320) },
    { label: "dark: edge light, open", theme: "dark", css: dark + band(150, .16) },
  ],
};
