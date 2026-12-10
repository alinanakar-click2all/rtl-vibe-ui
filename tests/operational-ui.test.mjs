// Standalone, fictional contract fixtures. These tests do NOT validate a live ERP.
import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeSearchKey,
  normalizeCodeDigits,
  parseExactDecimal,
  createRequestFence,
  createRetryableCommand,
} from "../skills/rtl-vibe-ui/examples/operational-fixtures.mjs";

test("search folds agreed Persian/Arabic variants while preserving raw value", () => {
  const name = "كتاب\u200Cيادداشت";
  assert.equal(normalizeSearchKey(name), "کتاب یادداشت");
  assert.equal(name, "كتاب\u200Cيادداشت");
});

test("search normalization can be disabled for Arabic-language contracts", () => {
  assert.equal(
    normalizeSearchKey("كتاب\u200Cيادداشت", { foldVariants: false, foldZwnj: false }),
    "كتاب\u200Cيادداشت"
  );
});

test("search contracts reject non-text values", () => {
  assert.throws(() => normalizeSearchKey(42), TypeError);
});

test("code strings retain leading zeros under all three digit styles", () => {
  const examples = ["00072", "۰۰۰۷۲", "٠٠٠٧٢"];
  for (const code of examples) {
    assert.equal(normalizeCodeDigits(code), "00072");
  }
  assert.equal(normalizeCodeDigits("PR-۰۰۱۰۹"), "PR-00109");
  assert.throws(() => normalizeCodeDigits(72), TypeError);
});

test("exact decimal parsing respects unit, precision and Arabic separators", () => {
  assert.deepEqual(
    parseExactDecimal("۱۲٬۳۴۵٫۶۰", { scale: 2, unit: "DEMO_UNIT" }),
    { minorUnits: "1234560", scale: 2, unit: "DEMO_UNIT" }
  );
  assert.equal(
    parseExactDecimal("12345.60", { scale: 2, unit: "DEMO_UNIT" }).minorUnits,
    "1234560"
  );
});

test("exact decimal parser handles a real zero and signed values without floats", () => {
  assert.equal(parseExactDecimal("۰", { scale: 3, unit: "X" }).minorUnits, "0");
  assert.equal(parseExactDecimal("−۱٫۲۰", { scale: 2, unit: "X" }).minorUnits, "-120");
  assert.equal(parseExactDecimal("-0.00", { scale: 2, unit: "X" }).minorUnits, "0");
});

test("missing and malformed decimals are not silently converted to zero", () => {
  const opts = { scale: 2, unit: "X" };
  assert.throws(() => parseExactDecimal(null, opts), TypeError);
  assert.throws(() => parseExactDecimal(0, opts), TypeError);
  assert.throws(() => parseExactDecimal("12,34.00", opts), Error);
  assert.throws(() => parseExactDecimal("1.234", opts), RangeError);
  assert.throws(() => parseExactDecimal("", opts), Error);
});

test("decimal scale and unit are explicit, not currency assumptions", () => {
  assert.throws(() => parseExactDecimal("12.34", { unit: "X" }), RangeError);
  assert.throws(() => parseExactDecimal("12.34", { scale: 2 }), TypeError);
  assert.throws(() => parseExactDecimal("12.34", { scale: -1, unit: "X" }), RangeError);
});

test("a late list response cannot overwrite a newer query", () => {
  const fence = createRequestFence("A");
  const old = fence.issue("directory");
  const next = fence.issue("directory");
  assert.equal(fence.isCurrent(old), false);
  assert.equal(fence.isCurrent(next), true);
});

test("scope switch invalidates all pending old requests", () => {
  const fence = createRequestFence("A");
  const old = fence.issue("list");
  fence.switchScope("B");
  const latest = fence.issue("list");
  assert.equal(fence.isCurrent(old), false);
  assert.equal(fence.isCurrent(latest), true);
  assert.equal(fence.getScope(), "B");
});

test("independent resources do not invalidate each other", () => {
  const fence = createRequestFence("A");
  const list = fence.issue("list");
  const picker = fence.issue("picker");
  assert.equal(fence.isCurrent(list), true);
  assert.equal(fence.isCurrent(picker), true);
  fence.invalidate("picker");
  assert.equal(fence.isCurrent(list), true);
  assert.equal(fence.isCurrent(picker), false);
});

test("closing and reopening the same picker invalidates its old ticket", () => {
  const fence = createRequestFence("A");
  const old = fence.issue("picker");
  fence.invalidate("picker"); // close
  const fresh = fence.issue("picker"); // reopen
  assert.equal(fence.isCurrent(old), false);
  assert.equal(fence.isCurrent(fresh), true);
});

test("retry uses unchanged command identity and an immutable serialized body", () => {
  const original = { items: [{ id: "00072", quantity: "1.25" }] };
  const command = createRetryableCommand({
    id: "fictional-request-01",
    scopeKey: "A",
    payload: original,
  });
  const first = command.retry();
  original.items[0].quantity = "999"; // after command creation
  const again = command.retry();
  assert.deepEqual(first, again);
  assert.equal(first.id, "fictional-request-01");
  assert.equal(JSON.parse(again.bodyJson).items[0].quantity, "1.25");
  assert.equal(Object.isFrozen(command), true);
});

test("command fixture rejects missing identity or malformed payload", () => {
  assert.throws(() => createRetryableCommand({ id: "", scopeKey: "A", payload: {} }), TypeError);
  assert.throws(() => createRetryableCommand({ id: "x", scopeKey: "A", payload: [] }), TypeError);
});
