// Study 02: the key hue. Each variant is a whole tonal palette generated from one hue (neutrals tinted
// by it, M3-style), so the comparison is of systems, not swatches.
const pal = (h, theme, o = {}) => {
  const kc = o.kc ?? 0.19, kl = o.kl ?? 0.88, nc = o.nc ?? 0.012;
  const L = theme === "light";
  const n = (l, c = nc) => `oklch(${l} ${c} ${h})`;
  return {
    page: L ? n(0.985) : n(0.17, nc * 0.8),
    ink: L ? n(0.22, 0.02) : n(0.95, 0.01),
    muted: L ? n(0.47, 0.02) : n(0.74, 0.015),
    line: L ? n(0.72) : n(0.42),
    "line-soft": L ? n(0.92) : n(0.25),
    "ref-bg": L ? n(0.94) : n(0.24),
    key: `oklch(${o.keyL?.[theme] ?? kl} ${kc} ${h})`,
    "on-key": o.onKey?.[theme] ?? `oklch(0.22 0.06 ${h})`,
    "key-container": L ? `oklch(0.95 ${kc * 0.3} ${h})` : `oklch(0.24 ${kc * 0.25} ${h})`,
    "on-key-container": L ? n(0.22, 0.03) : n(0.95),
    "choice-bg": L ? n(0.99, 0.004) : n(0.17),
    "choice-on-bg": L ? n(0.22, 0.02) : `oklch(${o.keyL?.dark ?? kl} ${kc} ${h})`,
    "choice-on-fg": L ? n(0.97) : o.onKey?.dark ?? `oklch(0.22 0.06 ${h})`,
    "btn-bg": L ? n(0.92) : n(0.27),
    "file-head-bg": L ? n(0.95) : n(0.21),
    "hunk-bg": L ? n(0.95) : n(0.21),
    "diff-bg": L ? "#fff" : n(0.19),
    "thread-bg": L ? n(0.965) : n(0.22),
    "rows-bg": L ? n(0.955) : n(0.205),
    "count-bg": L ? n(0.91) : n(0.28),
    "count-fg": L ? n(0.22) : n(0.95),
    "agent-fill": L ? n(0.22, 0.02) : `oklch(${o.keyL?.dark ?? kl} ${kc} ${h})`,
    "agent-fg": L ? `oklch(${kl} ${kc} ${h})` : o.onKey?.dark ?? `oklch(0.22 0.06 ${h})`,
    "merged-bg": L ? n(0.22, 0.02) : n(0.92),
    "merged-fg": L ? `oklch(${kl} ${kc} ${h})` : n(0.2),
  };
};
const v = (id, note, h, theme, o) => ({ id, note, theme, vars: pal(h, theme, o) });
export default {
  variants: [
    v("02a", "lime h125: M3E's own highlight hue, yellow-green, not GitHub's green", 125, "light"),
    v("02b", "lime h125 dark", 125, "dark"),
    v("02c", "marigold h80", 80, "light", { kc: 0.17, kl: 0.84 }),
    v("02d", "marigold h80 dark", 80, "dark", { kc: 0.17, kl: 0.84 }),
    v("02e", "coral h32: warm, people-ish", 32, "light", { kc: 0.17, kl: 0.74, onKey: { light: "oklch(0.2 0.05 32)", dark: "oklch(0.2 0.05 32)" } }),
    v("02f", "hot pink h355", 355, "light", { kc: 0.2, kl: 0.72, onKey: { light: "oklch(0.2 0.05 355)", dark: "oklch(0.2 0.05 355)" } }),
    v("02g", "aqua h185 (near Crafted's verdigris: check)", 185, "light", { kc: 0.13, kl: 0.85 }),
    v("02h", "cobalt h262 (the slop control: why not blue)", 262, "light", { kc: 0.2, kl: 0.55, onKey: { light: "#fff", dark: "#fff" } }),
  ],
};
