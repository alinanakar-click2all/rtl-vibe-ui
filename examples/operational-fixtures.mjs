/**
 * Fictional, framework-neutral examples for reference 08. Not an ERP API,
 * production persistence mechanism, calendar library, or authorization gate.
 * All amounts and identifiers in tests are fabricated.
 */

export function normalizeSearchKey(original, { foldVariants = true, foldZwnj = true } = {}) {
  if (typeof original !== "string") {
    throw new TypeError("Search value must be text");
  }
  let key = original.normalize("NFC");
  if (foldVariants) {
    key = key.replace(/\u064A/g, "\u06CC").replace(/\u0643/g, "\u06A9");
  }
  if (foldZwnj) {
    key = key.replace(/\u200C/g, " ");
  }
  return key.replace(/\s+/g, " ").trim().toLocaleLowerCase("fa-IR");
}

// IDs are always strings; input contract decides whether localized digits are allowed.
export function normalizeCodeDigits(raw) {
  if (typeof raw !== "string") {
    throw new TypeError("Identifier must be a string, never a number");
  }
  return Array.from(raw, (char) => {
    const cp = char.codePointAt(0);
    if (cp >= 0x06F0 && cp <= 0x06F9) return String(cp - 0x06F0);
    if (cp >= 0x0660 && cp <= 0x0669) return String(cp - 0x0660);
    return char;
  }).join("");
}

/**
 * Demo-only strict decimal parser. No floating-point calculations.
 * Accepts ASCII/Persian/Arabic-Indic digits and Arabic/ASCII decimal markers.
 * Optional grouping uses ASCII comma or Arabic thousands separator, strictly
 * at 3-digit positions. Numeric JavaScript inputs are intentionally rejected.
 * Does not choose a currency, exchange rate, tax or rounding policy.
 */
export function parseExactDecimal(raw, { scale, unit } = {}) {
  if (typeof raw !== "string") throw new TypeError("Pass decimal text, not a Number");
  if (!Number.isInteger(scale) || scale < 0 || scale > 18) {
    throw new RangeError("An explicit scale between 0 and 18 is required");
  }
  if (typeof unit !== "string" || !unit.trim()) {
    throw new TypeError("An explicit unit is required");
  }

  const normalized = normalizeCodeDigits(raw.trim())
    .replace(/\u066B/g, ".")
    .replace(/\u066C/g, ",")
    .replace(/\u2212/g, "-");

  if (!/^-?(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)(?:\.[0-9]+)?$/.test(normalized)) {
    throw new Error("Invalid decimal input or thousands grouping");
  }
  const negative = normalized.startsWith("-");
  const unsigned = negative ? normalized.slice(1) : normalized;
  const [whole, fraction = ""] = unsigned.replace(/,/g, "").split(".");
  if (fraction.length > scale) throw new RangeError("Fraction exceeds declared scale");
  const base = BigInt(10) ** BigInt(scale);
  const padded = fraction.padEnd(scale, "0");
  const amount = BigInt(whole) * base + BigInt(padded || "0");
  const minorUnits = (negative ? -amount : amount).toString();
  return Object.freeze({ minorUnits, scale, unit });
}

/**
 * Per-resource last-response-wins fence. A closed view or changed scope can
 * invalidate old tickets even when the network layer could not abort them.
 * This only prevents applying stale data; the server must enforce permissions.
 */
export function createRequestFence(initialScope) {
  if (typeof initialScope !== "string" || !initialScope) {
    throw new TypeError("A stable initial scope key is required");
  }
  let scope = initialScope;
  let epoch = 0;
  const revisions = new Map();

  function issue(resource) {
    if (typeof resource !== "string" || !resource) {
      throw new TypeError("Resource key must be nonempty");
    }
    const revision = (revisions.get(resource) ?? 0) + 1;
    revisions.set(resource, revision);
    return Object.freeze({ scope, epoch, resource, revision });
  }

  function isCurrent(ticket) {
    return Boolean(
      ticket &&
      ticket.scope === scope &&
      ticket.epoch === epoch &&
      ticket.revision === revisions.get(ticket.resource)
    );
  }

  function invalidate(resource) {
    revisions.set(resource, (revisions.get(resource) ?? 0) + 1);
  }

  function switchScope(nextScope) {
    if (typeof nextScope !== "string" || !nextScope) {
      throw new TypeError("A stable scope key is required");
    }
    scope = nextScope;
    epoch++;
    revisions.clear();
  }

  return Object.freeze({
    issue,
    isCurrent,
    invalidate,
    switchScope,
    getScope: () => scope,
  });
}

/**
 * Mock command snapshot. A repeat attempt reuses the same ID + exact body.
 * The consuming server MUST independently support idempotent command handling.
 */
export function createRetryableCommand({ id, scopeKey, payload } = {}) {
  if (typeof id !== "string" || !id || typeof scopeKey !== "string" || !scopeKey) {
    throw new TypeError("Command ID and scope key are required");
  }
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    throw new TypeError("The mock payload must be an object");
  }
  const bodyJson = JSON.stringify(payload);
  if (typeof bodyJson !== "string") throw new TypeError("Serializable payload required");

  const retry = () => Object.freeze({ id, scopeKey, bodyJson });
  return Object.freeze({ ...retry(), retry });
}
