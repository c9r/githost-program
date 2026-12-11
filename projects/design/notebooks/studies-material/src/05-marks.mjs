const sq = ".mark.square", rd = ".mark.round";
export default {
  id: "05-marks", title: "05 Agents and people: what each is made of (2x)", dpr: 2,
  page: "/acceptance/atlas/pull/11", clip: { sel: "header.pull-header", dx: -10, dy: 200, w: 560, h: 210 }, cols: 3,
  variants: [
    { label: "today: ink square, colored disc", css: "" },
    { label: "agents are glass, people are solid", css: `${sq}{background:linear-gradient(160deg,rgb(255 255 255 / .9),rgb(210 214 222 / .55))!important;color:oklch(0.35 0.03 250)!important;box-shadow:inset 0 0 0 1px rgb(60 70 90 / .28),inset 0 1px 0 #fff,0 1px 2px rgb(0 0 0 / .12);border-radius:6px!important}${rd}{background:radial-gradient(120% 120% at 30% 20%,oklch(0.68 0.12 var(--hue,150)),oklch(0.48 0.12 var(--hue,150)))!important;box-shadow:0 1px 2px rgb(0 0 0 / .25),inset 0 1px 0 rgb(255 255 255 / .35)}` },
    { label: "agents in one cool mineral hue, people warm", css: `${sq}{background:oklch(0.45 0.07 230)!important;color:#fff!important;border-radius:5px!important}${rd}{background:oklch(0.55 0.13 40)!important}` },
    { label: "agents as lit tiles (presence dot)", css: `${sq}{position:relative;background:#22252b!important;color:#fff!important;border-radius:6px!important;overflow:visible}${sq}::after{content:"";position:absolute;right:-2px;bottom:-2px;width:7px;height:7px;border-radius:50%;background:oklch(0.78 0.17 150);box-shadow:0 0 0 2px #fff,0 0 6px oklch(0.78 0.17 150)}` },
    { label: "agents: hexagonal facet; people: disc", css: `${sq}{clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%);border-radius:0!important;background:linear-gradient(180deg,#4a5260,#23272e)!important;color:#fff!important}` },
    { label: "dark: glass agents, solid people", theme: "dark", css: `${sq}{background:linear-gradient(160deg,rgb(255 255 255 / .22),rgb(255 255 255 / .06))!important;color:#e8ecf2!important;box-shadow:inset 0 0 0 1px rgb(255 255 255 / .22),inset 0 1px 0 rgb(255 255 255 / .35);border-radius:6px!important}${rd}{background:radial-gradient(120% 120% at 30% 20%,oklch(0.7 0.12 var(--hue,150)),oklch(0.5 0.12 var(--hue,150)))!important}` },
  ],
};
