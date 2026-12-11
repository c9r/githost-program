#!/usr/bin/env node
// Minimal smart-HTTP receive-pack sink: advertises an empty repo, reads a push body as fast as it
// can and discards it. Times git+curl's own sending (no workerd).  node sink.mjs <port>
import http from 'node:http';
const pkt = (s) => (s.length + 4).toString(16).padStart(4, '0') + s;
http.createServer((req, res) => {
  if (req.method === 'GET') {
    res.setHeader('content-type', 'application/x-git-receive-pack-advertisement');
    return res.end(pkt('# service=git-receive-pack\n') + '0000' + pkt('0'.repeat(40) + ' capabilities^{}\0report-status ofs-delta\n') + '0000');
  }
  let n = 0, b = 0; const t = Date.now();
  req.on('data', (d) => (n++, (b += d.length)));
  req.on('end', () => {
    if (b > 1000) console.log(`sink: ${n} reads ${b} B in ${Date.now() - t} ms (${req.headers['transfer-encoding'] ?? 'length'})`);
    res.setHeader('content-type', 'application/x-git-receive-pack-result');
    res.end(pkt('unpack ok\n') + pkt('ok refs/heads/main\n') + '0000');
  });
}).listen(Number(process.argv[2]), '127.0.0.1', () => console.log('sink ready'));
