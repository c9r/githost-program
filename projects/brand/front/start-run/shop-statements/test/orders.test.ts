import assert from "node:assert/strict";
import { test } from "node:test";
import { handle } from "../src/server.ts";

test("every order", () => assert.equal((handle("/orders").body as unknown[]).length, 6));
test("one customer's orders", () => assert.equal((handle("/orders?customer=finch").body as unknown[]).length, 2));
