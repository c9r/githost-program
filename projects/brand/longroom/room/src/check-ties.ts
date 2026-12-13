// Tie check for individual(): people unchanged, which agents changed, and how many agent pairs share form and light layout. usage: node src/check-ties.ts
import * as A from './colony-d12.ts';
import * as B from '../kit/colony.ts';
import { rng, hash } from '../kit/colony.ts';
// a few hundred realistic names
const roots = ['builder','planner','auditor','reviewer','scout','docs','writer','intern','license','scanner','hosting','packs','deploy','triage','release','bench','fuzz','lint','index','search','sync','mirror','ledger','relay','orbit','atlas','notes','router','tester','merge','guard','archivist','courier','gardener','pilot','helper','watcher','mapper','scribe','janitor'];
const people = ['ines','rhea','marco','ada','tessa','kofi','yuki','lena','omar','priya','sam','noor','jonas','mei','diego','ana','felix','hana','luca','zara','ivo','maya','theo','ruth','emil','sofia','arjun','nadia','oscar','vera'];
const agents: string[] = []; for (const a of roots) { agents.push(a, a + '-bot', a + '-7', 'rhea-' + a); }
agents.push('rhea-scout','intern-bot','license-scanner','docs-writer','builder-7','packs-3');
const N = (s: string) => s.replace(/lr[a-z0-9]+/g, 'X');
let changed = 0, kept = 0;
for (const p of people) for (const m of ['day','night'] as const) for (const s of [16, 24, 40]) if (N(A.individual(p,'person',m,s)) !== N(B.individual(p,'person',m,s))) throw new Error('person changed: ' + p);
const formOf = (svg: string) => svg; // whole drawing
const morphOf: Record<string, string> = {};
for (const a of agents) { const same = [16, 24, 40].every(s => N(A.individual(a,'agent','day',s)) === N(B.individual(a,'agent','day',s))); if (same) kept++; else changed++; }
// tie check: agents whose 16px drawings share a form and the same light layout
const sig = (svg: string) => { const lights = [...svg.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="[-\d.]+" fill="#fffaf0"/g)].map(m => [Math.round(+m[1] / 6), Math.round(+m[2] / 6)].join(',')); const form = svg.includes('Q0,') ? 'palpon' : ''; return lights.length + ':' + lights.join(';'); };
const morph = (mod: any, a: string) => { const s = mod.individual(a, 'agent', 'day', 16); return (s.match(/<circle[^>]*stroke="#1c5680"/g) ? 'berries' : s.includes('stroke-opacity=".75"') ? 'coil' : s.match(/Q0,[\d.]+ [\d.]+,/) ? 'palpon' : s.includes('Q0,') ? 'bell' : 'flask'); };
function ties(mod: any) { const g = new Map<string, string[]>(); for (const a of agents) { const k = morph(mod, a) + '|' + sig(mod.individual(a, 'agent', 'day', 16)); g.set(k, [...(g.get(k) ?? []), a]); } let pairs = 0; for (const v of g.values()) pairs += v.length * (v.length - 1) / 2; const byForm: Record<string, number> = {}; for (const a of agents) { const f = morph(mod, a); byForm[f] = (byForm[f] ?? 0) + 1; } return { pairs, byForm }; }
console.log('people unchanged:', people.length * 6, 'drawings');
console.log('agents:', agents.length, 'unchanged', kept, 'changed', changed);
console.log('before', JSON.stringify(ties(A))); console.log('after ', JSON.stringify(ties(B)));
console.log('auditor vs rhea-scout 16px day differ:', N(B.individual('auditor','agent','day',16)) !== N(B.individual('rhea-scout','agent','day',16)), 'lights', sig(B.individual('auditor','agent','day',16)), '|', sig(B.individual('rhea-scout','agent','day',16)));
const traits = (a: string) => { const v = rng(hash(a + '/agent/traits')); v(); v(); return { lights: 1 + Math.floor(v() * 3), cls: (p => p < 0.4 ? 0 : p < 0.7 ? 1 : 2)(v()) }; };
const layout = (form: string, t: { lights: number; cls: number }, after: boolean) =>
  form === 'flask' ? (t.lights === 3 ? 'two' : t.cls < 2 ? 'low' : 'high') :
  form === 'bell' ? (t.lights === 3 ? 'pair' : t.cls === 0 ? 'mid' : 'low') :
  form === 'palpon' ? `${t.lights}/${t.cls}` :
  after ? `${t.lights}/${t.cls}` : 'fixed';
for (const after of [false, true]) {
  const g = new Map<string, number>();
  for (const a of agents) { const k = morph(B, a) + '|' + layout(morph(B, a), traits(a), after); g.set(k, (g.get(k) ?? 0) + 1); }
  let pairs = 0; for (const c of g.values()) pairs += c * (c - 1) / 2;
  const same = agents.length * (agents.length - 1) / 2;
  console.log(after ? 'after ' : 'before', 'pairs sharing form and light layout:', pairs, 'of', same, '(', (100 * pairs / same).toFixed(1), '% ); layouts:', g.size);
}
