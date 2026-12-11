// Study 04: containment and emphasis. Where the page's one act lives, and how the rest is grouped.
export default {
  variants: [
    { id: "04a", note: "tonal containers, no lines (M3 surface-container)", agentShape: "cookie6", vars: {} },
    { id: "04b", note: "control: white cards with border + shadow on a tinted page (the slop card)", agentShape: "cookie6", vars: { "key-container": "#fff", "rows-bg": "#fff", "key-shadow": "0 0 0 1px #e3e6dc, 0 8px 24px rgb(0 0 0 / .06)", "diff-edge": "0 0 0 1px #e3e6dc, 0 8px 24px rgb(0 0 0 / .06)", page: "#f3f5ee", "r-container": "16px", "r-rows": "16px", "r-diff": "16px" } },
    { id: "04c", note: "the decision in ink: the one dark mass on a light page", agentShape: "cookie6", vars: { "key-container": "#1b1d17", "on-key-container": "#f2f5ea", "choice-bg": "#2a2d25", "choice-on-bg": "#c6f24e", "choice-on-fg": "#1b2600", "btn-bg": "#2f332a", "muted": "#5d6154" }, css: "" },
    { id: "04d", note: "the decision in full lime; choices as ink-outlined tiles", agentShape: "cookie6", vars: { "key-container": "#c6f24e", "on-key-container": "#1b2600", "choice-bg": "rgb(255 255 255 / .55)", "choice-on-bg": "#1b1d17", "choice-on-fg": "#e9f9c0", key: "#1b1d17", "on-key": "#c6f24e" } },
    { id: "04e", note: "flat page, diff and rows square (r4), only the decision is a shape", agentShape: "cookie6", vars: { "r-diff": "4px", "r-rows": "4px", "r-thread": "10px", "rows-bg": "transparent", "file-head-bg": "#eef0e7" } },
    { id: "04f", note: "ink decision, dark theme inverse: lime container", agentShape: "cookie6", theme: "dark", vars: { "key-container": "#c6f24e", "on-key-container": "#1b2600", "choice-bg": "rgb(0 0 0 / .1)", "choice-on-bg": "#1b1d17", "choice-on-fg": "#c6f24e", key: "#1b1d17", "on-key": "#c6f24e", "btn-bg": "rgb(0 0 0 / .12)" } },
  ],
};
