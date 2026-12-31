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

test("search folds letter variants and zero-width non-joiners independently", () => {
  const raw = "كتاب\u200Cيادداشت";
  assert.equal(normalizeSearchKey(raw, { foldVariants: false }), "كتاب يادداشت");
  assert.equal(normalizeSearchKey(raw, { foldZwnj: false }), "کتاب\u200Cیادداشت");
});

test("search keys collapse whitespace and stay stable under repeated normalization", () => {
  for (const gap of [" ", "\t", "\n  "]) {
    for (const foldVariants of [false, true]) {
      for (const foldZwnj of [false, true]) {
        const options = { foldVariants, foldZwnj };
        const raw = "  ك" + gap + "ي\u200Cک  ";
        const key = normalizeSearchKey(raw, options);
        const expected = (foldVariants ? "ک ی" : "ك ي") + (foldZwnj ? " " : "\u200C") + "ک";
        const label = JSON.stringify({ raw, ...options });
        assert.equal(key, expected, label);
        assert.equal(normalizeSearchKey(key, options), key, label);
      }
    }
  }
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
  assert.equal(normalizeCodeDigits("PR-٠٠١٠٩"), "PR-00109");
  assert.throws(() => normalizeCodeDigits(72), TypeError);
});

test("every pair of supported digit glyphs preserves its value and ID context", () => {
  const glyphs = Array.from("0123456789۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", (char, i) => [char, i % 10]);
  for (const [left, a] of glyphs) {
    for (const [right, b] of glyphs) {
      const raw = "ک-0" + left + right + "/X";
      const code = normalizeCodeDigits(raw);
      assert.equal(code, "ک-0" + a + b + "/X", raw);
      assert.equal(normalizeCodeDigits(code), code, raw);
    }
  }
});

test("constructing decimal text from minor units round-trips at every supported scale", () => {
  const unit = "DEMO_UNIT";
  for (let scale = 0; scale <= 18; scale++) {
    for (const minorUnits of ["0", "1", "-125", "900719925474099312345"]) {
      const sign = minorUnits.startsWith("-") ? "-" : "";
      const digits = minorUnits.slice(sign.length).padStart(scale + 1, "0");
      for (const mark of scale ? [".", "٫"] : [""]) {
        const raw = sign + (scale ? digits.slice(0, -scale) + mark + digits.slice(-scale) : digits);
        assert.deepEqual(parseExactDecimal(raw, { scale, unit }),
          { minorUnits, scale, unit }, "scale=" + scale + " raw=" + raw);
      }
    }
  }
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
  assert.throws(() => parseExactDecimal("12,34.00", opts), /Invalid decimal input/);
  assert.throws(() => parseExactDecimal("1.234", opts), RangeError);
  assert.throws(() => parseExactDecimal("", opts), /Invalid decimal input/);
});

test("decimal input fuzzing rejects internal insertions without silently repairing amounts", () => {
  const opts = { scale: 2, unit: "X" };
  const seeds = [
    ["12.30", "1230"], ["−۱٫۲۰", "-120"], ["١٢٬٣٤٥٫٦٠", "1234560"], ["0.٠۵", "5"],
  ];
  const seen = new Set();
  for (const [seed, expected] of seeds) {
    assert.equal(parseExactDecimal(seed, opts).minorUnits, expected, seed);
    // Every seed already has a decimal mark. Edge whitespace can be valid.
    for (let at = 1; at < seed.length; at++) {
      for (const token of ["\u200c", "\u00a0", "\u200e", "x", ".", "٫"]) {
        const raw = seed.slice(0, at) + token + seed.slice(at);
        if (seen.has(raw)) continue;
        seen.add(raw);
        const label = seed + " at " + at + " insert U+" + token.codePointAt(0).toString(16);
        assert.throws(() => parseExactDecimal(raw, opts), /Invalid decimal input/, label);
      }
    }
  }
  assert.ok(seen.size > 0, "no malformed inputs exercised");
});

test("grouped amounts accept one to three leading digits and exactly three thereafter", () => {
  const parse = raw => parseExactDecimal(raw, { scale: 0, unit: "X" }).minorUnits;
  for (const [raw, expected] of [
    ["۱٬۵۶۷", "1567"], ["۱۲٬۵۶۷", "12567"], ["۱۲۳٬۵۶۷", "123567"],
    ["۱٬۲۳۴٬۵۶۷", "1234567"], ["۱۲۳۴۵۶۷", "1234567"],
  ]) {
    assert.equal(parse(raw), expected, raw);
  }
  for (const raw of ["٬۵۶۷", "۱۲۳۴٬۵۶۷", "۱٬۵۶", "۱٬۵۶۷۸", "۱٬۲۳٬۵۶۷", "۱٬۲۳۴۵٬۵۶۷"]) {
    assert.throws(() => parse(raw), /Invalid decimal input/, raw);
  }
});

test("decimal scale and unit are explicit, not currency assumptions", () => {
  assert.throws(() => parseExactDecimal("12.34", { unit: "X" }), RangeError);
  assert.throws(() => parseExactDecimal("12.34", { scale: 2 }), TypeError);
  assert.throws(() => parseExactDecimal("12.34", { scale: -1, unit: "X" }), RangeError);
});

test("short Persian fractions keep place value at the declared scale", () => {
  const opts = { scale: 2, unit: "DEMO_UNIT" };
  assert.equal(parseExactDecimal("۱۲٫۳", opts).minorUnits, "1230");
  assert.equal(parseExactDecimal("۱۲٫۰۳", opts).minorUnits, "1203");
});

test("the fixture accepts both scale endpoints and rejects the first excess", () => {
  const parse = scale => parseExactDecimal("۹", { scale, unit: "DEMO_UNIT" });
  assert.equal(parse(0).minorUnits, "9");
  assert.equal(parse(18).minorUnits, "9000000000000000000");
  assert.throws(() => parse(19), RangeError);
});

test("returning to A cannot revive a request from the previous visit", () => {
  const fence = createRequestFence("A");
  const previous = fence.issue("list");
  fence.switchScope("B");
  fence.switchScope("A");
  const current = fence.issue("list");
  assert.equal(fence.isCurrent(previous), false);
  assert.equal(fence.isCurrent(current), true);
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
  assert.equal(first.scopeKey, "A");
  assert.deepEqual(JSON.parse(again.bodyJson), {
    items: [{ id: "00072", quantity: "1.25" }],
  });
  assert.equal(Object.isFrozen(command), true);
});

test("command fixture rejects missing identity or malformed payload", () => {
  assert.throws(() => createRetryableCommand({ id: "", scopeKey: "A", payload: {} }), TypeError);
  assert.throws(() => createRetryableCommand({ id: "x", scopeKey: "", payload: {} }), TypeError);
  assert.throws(() => createRetryableCommand({ id: "x", scopeKey: "A", payload: [] }), TypeError);
});
