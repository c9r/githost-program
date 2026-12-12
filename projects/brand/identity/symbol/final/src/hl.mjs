// set headline candidates from headlines.md onto the hero, verbatim
import fs from 'fs';import {execFileSync} from 'child_process';
const md=fs.readFileSync(process.argv[2],'utf8');const out={};
for(const k of ['A','B','C','D']){const sec=md.split(new RegExp(`### ${k}\\.[^\\n]*\\n`))[1];const h=sec.match(/> # (.*)/)[1];const sub=sec.match(/> (?!#)(.*)/)[1];out[k]={h,sub};
  const env={...process.env,H1:h,SUB:sub.replace(/`([^`]+)`/g,'<code>$1</code>')};
  for(const d of ['d','m'])fs.writeFileSync(`hl-${k}-${d}.html`,execFileSync('node',['hero.mjs','paper',d],{env}));}
{const cut=md.match(/\*Two sentences:\* “([^”]+)”|\*Two sentences:\* "([^"]+)"/);const sub=cut[1]||cut[2];out.A2={h:out.A.h,sub};const env={...process.env,H1:out.A.h,SUB:sub};for(const d of ['d','m'])fs.writeFileSync(`hl-A2-${d}.html`,execFileSync('node',['hero.mjs','paper',d],{env}));}
fs.writeFileSync('hl.json',JSON.stringify(out,null,1));
