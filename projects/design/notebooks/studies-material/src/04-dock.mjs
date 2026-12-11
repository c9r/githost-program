const dock = (bg, shadow, extra = "") => `
.page{max-width:72rem!important}
section.review-form{position:sticky;bottom:14px;z-index:5;margin:0 -8px;padding:14px 18px 16px;border:0;border-radius:26px;background:${bg};-webkit-backdrop-filter:blur(26px) saturate(1.8);backdrop-filter:blur(26px) saturate(1.8);box-shadow:${shadow}}
section.review-form .hint{display:none}
section.review-form .rf-title{font-size:14px;margin:0 0 8px}
.rf-choices{display:flex!important;gap:8px;border:0;padding:0;margin:0}
.rf-choice{flex:1;border:0!important;border-radius:999px!important;padding:10px 16px!important;background:rgb(255 255 255 / .55);box-shadow:inset 0 1px 0 rgb(255 255 255 / .9),0 0 0 1px rgb(0 0 0 / .06),0 2px 6px -2px rgb(0 0 0 / .15)}
section.review-form textarea{min-height:38px!important;height:38px;border-radius:19px!important;background:rgb(255 255 255 / .6)}
${extra}`;
const lightRim = "inset 0 1px 0 rgb(255 255 255 / .8),0 0 0 1px rgb(0 0 0 / .07),0 18px 40px -16px rgb(30 20 10 / .35)";
export default {
  id: "04-dock", title: "04 The decision as a floating dock over the diff, and light by state",
  page: "/acceptance/atlas/pull/11/files", scroll: 300, clip: { x: 140, y: 520, w: 1160, h: 380 }, cols: 2,
  variants: [
    { label: "today: three tiles at the end of the page", css: ".page{max-width:72rem!important}", scroll: 3000 , clip: { x: 140, y: 400, w: 1160, h: 500 } },
    { label: "glass dock, neutral, sticky over the code", css: dock("rgb(250 248 244 / .72)", lightRim) },
    { label: "dock lit green from below: ready to approve", css: dock("rgb(250 248 244 / .74)", lightRim + ",0 22px 60px -18px oklch(0.7 0.17 150 / .75)") },
    { label: "the chosen choice lights up (Approve, checked)", css: dock("rgb(250 248 244 / .74)", lightRim, ".rf-choice:has(input:checked){background:oklch(0.55 0.14 150);color:#fff;box-shadow:inset 0 1px 0 rgb(255 255 255 / .35),0 6px 18px -6px oklch(0.55 0.14 150 / .8)}.rf-choice:has(input:checked) *{color:#fff!important}"), js: "document.querySelector('.rf-choice input')?.click()" },
    { label: "ember: what you can act on glows warm", css: dock("rgb(250 248 244 / .74)", lightRim + ",0 0 0 1px oklch(0.75 0.15 55 / .6),0 20px 50px -20px oklch(0.72 0.17 50 / .8)") },
    { label: "dark: dock as smoked glass, green light", theme: "dark", css: dock("rgb(28 28 32 / .7)", "inset 0 1px 0 rgb(255 255 255 / .1),0 0 0 1px rgb(255 255 255 / .06),0 20px 60px -16px oklch(0.6 0.16 150 / .55)", ".rf-choice{background:rgb(255 255 255 / .06);box-shadow:inset 0 1px 0 rgb(255 255 255 / .08)}section.review-form textarea{background:rgb(0 0 0 / .3)}") },
  ],
};
