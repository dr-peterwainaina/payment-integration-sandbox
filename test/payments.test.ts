import { test } from "node:test";
import assert from "node:assert/strict";
import { MockProvider, sign, verifyWebhook } from "../src/payments.ts";

test("retry with the same key charges once", () => {
  const provider = new MockProvider();
  assert.equal(provider.charge("k1", 500).id, provider.charge("k1", 500).id);
});

test("rejects key reuse and bad amounts", () => {
  const provider = new MockProvider();
  provider.charge("k1", 500);
  assert.throws(() => provider.charge("k1", 900));
  assert.throws(() => provider.charge("k2", -1), RangeError);
  assert.throws(() => provider.charge("k3", 1.5), RangeError);
});

test("webhook signature", () => {
  const sig = sign("{}", "test-secret");
  assert.ok(verifyWebhook("{}", sig, "test-secret"));
  assert.ok(!verifyWebhook("{ }", sig, "test-secret"));
  assert.ok(!verifyWebhook("{}", "short", "test-secret"));
});
