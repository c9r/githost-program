// The intercept, imitated in Docker: TLS ended with a certificate from a made-up authority.
import fs from "node:fs";
import https from "node:https";
import { answer } from "./answer.ts";

https
  .createServer({ key: fs.readFileSync("/w/srv.key"), cert: fs.readFileSync("/w/srv.crt") }, (req, res) => {
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
    const r = answer(new Request(`https://${req.headers.host ?? "x"}${req.url ?? "/"}`, { method: req.method ?? "GET", headers }), process.env.CHALLENGE !== "0");
    console.log(req.method, req.headers.host, req.url, req.headers.authorization === undefined ? "-" : "auth", r.status);
    void r.text().then((b) => {
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(b);
    });
  })
  .listen(443, () => console.log("ready"));
