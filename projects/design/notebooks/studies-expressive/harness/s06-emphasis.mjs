// Study 06: where emphasis lives, and a git-derived state glyph family (the commit dot: ring → half → dot → two joined).
const base = { agentShape: "cookie6", glyphs: "git" };
const quiet = "#X .rows .btn-key{background:var(--ink);color:var(--page)} #X .chip-ready{background:var(--ink);color:var(--page)}";
export default {
  css: ".chip svg{width:13px;height:13px}",
  variants: [
    { ...base, id: "06a", note: "commit-dot state glyphs: ring open, half changes, dot ready, joined dots merged" },
    { ...base, id: "06b", note: "scale as emphasis: the state headline at 44px, the title quieter", css: "#X .hl-fact{font-size:44px;line-height:1} #X .title{font-size:24px} #X .headline{flex-direction:column;gap:4px;margin-top:14px}" },
    { ...base, id: "06c", note: "lime only on the decision; every other act ink (quiet until it's your call)", css: quiet },
    { ...base, id: "06d", note: "06c + lime decision container (the act is the one lime mass)", css: quiet, vars: { "key-container": "#c6f24e", "on-key-container": "#1b2600", "choice-bg": "rgb(255 255 255 / .55)", "choice-on-bg": "#1b1d17", "choice-on-fg": "#e9f9c0", key: "#1b1d17", "on-key": "#c6f24e" } },
    { ...base, id: "06e", note: "display numerals: counts as 28px Science Gothic, no pill", css: "#X .count{background:none;font-size:28px;padding:0;line-height:1} #X .group-head{align-items:center}" },
    { ...base, id: "06f", note: "the state as a shape: a 32px lime capsule headline with its glyph", css: "#X .hl-fact{background:var(--key);color:var(--on-key);padding:4px 16px;border-radius:999px;font-size:20px}" },
    { ...base, id: "06g", note: "06d on a pure neutral page (no tint): does the tint matter?", css: quiet, vars: { page: "#fcfcfc", "rows-bg": "#f2f2f2", "thread-bg": "#f5f5f5", "file-head-bg": "#f2f2f2", "hunk-bg": "#f2f2f2", "ref-bg": "#efefef", "btn-bg": "#ebebeb", "key-container": "#c6f24e", "on-key-container": "#1b2600", "choice-bg": "rgb(255 255 255 / .55)", "choice-on-bg": "#1b1d17", "choice-on-fg": "#e9f9c0", key: "#1b1d17", "on-key": "#c6f24e" } },
    { ...base, id: "06h", note: "06d dark", theme: "dark", css: "#X .rows .btn-key{background:var(--ink);color:var(--page)} #X .chip-ready{background:var(--ink);color:var(--page)}", vars: { "key-container": "#c6f24e", "on-key-container": "#1b2600", "choice-bg": "rgb(0 0 0 / .1)", "choice-on-bg": "#1b1d17", "choice-on-fg": "#c6f24e", key: "#1b1d17", "on-key": "#c6f24e", "btn-bg": "rgb(0 0 0 / .12)", "agent-fill": "#eef1e6", "agent-fg": "#121410" } },
  ],
};
