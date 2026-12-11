#!/usr/bin/env node
// TCP proxy that forwards and records each connection's client->server bytes to <dir>/conn-N.bin,
// with a sidecar conn-N.times (ms offset and length of each read), to replay git's exact requests.
//   node record.mjs <listenPort> <targetPort> <dir>
import net from 'node:net';
import { createWriteStream } from 'node:fs';
const [lp, tp, dir] = process.argv.slice(2);
let n = 0;
net.createServer((c) => {
  const id = ++n, t0 = Date.now();
  const bin = createWriteStream(`${dir}/conn-${id}.bin`), times = createWriteStream(`${dir}/conn-${id}.times`);
  const s = net.connect(Number(tp), '127.0.0.1');
  s.pipe(c);
  c.on('data', (d) => { s.write(d); bin.write(d); times.write(`${Date.now() - t0} ${d.length}\n`); });
  c.on('end', () => { s.end(); bin.end(); times.end(); });
  s.on('end', () => c.end());
  c.on('error', () => s.destroy()); s.on('error', () => c.destroy());
}).listen(Number(lp), '127.0.0.1');
