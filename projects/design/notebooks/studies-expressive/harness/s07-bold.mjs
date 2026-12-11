// Study 07: bolder moves, to get away from "M3 with the serial numbers filed off".
const d = { agentShape: "cookie6", glyphs: "git" };
const lime = { "key-container": "#c6f24e", "on-key-container": "#1b2600", "choice-bg": "rgb(255 255 255 / .55)", "choice-on-bg": "#1b1d17", "choice-on-fg": "#e9f9c0", key: "#1b1d17", "on-key": "#c6f24e" };
const quiet = "#X .rows .btn-key{background:var(--ink);color:var(--page)} #X .chip-ready{background:var(--ink);color:var(--page)} #X .decision .who, #X .decision .agent-name{color:inherit} #X .count{background:none;font-size:26px;padding:0;line-height:1} #X .group-head{align-items:center}";
export default {
  css: ".chip svg{width:13px;height:13px}",
  variants: [
    { ...d, id: "07a", note: "the decision as a ticket: notched corners (a stub you tear off)", vars: lime, css: quiet + " #X .decision{border-radius:6px;-webkit-mask:radial-gradient(circle 12px at 0 60%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 12px at 100% 60%,#0000 98%,#000) right/51% 100% no-repeat}" },
    { ...d, id: "07b", note: "uppercase condensed heads (Science Gothic wdth 60) for group and state; title stays sentence", vars: lime, css: quiet + " #X .group-head h2,#X .hl-fact,#X .dec-title{text-transform:uppercase;font-variation-settings:'wdth' 58;letter-spacing:.03em}" },
    { ...d, id: "07c", note: "the decision speaks from the diff: container corner points at the line (28 28 28 4) and sits flush left", vars: lime, css: quiet + " #X .decision{border-radius:28px 28px 28px 4px}" },
    { ...d, id: "07d", note: "lime only as light: a 6px lime rule on the decision's leading edge, container stays tonal", css: quiet + " #X .decision{border-left:8px solid #c6f24e;border-radius:6px 28px 28px 6px} #X .btn-key{background:#c6f24e;color:#1b2600}" },
    { ...d, id: "07e", note: "huge numerals: the counts and the PR number set as display (48px), everything else 14px", vars: lime, css: quiet + " #X .count{font-size:44px} #X .title .num{font-size:30px;color:var(--ink);opacity:.35}" },
    { ...d, id: "07f", note: "ink page header band with lime wordmark state; body light (contrast block)", vars: lime, css: quiet + " #X .pr-head{background:#1b1d17;color:#eef1e6;margin:-20px -28px 0;padding:24px 28px;border-radius:0 0 28px 28px} #X .pr-head .who{color:#eef1e6} #X .pr-head .meta,#X .pr-head .hl-rest{color:#b8bcae} #X .pr-head .ref{background:#2a2d25} #X .hl-fact{color:#c6f24e}" },
  ],
};
