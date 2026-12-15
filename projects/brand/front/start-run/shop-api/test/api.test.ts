import assert from "node:assert/strict";
import { test } from "node:test";
import { nightly } from "../src/export.ts";
import { handle } from "../src/server.ts";

test("v1 answers in dollars", () =>
  assert.deepEqual(handle("/v1/orders/1").body, { order_id: 1, customer: "harbor", amount: "129.50" }));
test("v2 answers in cents", () =>
  assert.equal((handle("/v2/orders/1").body as { cents: number }).cents, 12950));
test("the export reads v2", () => assert.equal(nightly().split("\n").length, 2));
