#!/usr/bin/env node
// Replay recorded raw bytes on one TCP connection as fast as possible, after rewriting the repo
// path; print the time until the response ends.  node replay.mjs <port> <file> <fromRepo> <toRepo>
import net from 'node:net';
import { readFileSync } from 'node:fs';
const [port, file, from, to] = process.argv.slice(2);
let buf = readFileSync(file);
// Only the last request on the connection: git's chunked POST of the pack.
buf = buf.subarray(buf.lastIndexOf('POST /'));
const i = buf.indexOf(`/${from}.git/`);
if (i >= 0) buf = Buffer.concat([buf.subarray(0, i), Buffer.from(`/${to}.git/`), buf.subarray(i + from.length + 6)]);
const t0 = performance.now();
const s = net.connect(Number(port), '127.0.0.1', () => { s.end(buf); });
let got = '';
s.on('data', (d) => (got += d.toString('latin1')));
s.on('close', () => console.log(`${((performance.now() - t0) / 1000).toFixed(2)} s; ${got.split('\r\n')[0]}; ${got.length} bytes back`));
