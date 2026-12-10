#!/usr/bin/env node
// TCP front that coalesces client->server bytes: what arrives in small paced pieces (git's ~8 KB
// chunks) is forwarded in writes of up to MAX bytes, at most WAIT ms late. Server->client as is.
//   node coalesce.mjs <listenPort> <targetPort> [maxBytes=1048576] [waitMs=1]
import net from 'node:net';
const [lp, tp] = process.argv.slice(2, 4).map(Number);
const MAX = Number(process.argv[4] ?? 1 << 20), WAIT = Number(process.argv[5] ?? 1);
net.createServer((c) => {
  const s = net.connect(tp, '127.0.0.1');
  c.setNoDelay(true); s.setNoDelay(true);
  s.pipe(c);
  let parts = [], size = 0, timer = null, bytes = 0, t0 = 0, paused = 0, pausedMs = 0, tLast = 0;
  const flush = () => {
    if (timer) (clearTimeout(timer), (timer = null));
    if (!size) return;
    const b = parts.length === 1 ? parts[0] : Buffer.concat(parts, size);
    parts = []; size = 0;
    if (!s.write(b)) (c.pause(), (paused = Date.now()), s.once('drain', () => ((pausedMs += Date.now() - paused), c.resume())));
  };
  c.on('data', (d) => {
    if (!t0) t0 = Date.now(); bytes += d.length; tLast = Date.now();
    parts.push(d); size += d.length;
    if (size >= MAX) flush();
    else if (!timer) timer = setTimeout(flush, WAIT);
  });
  c.on('end', () => (flush(), s.end()));
  const report = () => bytes > 1e6 && console.error(`front: ${bytes} B from client, first to last byte ${tLast - t0} ms, ${pausedMs} ms paused for the server`);
  c.on('close', report);
  c.on('error', () => s.destroy());
  s.on('error', () => c.destroy());
}).listen(lp, '127.0.0.1', () => console.log(`coalesce ${lp} -> ${tp} ready`));
