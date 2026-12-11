// Study 08: the decision's form (not a card), with the three choices equal at rest and the chosen state.
import { fwd } from "./fwd.mjs";
const tab = "#X .decision{border-radius:0 24px 24px 24px;position:relative;margin-top:40px} #X .dec-title{position:absolute;top:-36px;left:0;background:var(--key-container);padding:9px 18px 6px;border-radius:14px 14px 0 0}";
const chamfer = (k) => `#X .decision{border-radius:0;clip-path:polygon(0 0,calc(100% - ${k}px) 0,100% ${k}px,100% 100%,${k}px 100%,0 calc(100% - ${k}px))} #X .choice{border-radius:4px} #X .btn-key,#X .decision .btn{border-radius:4px}`;
const plate = "#X .decision{border-radius:0;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px)} #X .choice{border-radius:3px} #X .btn-key,#X .decision .btn{border-radius:3px}";
const band = "#X .decision{border-radius:0;margin-left:-28px;padding-left:28px}";
export default {
  variants: [
    fwd("08a", "rest: no choice made, the three equal; parallel hints; button 'Choose one' (the rounded card to beat)", { chosen: -1 }),
    fwd("08b", "chosen: Approve; the tile takes paper + an ink ring, the button names the act", { chosen: 0 }),
    fwd("08c", "form: a band, straight edges, bleeding to the page edge", { chosen: 0, css: band }),
    fwd("08d", "form: grows from a tab ('YOUR CALL ON a41c9e2' is the tab)", { chosen: 0, css: tab }),
    fwd("08e", "form: one chamfered corner (signage: the Bank Gothic plate)", { chosen: 0, css: chamfer(28) }),
    fwd("08f", "form: an engraved plate, four chamfers, 3px controls", { chosen: 1, css: plate }),
    fwd("08g", "08d at rest, dark", { theme: "dark", chosen: -1, css: tab }),
    fwd("08h", "08f chosen, dark", { theme: "dark", chosen: 2, css: plate }),
  ],
};
