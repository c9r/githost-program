// Study 10: prove the lime. Neon chartreuse on cream is a 2024-25 startup cliché; tune toward a pigment.
import { fwd } from "./fwd.mjs";
const plate = "#X .decision{border-radius:0;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px)} #X .choice{border-radius:3px} #X .btn-key,#X .decision .btn{border-radius:3px} #X .decision .btn{color:var(--on-key-container)}";
const K = (l, c, h, page, theme = "light") => ({ theme, personStyle: "sun", css: plate, vars: { "key-container": `oklch(${l} ${c} ${h})`, "on-key-container": `oklch(0.2 0.05 ${h})`, ...(page ? { page } : {}) } });
export default {
  variants: [
    fwd("10a", "neon chartreuse #c6f24e (L.90 C.20 h125) on cream: the pin-up 1 lime (the cliché risk)", K(0.9, 0.2, 125)),
    fwd("10b", "citron: yellower, a touch lower (L.91 C.17 h108)", K(0.91, 0.17, 108)),
    fwd("10c", "pea / chartreuse pigment: greener, quieter (L.86 C.15 h133)", K(0.86, 0.15, 133)),
    fwd("10d", "cadmium lemon pigment on cool white (L.92 C.16 h102, page neutral)", K(0.92, 0.16, 102, "#fafaf8")),
    fwd("10e", "signal-plate yellow-green: the color of a road sign (L.88 C.19 h118) on cool white", K(0.88, 0.19, 118, "#f8f9f8")),
    fwd("10f", "absinthe: deep, low (L.80 C.14 h128)", K(0.8, 0.14, 128)),
    fwd("10g", "10e dark", K(0.88, 0.19, 118, null, "dark")),
    fwd("10h", "10b dark", K(0.91, 0.17, 108, null, "dark")),
  ],
};
