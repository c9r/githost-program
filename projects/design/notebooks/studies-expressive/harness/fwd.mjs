// The forward baseline after pin-up 1 (CD crit f6dcd85): the lime decision, gear agents, commit-dot
// glyphs, signage heads, display numerals; ink only for the act; equal choices; states as glyphs.
export const LIME = {
  light: { "key-container": "#c6f24e", "on-key-container": "#1b2600", "choice-bg": "rgb(255 255 255 / .42)", "choice-on-bg": "#fbfcf7", "choice-on-fg": "#1b1d17", key: "#1b1d17", "on-key": "#e9f9c0" },
  dark: { "key-container": "#c6f24e", "on-key-container": "#1b2600", "choice-bg": "rgb(0 0 0 / .08)", "choice-on-bg": "#121410", "choice-on-fg": "#eef1e6", key: "#121410", "on-key": "#e9f9c0", "btn-bg": "rgb(0 0 0 / .1)", "agent-fill": "#eef1e6", "agent-fg": "#121410" },
};
export const CSS = `
#X .group-head h2, #X .hl-fact, #X .dec-title { text-transform: uppercase; font-variation-settings: 'wdth' 58; letter-spacing: .03em; }
#X code { text-transform: none; }
#X .count { background: none; font-size: 26px; padding: 0; line-height: 1; }
#X .group-head { align-items: center; }
#X .rows .btn-key { background: var(--btn-bg); color: var(--ink); }
#X .chip { background: none !important; box-shadow: none !important; padding: 0; color: var(--ink); font-weight: 600; gap: 6px; }
#X .chip svg { width: 13px; height: 13px; }
#X .chip-open svg, #X .chip-ready svg { color: var(--open-fg); }
#X .chip-changes svg, #X .chip-closed svg { color: var(--danger-fg); }
#X .chip-merged svg { color: var(--merged-glyph, var(--ink)); }
#X .chip-draft svg { color: var(--muted); }
#X .chips { gap: 6px 16px; }
#X .decision .who, #X .decision .agent-name, #X .decision .person-name { color: inherit; }
#X .decision .who.agent .mark path { fill: var(--on-key-container); }
#X .decision .who.agent .mark text { fill: var(--key-container); }
#X .choice { box-shadow: none; }
#X .choice.on { box-shadow: inset 0 0 0 2px var(--on-key-container); }
`;
export const fwd = (id, note, o = {}) => {
  const theme = o.theme ?? "light";
  return { agentShape: "cookie6", glyphs: "git", personStyle: o.personStyle ?? "deep", chosen: o.chosen === undefined ? 0 : o.chosen, ...o, id, note, theme, vars: { ...LIME[theme], ...(o.vars ?? {}) }, css: CSS + (o.css ?? "") };
};
