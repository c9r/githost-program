#!/usr/bin/env node
// json-field.ts PATH...: prints each dotted PATH (e.g. commit.author.name) of the JSON on stdin,
// space-separated, for the shell tests. A missing field prints "undefined". selfhost, 2026-12-12.
import { readFileSync } from "node:fs";

const doc: unknown = JSON.parse(readFileSync(0, "utf8"));
const at = (v: unknown, path: string): unknown =>
  path.split(".").reduce<unknown>((o, k) => (o !== null && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), v);
console.log(process.argv.slice(2).map((p) => String(at(doc, p))).join(" "));
