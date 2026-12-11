import { layers } from "./kit.mjs";
const stone = layers({ ground: "oklch(0.925 0.009 75)", sheet: "#fff", glass: "rgb(252 250 246 / .7)" });
const rail = `
.app-header{position:fixed!important;left:14px;top:14px;bottom:14px;width:208px;border-radius:24px;z-index:40}
.app-header-inner{flex-direction:column;align-items:stretch!important;padding:14px 10px!important;height:100%;gap:6px!important}
.sections{margin:12px 0 0!important}.sections ul{flex-direction:column!important;gap:2px!important}
.sections a{min-height:36px!important;padding:0 12px!important;border-radius:12px}.sections a[aria-current=page]{background:rgb(255 255 255 / .85);box-shadow:inset 0 1px 0 #fff,0 1px 3px rgb(0 0 0 / .12)}
.sections a::after{display:none!important}
.app-header-tools{margin:auto 0 0!important;flex-wrap:wrap}.search{width:100%!important;order:-1}
.section-title{display:none}
body{padding-left:236px}
.repo-header{position:static!important}`;
const tabsCapsule = `.repo-tabs ul,.underline-nav ul{background:rgb(0 0 0 / .045);border-radius:999px;padding:3px;display:inline-flex;gap:2px;box-shadow:inset 0 1px 2px rgb(0 0 0 / .08)}.repo-tabs a,.underline-nav a{border-radius:999px;min-height:30px!important}.repo-tabs a[aria-current=page],.underline-nav a[aria-current=page]{background:#fff;box-shadow:0 1px 3px rgb(0 0 0 / .15),inset 0 1px 0 #fff}.underline-nav a::after,.underline-nav a::before{display:none!important}.underline-nav{border:0!important}`;
export default {
  id: "07-layout", title: "07 Where the controls float: top slab vs a glass rail; tabs as capsules",
  page: "/acceptance/atlas/pull/11", clip: { x: 0, y: 0, w: 1440, h: 560 }, cols: 2,
  variants: [
    { label: "top slab (glass) + underline tabs", css: stone },
    { label: "top slab + tabs as a capsule track", css: stone + tabsCapsule },
    { label: "glass rail on the left, sheet to the right", css: stone + rail },
    { label: "rail + capsule tabs", css: stone + rail + tabsCapsule },
  ],
};
