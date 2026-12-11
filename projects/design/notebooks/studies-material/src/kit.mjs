// Shared sketch CSS: the three layers. ground (the desk), sheet (solid content), glass (controls).
export const layers = ({ ground, sheet, glass, rim = "rgb(255 255 255 / .6)", shade = "rgb(20 16 8 / .10)", radius = 20, blur = 20, sat = 1.6, text }) => `
:root{--ground:${ground};--sheet:${sheet};--glass:${glass};--rim:${rim};--shade:${shade}}
html,body{background:var(--ground)!important}
${text ? `:root{--fg-default:${text}}` : ""}
.app-header{position:sticky;top:0;background:var(--glass);border-bottom:0;-webkit-backdrop-filter:blur(${blur}px) saturate(${sat});backdrop-filter:blur(${blur}px) saturate(${sat});box-shadow:inset 0 -1px 0 var(--rim),0 1px 0 var(--shade),0 8px 24px -12px var(--shade)}
.repo-header{background:transparent;border-bottom:0}
.page{max-width:72rem!important;background:var(--sheet);border-radius:${radius}px;box-shadow:0 0 0 1px var(--shade),0 1px 2px var(--shade),0 12px 32px -16px var(--shade);margin-top:8px;margin-bottom:32px;padding-top:28px!important}
`;
