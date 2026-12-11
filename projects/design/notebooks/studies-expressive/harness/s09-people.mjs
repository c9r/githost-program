// Study 09: people's marks, with an idea of their own (agents are gears; what is a person?).
import { fwd } from "./fwd.mjs";
const big = "#X{width:760px;padding:14px 20px} #X .pr-head,#X .col-main,#X .group-head,#X .rows,#X .chips{display:none} #X .cols{display:block;margin:0} #X .people{gap:18px;margin:0} #X .who .mark{width:36px;height:36px} #X .who{font-size:18px;gap:10px} #X .agent-name{font-size:17px}";
const S = [["pastel", "round 1 default: pastel circle, one letter (the CD's 'default SaaS avatar')"], ["deep", "deep hue, two condensed uppercase initials in white (signage)"], ["ring", "a ring in the person's hue, initials in it: open, like the open-state ring"], ["split", "two hues from the name, split on the diagonal: a person is two-sided, an agent one gear"], ["sun", "a sun: a deep core in a pale halo: warm, alive, no letters"], ["initials", "ink disc, initials in the person's hue (the inverse of the agent's gear)"], ["moon", "a crescent: two tones of one hue, initial in the shadow"]];
export default {
  variants: S.flatMap(([s, n]) => [fwd(`09-${s}`, n, { personStyle: s === "pastel" ? undefined : s, css: big }), fwd(`09-${s}-d`, `${s} (dark)`, { theme: "dark", personStyle: s === "pastel" ? undefined : s, css: big })]),
};
