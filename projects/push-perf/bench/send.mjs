#!/usr/bin/env node
// POST a file as a chunked body in pieces of <size> bytes, each its own write (as git's
// remote-curl does), and time it.  node send.mjs <url> <file> <size> [header:value ...]
import http from 'node:http';
import { readFileSync } from 'node:fs';
const [url, file, size, ...hs] = process.argv.slice(2);
const body = readFileSync(file);
const headers = { 'transfer-encoding': 'chunked', 'content-type': 'application/x-git-receive-pack-request' };
for (const h of hs) { const i = h.indexOf(':'); headers[h.slice(0, i)] = h.slice(i + 1); }
const t0 = performance.now();
const req = http.request(url, { method: 'POST', headers }, (res) => {
  let n = 0;
  res.on('data', (d) => (n += d.length));
  res.on('end', () => console.log(`${res.statusCode} ${n} bytes back, ${((performance.now() - t0) / 1000).toFixed(2)} s`));
});
const step = Number(size);
let o = 0;
const pump = () => {
  while (o < body.length) {
    const ok = req.write(body.subarray(o, Math.min(o + step, body.length)));
    o += step;
    if (!ok) return req.once('drain', pump);
  }
  req.end();
};
pump();
