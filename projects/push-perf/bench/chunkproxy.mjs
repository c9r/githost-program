#!/usr/bin/env node
// TCP proxy that counts HTTP/1.1 chunk sizes of chunked request bodies (client -> server).
//   node chunkproxy.mjs <listenPort> <targetPort>   (prints a histogram on each chunked request end)
import net from 'node:net';
const [lp, tp] = process.argv.slice(2).map(Number);
net.createServer((c) => {
  const s = net.connect(tp, '127.0.0.1');
  s.pipe(c);
  let buf = Buffer.alloc(0), state = 'head', chunked = false, left = 0, sizes = [], t0 = 0;
  c.on('data', (d) => {
    s.write(d);
    buf = Buffer.concat([buf, d]);
    for (;;) {
      if (state === 'head') {
        const i = buf.indexOf('\r\n\r\n');
        if (i < 0) return;
        const h = buf.subarray(0, i).toString();
        chunked = /transfer-encoding:\s*chunked/i.test(h);
        const cl = /content-length:\s*(\d+)/i.exec(h);
        buf = buf.subarray(i + 4);
        if (chunked) { state = 'size'; sizes = []; t0 = Date.now(); }
        else { left = cl ? Number(cl[1]) : 0; state = 'body'; }
      } else if (state === 'body') {
        const n = Math.min(left, buf.length); left -= n; buf = buf.subarray(n);
        if (left > 0) return; state = 'head';
      } else if (state === 'size') {
        const i = buf.indexOf('\r\n'); if (i < 0) return;
        left = parseInt(buf.subarray(0, i).toString(), 16); buf = buf.subarray(i + 2);
        if (left === 0) { state = 'trailer'; continue; }
        sizes.push(left); state = 'data';
      } else if (state === 'data') {
        const n = Math.min(left, buf.length); left -= n; buf = buf.subarray(n);
        if (left > 0) return; state = 'crlf';
      } else if (state === 'crlf') {
        if (buf.length < 2) return; buf = buf.subarray(2); state = 'size';
      } else if (state === 'trailer') {
        if (buf.length < 2) return; buf = buf.subarray(2); state = 'head';
        const total = sizes.reduce((a, b) => a + b, 0);
        const h = {};
        for (const z of sizes) { const k = z < 1024 ? '<1K' : z < 8192 ? '<8K' : z < 65536 ? '<64K' : '>=64K'; h[k] = (h[k] ?? 0) + 1; }
        sizes.sort((a, b) => a - b);
        console.log(JSON.stringify({ chunks: sizes.length, bytes: total, median: sizes[sizes.length >> 1], hist: h, ms: Date.now() - t0 }));
      }
    }
  });
  c.on('end', () => s.end()); s.on('end', () => c.end());
  c.on('error', () => s.destroy()); s.on('error', () => c.destroy());
}).listen(lp, '127.0.0.1');
