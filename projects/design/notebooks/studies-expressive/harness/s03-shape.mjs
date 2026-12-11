// Study 03: shape. Agents' mark (people stay circles), the corner language of buttons, choices and containers.
export default {
  css: `.people .mark, .who .mark { width: var(--mark-size, 20px); height: var(--mark-size, 20px); }`,
  variants: [
    { id: "03a", note: "agents: rounded square (round 1)", agentShape: "square", vars: {} },
    { id: "03b", note: "agents: 4-lobe cookie", agentShape: "cookie4", vars: {} },
    { id: "03c", note: "agents: 6-lobe cookie", agentShape: "cookie6", vars: {} },
    { id: "03d", note: "agents: 8-scallop flower", agentShape: "flower8", vars: {} },
    { id: "03e", note: "agents: hexagon (a nut/bolt: a made thing)", agentShape: "hex", vars: {} },
    { id: "03f", note: "agents: squircle; 22px marks", agentShape: "squircle", vars: { "mark-size": "22px" } },
    { id: "03g", note: "cookie4 + squarer controls: buttons r12, selected choice r28 (shape says selected)", agentShape: "cookie4", vars: { "r-btn": "12px", "r-choice": "8px", "r-choice-on": "24px" } },
    { id: "03h", note: "cookie4 + asymmetric containers (28 28 28 8) and r8 diff", agentShape: "cookie4", vars: { "r-container": "28px 28px 28px 8px", "r-diff": "8px", "r-rows": "20px 20px 20px 6px" } },
  ],
};
