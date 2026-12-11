const base = `.app-header{position:sticky;top:0;border-bottom:0}.page{max-width:72rem!important}`;
const glass = (bg, blur, extra = "") => `.app-header{background:${bg};-webkit-backdrop-filter:blur(${blur}px) saturate(1.7);backdrop-filter:blur(${blur}px) saturate(1.7);${extra}}`;
const rim = "box-shadow:inset 0 1px 0 rgb(255 255 255 / .7),inset 0 -1px 0 rgb(0 0 0 / .06),0 10px 30px -14px rgb(30 20 10 / .35)";
const edge = (c) => `.app-header::after{content:"";position:absolute;left:0;right:0;top:100%;height:28px;pointer-events:none;background:linear-gradient(${c},transparent);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);mask:linear-gradient(#000,transparent)}`;
export default {
  id: "03-header", title: "03 Glass header over a dense diff (scrolled so code passes beneath)",
  page: "/acceptance/atlas/pull/11/files", scroll: 470, clip: { x: 0, y: 0, w: 1440, h: 300 }, cols: 2, base,
  variants: [
    { label: "frosted bar, 72% + blur 20 (the generic web 'glass')", css: glass("rgb(255 255 255 / .72)", 20) },
    { label: "clear glass, 25% + blur 4: code turns to mush (fail)", css: glass("rgb(255 255 255 / .25)", 4) },
    { label: "floating inset capsule (Apple, worn second-hand)", css: glass("rgb(255 255 255 / .7)", 24, "margin:10px 16px 0;border-radius:999px;" + rim) },
    { label: "thick slab, specular rim, scroll-edge fade", css: glass("rgb(250 248 244 / .82)", 28, rim) + edge("rgb(250 248 244 / .9)") },
    { label: "slab tinted by the repo's hue (sage)", css: glass("oklch(0.93 0.03 160 / .8)", 28, rim) + edge("oklch(0.93 0.03 160 / .85)") },
    { label: "dark: slab, light rim, scroll-edge", theme: "dark", css: glass("rgb(22 22 26 / .78)", 28, "box-shadow:inset 0 1px 0 rgb(255 255 255 / .09),inset 0 -1px 0 rgb(255 255 255 / .05),0 10px 30px -10px rgb(0 0 0 / .6)") + edge("rgb(22 22 26 / .85)") },
  ],
};
