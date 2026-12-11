// Study 03b: the marks alone, large, light and dark: people circles beside each agent shape.
const sh = ["square", "cookie4", "cookie6", "flower8", "hex", "squircle", "pill"];
export default {
  css: `.v{width:760px;padding:14px 20px} .pr-head,.col-main,.group-head,.rows,.chips{display:none} .cols{display:block;margin:0} .people{gap:18px;margin:0} .who .mark{width:36px;height:36px} .who{font-size:18px;gap:10px} .agent-name{font-size:17px}`,
  variants: sh.flatMap((s) => [{ id: `03b-${s}`, note: `agents: ${s}`, agentShape: s }, { id: `03b-${s}-d`, note: `agents: ${s} (dark)`, agentShape: s, theme: "dark" }]),
};
