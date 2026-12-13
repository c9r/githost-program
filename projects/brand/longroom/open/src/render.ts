// Render boards: node render.ts [name-filter]
// Copies src/boards/*.html to $TMPDIR/lr-open-render (beside a `fonts` link to
// the npm fonts installed in $TMPDIR/tools), renders each through shot.ts at 2×,
// and writes ../boards/<name>.webp. Board height is measured from the page.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const tmp = process.env.TMPDIR!;
const work = path.join(tmp, 'lr-open-render');
const tools = path.join(tmp, 'tools');
// playwright-core lives with the tools in $TMPDIR, not in the repository
const { chromium } = createRequire(path.join(tools, 'x.js'))('playwright-core');
fs.mkdirSync(work, { recursive: true });
const link = path.join(work, 'fonts');
if (!fs.existsSync(link)) fs.symlinkSync(path.join(tools, 'node_modules'), link);

const filter = process.argv[2] ?? '';
const here = path.dirname(new URL(import.meta.url).pathname);
const boards = fs.readdirSync(path.join(here, 'boards')).filter((f) => f.endsWith('.html') && f.includes(filter));

for (const f of boards) {
  const src = path.join(work, f);
  fs.copyFileSync(path.join(here, 'boards', f), src);
  // measure the board's height
  const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
  const ctx = b.contexts()[0] ?? (await b.newContext());
  const p = await ctx.newPage();
  await p.setViewportSize({ width: 1600, height: 1000 });
  await p.goto('file://' + src);
  await p.waitForTimeout(300);
  const h = await p.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
  await b.close();
  const png = src.replace(/\.html$/, '.png');
  execFileSync('node', [path.join(tools, 'shot.ts'), src, png, '1600', String(h), '2'], { stdio: 'inherit' });
  const out = path.join(here, '..', 'boards', f.replace(/\.html$/, '.webp'));
  execFileSync('magick', [png, '-quality', '86', out]);
  console.log(f, '→', path.basename(out), h + 'px');
}
