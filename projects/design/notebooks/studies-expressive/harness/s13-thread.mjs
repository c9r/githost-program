// Study 13: the thread's own form (design-signal's crit 2): where people and agents talk beside code.
import { fwd } from "./fwd.mjs";
const plate = "#X .decision{border-radius:0;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px)} #X .choice{border-radius:3px} #X .btn-key,#X .decision .btn{border-radius:3px} #X .decision .btn{color:var(--on-key-container)}";
const title = "#X .title{font-family:var(--font-text);font-variation-settings:normal;font-weight:700;font-size:30px;letter-spacing:-0.02em;line-height:1.15}";
const L = { "key-container": "oklch(0.88 0.19 118)", "on-key-container": "oklch(0.2 0.05 118)", page: "#f8f9f8", "rows-bg": "#eff1ee", "thread-bg": "#f2f4f1", "file-head-bg": "#eff1ee", "hunk-bg": "#eff1ee", "ref-bg": "#eceeea", "btn-bg": "#e6e9e4", "line-soft": "#e2e5df" };
const crop = "#X .pr-head,#X .decision,#X .col-side{display:none} #X .cols{grid-template-columns:1fr;margin-top:0} #X .diff{margin-top:0}";
const b = { personStyle: "sun", vars: L };
const thread = (c) => fwd(c[0], c[1], { ...b, css: plate + title + crop + c[2] });
export default {
  variants: [
    ["13a", "control: gray rounded bubble (pin-up 1; 'a chat app's default')", ""],
    ["13b", "graph thread: no bubble; each turn hangs on a vertical rule from the line it's about, its mark on the rule (git's graph)", "#X .thread-cell{padding-left:58px} #X .thread{background:none;border-radius:0;padding:0 0 0 22px;border-left:2px solid var(--line)} #X .cmt{position:relative} #X .cmt .mark{position:absolute;left:-33px;top:10px;width:22px;height:22px;background:var(--diff-bg);border-radius:50%} #X .cmt + .cmt{border-top:0}"],
    ["13c", "turns by kind: agent turns square-cornered and cool-tinted, people's turns round and warm (shape says who)", "#X .thread{background:none;padding:0} #X .cmt{padding:10px 14px;margin:6px 0;border-radius:18px;background:oklch(0.96 0.02 40)} #X .cmt:nth-child(2){border-radius:3px;background:oklch(0.95 0.01 230)} #X .cmt + .cmt{border-top:0}"],
    ["13d", "13b + the person's sun hue tints their whole turn faintly; agents' turns stay ink-plain", "#X .thread-cell{padding-left:58px} #X .thread{background:none;border-radius:0;padding:0 0 0 22px;border-left:2px solid var(--line)} #X .cmt{position:relative;padding:10px 12px;margin:4px 0} #X .cmt:first-child{background:oklch(0.965 0.025 20);border-radius:0 14px 14px 0} #X .cmt .mark{position:absolute;left:-33px;top:10px;width:22px;height:22px} #X .cmt + .cmt{border-top:0}"],
    ["13e", "the thread as margin notes: set in the gutter column, outside the code, like a proof's marginalia", "#X .thread-cell{padding:6px 12px 8px 92px} #X .thread{background:none;padding:0;border-radius:0;border-top:1px dashed var(--line);border-bottom:1px dashed var(--line)} #X .cmt + .cmt{border-top:0}"],
  ].map(thread),
};
