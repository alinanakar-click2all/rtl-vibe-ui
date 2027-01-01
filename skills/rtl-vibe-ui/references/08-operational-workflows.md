# Operational workflows — reliable, stateful RTL interfaces

<!-- cue:selection -->
Test select and deselect across pages versus all matching results. Bind selection to a filter snapshot with stable IDs and exclusions. Invalidate stale selection on filter change. Immediately before the operation revalidate scope on the server and ask the user to reconfirm scope and count.

> Optional RTL Vibe UI reference 08. Read after the core references when building an administrative, commerce, distribution, service, finance, or other workflow-heavy interface. This is a framework-neutral UI contract, not an ERP specification or proof that a sample product is deployed. Pair with [09 — acceptance scenarios](09-operational-acceptance.md).

## 0. First separate three kinds of rules

| Layer | Owned by | Example | Skill responsibility |
| --- | --- | --- | --- |
| RTL and interaction | UI implementation | Reading order, focus, scroll, mixed-direction identifier | Specify and verify |
| Data and service contract | Consuming product/API | Identifier format, precision, paging, request version, retry semantics | Ask for/inspect; demonstrate with configurable fixtures |
| Business authorization and lifecycle | Domain and server | Posting, bank verification, tax, inventory ownership, user permissions | Show reported state only; never infer or override |

Use the host application's existing components, styling, brand, framework, and security model. The preferred layout is not a new theme. A workflow example uses fictional data, local mock responses, and an explicit state machine. Never copy customer data, operational images, API keys, live identifiers, or proprietary ERP code into a public skill.

Before designing a screen, record: language/direction, scope key (such as company/branch), role and permissions source, entity identity and version, calendar/time zone, numeric unit/scale, list filtering/paging contract, offline policy, and whether a step writes data. Mark unknown items as assumptions, not facts.

### Map a complex handoff before adding screens

For a costly journey, trace one success and one interruption from the
user's goal to verified completion. Separate observed friction from guesses.
For each step record the actor, event and prerequisite, state before and
after, visible evidence and next owner. Include what crosses the boundary
and who resolves a missing response. Use a state view for legal transitions,
a sequence for delayed replies or lanes for role transfers. One compact
table often suffices. For example, after «ارسال برای بررسی» the submitter
needs a receipt, the reviewer needs the correct version, and a lost reply
requires reconciliation before claiming «تأیید شد». Run independent reads
together only when they share no prerequisite. Preserve ordering for writes.

## 1. Operational shell, context, and role

For sign-in, MFA, account lifecycle, sessions or permission matrices, use
[identity and access UX](15-identity-access.md).

An RTL shell may combine an inline-start grouped sidebar, a quiet header, breadcrumbs, current workspace, active organizational scope, network/sync status, and a role-appropriate landing page. Keep visible destinations consistent with the server-authorized navigation response; hidden menu entries do **not** substitute for server authorization.

- Display a compact but readable scope summary on mobile; do not silently assume the active branch or organization.
- Use one source of truth for desktop and mobile navigation, a working mobile trigger, and focus restoration on close.
- Distinguish network connectivity, synchronization freshness, and server-confirmed completion. Online does not necessarily mean synchronized.
- When scope changes, invalidate cached lists, in-flight requests, draft ownership, selectors, reports, and dialogs according to their owner. Warn before discarding an unsaved draft.
- Use semantic, localized descriptions for blocked actions: missing prerequisite, insufficient permission, conflict, unavailable network, and already-completed operation are different states.
- Role-dependent dashboards show only task-relevant actions, but the client must not make authorization decisions on behalf of the server.

**Acceptance:** at 320px and 400px, the active destination, scope, and stale/offline label remain understandable. Closing a mobile menu returns focus to its trigger, without exposing inert content to Tab.

## 2. Bidi contracts for identifiers and search

Keep the DOM's reading order meaningful; isolate Latin model codes, serials, email, URLs, and opaque IDs with an appropriate local direction. Do not mirror logos, maps, media controls, or nondirectional symbols. Never reverse input strings to make them look RTL.

Use separate values for **raw input**, **search key**, **display text**, and **canonical identifier**. A local search may fold Persian/Arabic variants of yeh and kaf, normalize selected whitespace/ZWNJ, and support both name and code, but only where the product's search contract permits it. Preserve the original value for display and storage; do not globally rewrite Arabic names or proper nouns.

~~~js
// Illustrative search-key transform ONLY; configure per product and language.
function searchKey(value) {
  return String(value).normalize("NFC")
    .replace(/\u064A/g, "\u06CC").replace(/\u0643/g, "\u06A9")
    .replace(/\u200C/g, " ").replace(/\s+/g, " ")
    .trim().toLocaleLowerCase("fa-IR");
}
const record = { name: "نمونه\u200Cکالا", code: "PR-00109" };
const index = searchKey(record.name) + " " + searchKey(record.code);
// Save/display record.name as provided; do not save index in its place.
~~~

**Acceptance:** a Persian name plus a Latin code, parentheses, and a zero-prefixed identifier must maintain selection, reading order, and copy/paste fidelity in RTL/LTR surroundings.

## 3. Digits, precise money, and units

Digits may be ASCII, Persian, or Arabic-Indic depending on the input contract. A code is a **string**, never a number: "00072" must survive typing, sorting policy, paste, and export. Use localization only for display. Do not feed localized formatted text into arithmetic or API calls.

For exact decimal amounts, choose a decimal/integer-minor-units representation, explicit scale, rounding contract, and unit. Do not calculate money with binary floating-point or silently equate different denominations. Show meaningful zero separately from missing, unknown, and unavailable values.

~~~js
// Illustrative domain-neutral value, NOT a national currency assumption:
const price = { minorUnits: "123456", scale: 2, unit: "DEMO_UNIT" };
const identifier = { raw: "00072", displayDirection: "ltr" };
const missing = null;      // different from a valid numeric zero
const measuredZero = "0";  // valid value with a known unit/scale
~~~

**Acceptance:** paste "۰۰۰۷۲", "٠٠٠٧٢", and "00072" under the chosen code policy; verify canonical code and leading zeros. Test negative values, grouping, fractions, and zero/empty semantics independently.

## 4. Calendar and operational day

Choose calendar, numbering system, date picker, and business time zone through the consuming product's contract. Persian interface text alone does not imply a Persian calendar.

- **Date-only** is a calendar date with no universal instant; do not convert it to UTC midnight by default.
- **Instant** is a point in time; format it in the chosen zone. Operational day boundaries may differ from the viewer's device time zone.
- A Persian-calendar picker needs correct leap-year/month rules, keyboard operation, labelled month/year, Escape handling, focus return, invalid-date prevention, and reset/validation after changing month.
- Test the last day of the month, year boundary, daylight-saving or time-zone changes where relevant, and a transaction crossing local midnight.

~~~json
{ "kind": "date-only", "calendar": "persian", "year": 1405, "month": 12, "day": 29 }
~~~

~~~json
{ "kind": "instant", "iso": "2026-12-11T00:00:00Z", "displayTimeZone": "Asia/Tehran" }
~~~

A calendar formatting API is not a full date picker or a calendar arithmetic/validation engine. Do not invent leap-year logic without an approved implementation and tests.

## 5. Data directories: tables, cards, and paging

Choose the comparison key before reducing columns. Keep one accessible set
of row controls. If switching between two representations, remove the
inactive one from navigation and preserve the focused record by stable ID.
When details close, return to that record or a logical next target if it
was removed. Keep sorting semantics on the active column header. If amounts
have different units, label each value rather than implying a common unit.
Do not silently shorten identifiers, hide signs, or round values to fit.

Use a real table for relational data. Label the table and all column headers, bind actions to stable record IDs and row versions, and keep status and full values available. A mobile view may use labelled cards only if it preserves field-to-value relationships; otherwise use a named, keyboard-focusable horizontal scroller.

- Keep sorting, filtering, search, pagination, and counts consistent with **server** or **client** ownership; never imply all records were sorted if only one remote page was.
- Support loading, empty, failed refresh, stale cached data, expired record version (for example ETag), and permission-denied states distinctly.
- Test long names, mixed-script codes, last-column access, keyboard row actions, touch, and restored focus.
- RTL scrolling engines may report negative, zero, or positive values in different modes. Use a normalized scroll helper or geometric/scroll-container checks; never rely solely on scrollLeft being positive.
- Cancel or ignore obsolete requests; do not let an old page's action handlers operate on rows from a new page.

## 6. Forms, hidden tabs, and nested selectors

For conditional fields, master/detail entry, Iranian field families,
imports, conflicts or approval routing, use the
[enterprise form guide](12-enterprise-forms.md) and its local lab.

Reuse still-valid answers within the same authorized flow. Explain a
suggestion (e.g. «بر اساس آخرین سفارش این شعبه»), allow change or dismissal,
and keep manual edits. Recheck scope and version before reuse. Never carry
approval or sensitive answers across records. Ask again when freshness or
explicit confirmation matters.

Separate text being composed from committed search text. While an input
method editor (IME) owns the keys, avoid triggering shortcuts, selection,
validation or lookups on intermediate text. Handle composition completion
with or without a trailing input event. Commit once, preserve the displayed
digits and caret, and reset query state when reopening a picker. Keep one
stable status region per task. Announce the current outcome once. Remove
obsolete errors after correction and stale success on draft edits. For an
ambiguous save, say «پاسخ نرسید. وضعیت درخواست را بررسی کنید.» when that
action exists. Avoid offering a second write as the default recovery.

A multi-section form needs one owner for draft data, validation, and submit state. Every control keeps a visible label and an associated inline error. When a hidden tab contains the first invalid field, activate that tab, announce the error summary if needed, and focus the real invalid control after the panel becomes visible.

A modal selector for person/product/address should support name **and** code, focus containment, Escape/cancel, keyboard selection, page/filter changes, and return of focus to its opener. It must not clear unrelated draft inputs.

- Preserve entered notes and fields when the picker opens, closes, or returns an error.
- Distinguish read-only fields from disabled actions; communicate *why* an action cannot proceed.
- Never submit on cancel. An unvalidated form should not send a write request.
- Tie selector results to its form instance, scope, query, and request revision. A late response from a closed picker cannot be selected in a newly opened picker.
- A server validation conflict should preserve recoverable data, show associated errors, and, where supported, a trace/reference identifier.

**Acceptance:** start on tab B, attempt submit with an invalid field on tab A; the correct tab becomes active and focus reaches the field without losing B's draft.

## 7. Request lifetimes, scope changes, and race safety

The visibility of a response is not proof that it is still relevant. Treat request ownership as a tuple: **scope, view/modal instance, resource key, request revision, and record identity/version**. Invalidate this ownership when its screen closes, changes scope, or starts a newer conflicting query. Abort work where practical, and also guard the result because cancellation is not a guarantee.

~~~js
// Illustrative last-response-wins rule for ONE list resource.
let scopeKey = "demo:branch-a";
let viewEpoch = 0;
let listRevision = 0;

function changeScope(nextKey) {
  scopeKey = nextKey;
  viewEpoch += 1;
  listRevision += 1; // invalidate the old list, even if it is still pending
}

async function loadList(filters, fetchList, render) {
  const ticket = {
    scope: scopeKey,
    epoch: viewEpoch,
    revision: ++listRevision,
  };
  const result = await fetchList({ scope: ticket.scope, filters });
  if (ticket.scope !== scopeKey ||
      ticket.epoch !== viewEpoch ||
      ticket.revision !== listRevision) return;
  render(result);
}
// For multiple independent widgets use separate revision counters.
~~~

The example guards rendering only; it is **not** a substitute for server concurrency control or authorization. Use stable IDs/versions for row actions and reject stale conflicts safely.

**Acceptance:** a slow request A starts, then scope changes and request B completes. Only B may render, and A cannot replace B after it resolves.

## 8. Offline, uncertain outcomes, and recoverable operations

For persisted drafts, check ownership, workspace, format version and required
fields before showing or replaying a record. If the host supports migration,
validate the converted copy before replacing the original. If reading or
conversion fails, pause replay for that item, preserve recoverable data within
the host retention policy and offer a labelled recovery action in the user's
language. Keep unrelated valid drafts available. Reconnecting alone must
never submit a draft. Test an upgrade followed by a restart (OP-05).

Do not collapse different lifecycle steps into one optimistic green success label:

| UI state | What it actually means | Suitable copy example |
| --- | --- | --- |
| saved-local | Draft saved to device | «پیش‌نویس روی این دستگاه ذخیره شد» |
| queued | Command pending transmission | «در صف ارسال است» |
| accepted | Server acknowledged this command | «درخواست به سرور رسید» |
| domain-complete | Product contract confirms completion | «عملیات تأیید شد» |
| uncertain | Outcome cannot be verified yet | «نتیجه نامشخص است؛ وضعیت را بررسی کنید» |
| failed | Known failure with next action | «ارسال ناموفق بود؛ دوباره تلاش کنید» |

When retrying an ambiguous command, reuse its **same command identity and immutable body**, only if the API provides the required idempotency contract. A distinct correction or a second action needs a new command identity. If the server cannot provide idempotency/status lookup, avoid promising exactly-once behavior.

Scope changes and sign-out must not leak cached financial or personal data across users. Offline persistence, encryption, retry budgets, queue ownership, and conflict resolution belong to the host product's security/data contract.

**Acceptance:** disconnect after submit, reconnect, repeat the same command, and verify that the UI does not generate an unintended second transaction. Report simulated and live outcomes separately.

## 9. Feedback, progressive detail, and sensitive actions

Use readable, locale-appropriate states for loading, empty, error, success, offline, stale, and disabled. A toast may summarize the result but must not be the only exposure of an invalid field. Make dismissible notices have a descriptive accessible name.

A review queue should offer an easily scanned summary and an accessible disclosure for details. Keep irreversible decisions blocked until all required information and prerequisites are present. Show action-specific confirmation and differentiate cancel from confirm. A color change or generic spinner alone is never sufficient.

**Acceptance:** open details with Enter/Space; the protected decision is not available in a collapsed or incomplete state; cancel sends zero write requests.

## 10. Images, evidence, and file handling

Reserve image dimensions or an aspect ratio in loading, missing, and error states so row actions do not jump. Support thumbnail, alt/fallback, preview, remove, retry, and clear cancellation. If a browser object URL is used for preview, revoke it on replacement/close; abort or ignore an obsolete upload bound to a closed dialog or old scope.

Never assume file validation is sufficient on the client. The server must enforce allowed types, size, storage access, malware/content processing where needed, and ownership. If evidence can contain personal data, use fictional fixtures, not real uploads, in a public demo.

**Acceptance:** choose multiple fictional photos, remove one, close and reopen preview, simulate a slow upload. No stale preview appears and cancel sends no upload.

## 11. Reports, exports, and print

For documents, print or XLSX use [report design and export contracts](14-report-output.md).

For a dashboard try the [offline five-view lab](../examples/dashboard-lab.html).
Use its synthetic orders for demonstration only.

### Decisions and linked views

- Lead with the decision. Executives need exceptions to goals, sales teams
  need drivers, finance needs reconciled components, operations needs the
  next actionable record. Distinguish flows from balances. Do not infer
  stock on hand from orders or cash from billed revenue.
- Bind each KPI to its source, grain, formula, owner, unit, scope, freshness
  and desirable direction. Show the target or comparison only when defined.
  Distinguish percentage points from relative change. For a partial Persian
  month compare equivalent elapsed days in the declared business zone.
  Check Esfand length, missing days and zero or negative baselines before
  showing growth. Do not color an increase as good by default.
- Use one typed filter model. Show grouping (AND/OR), active criteria,
  result count and reset. Label what stays fixed when drilling into a
  period or branch. Restore the parent filters, focus and scroll on return.
  Only persist shareable, non-sensitive parameters. Validate on restore.
- Recompute from independent source IDs after joins, filtering and late
  replies. Check duplicate keys, missing values, grand totals, pivot
  margins, rounded labels and sign. Never use just the visible page.
  Missing, zero, empty, denied, stale and partial require distinct feedback.
  Block delivery on a wrong amount or scope even if visual checks pass.

### Dense grids and delivery

Use stable secondary sort keys across pages. Name the sticky key column,
keep keyboard focus clear of pinned cells and offer density choices that
preserve touch access. Test a long mixed-script row and the final column.
For bulk edits distinguish this page from all matching records, bind the
selection to query, tenant and exclusions, then reconfirm after a change.
For inline edits specify commit, Escape, validation and conflicting revisions.
Measure query, grouping, sorting and rendering separately with representative
data. Bound the DOM by paging or windowing. Preserve headers, total count
and focus, and offer paging if virtual navigation loses context.

Exports must identify scope, generation time, units and applied filters.
Check authorization again at export. Keep numeric types and identifiers
distinct, protect spreadsheet consumers from formula interpretation of
untrusted text, repeat print headers and verify Persian glyphs in the output.

### Chart choice

For each metric, establish what one observation represents, its unit, time
bucket and how the product combines observations. For an overall conversion
rate, divide total conversions by total eligible visits. Check the host rule
for a zero denominator or incomplete coverage before displaying a percentage.

Use bars for category comparisons with a zero baseline, a line for ordered
trends with gaps for unknown periods, or a table when exact lookup matters.
Keep each period bound to its value when direction changes. After filtering,
compare a known point, its keyboard-accessible value, the equivalent table
and the headline figure against the same source records (OP-06). Label any
intentional difference in scope, such as a global benchmark.

| Question | Starting view | Misleading result to guard against |
| --- | --- | --- |
| Which categories contribute to each total? | Stacked bars with total labels | A normalized view hides different absolute totals |
| How are wait times distributed? | Histogram with explicit interval boundaries | An observation on a boundary is counted twice |
| Are two measured values related? | Scatter plot with labelled axes and units | Overlapping points hide repeated observations |
| Where do users leave a sequence? | Ordered stage counts with a declared cohort | Comparing different cohorts looks like abandonment |
| How did a balance change? | Waterfall with signed deltas and closing balance | Reversing RTL labels detaches a sign from its amount |
| What is the trend or cumulative magnitude? | Line, area with meaningful zero, or labelled sparkline | A tiny range exaggerates change |
| How does each segment compare? | Small multiples with shared scales, or bars | Independent axes distort differences |
| What parts form a whole? | Few labelled donut slices or hierarchical treemap | Negative parts or unstable denominators |
| How far from target? | Bullet with explicit goal | Target and actual use different periods |
| When is activity concentrated? | Heatmap or Persian calendar heatmap | Missing days look like zero |
| How spread out are groups? | Box plot with quartile definition | Outlier rules or sample sizes hidden |
| What are open, high, low and close? | Candlestick with session and zone | Inconsistent intervals |
| What moves between stages? | Sankey with reconciled flows | Double counting |
| Which work overlaps? | Gantt with date boundary rules | Off-by-one day bars |
| How do a few normalized profiles differ? | Radar only for comparable scales, otherwise bars | Axis order alters perceived area |

Use stable categorical colors, sequential intensity for magnitude and a
diverging scale around a stated midpoint. Pair color with labels, patterns
or signs. Check both themes. Mirror the interface while preserving domain
order, isolate signed values, state scale and currency, and expose the full
amount beyond abbreviated labels. Recheck keyboard values after resizing.

For interactive plots expose equivalent values without hover. Preserve the
selected record on language change and offer a way to reset zoom or filters.
For dense series disclose aggregation and keep exact values available where
the source permits. Check that grouping preserves consequential extremes.

A report preview is scoped to its parameters, date period, and selected organization. Display the selected range, unit, data freshness, result status, and whether a zero means zero. Make export/print format and data scope explicit; report content must not silently change when a cached response returns.

When parameters change or a dialog closes, remove or mark the previous preview stale and reject earlier responses. Provide an accessible progress and cancel path; cancellation must not falsely claim remote job cancellation unless confirmed.

**Acceptance:** request period A, switch to B, resolve A late, close and reopen. Only B's data can enter the current preview.

## 12. Motion, sizing, themes, and focus

Follow [05 — motion](05-motion.md) for inline-start drawer motion, logical direction, reduced motion, and physical exceptions; [06 — accessibility](06-accessibility.md) for modal focus, keyboard controls, zoom, and WCAG evidence.

- As **configurable product examples**, a 48 × 48 CSS px touch target, 16px base text, and 100–125% user text scaling may be selected. They are **not** universal WCAG AA thresholds.
- Test 320, 375, 768, 1024, and 1440 CSS px plus zoom/reflow as appropriate.
- Keep fixed headers and bottom bars from obscuring keyboard focus.
- Use semantic status tokens in light/dark/system preference; a brand accent is not a license to weaken contrast.
- Preserve the selected local font and a readable fallback. Capture visual fixtures with fixed font availability, theme, locale, motion setting, clock, and time zone.

## 13. Transfer to other domains without copying ERP rules

Patterns above apply to example domains such as inventory, scheduling, sales, orders, financial overviews, approvals, delivery, onboarding, accounts, service tickets, and content management. Reuse **interaction contracts**, not source-system product logic. An example branch can become a fictional workspace; a purchase invoice can become a draft order; a delivery claim can become a generic evidence-submission task.

Permissions, tax, posting to ledgers, banking and payment states, route planning, and official documents must be supplied by the consuming product. No UI example should imply those domain rules are universal.

## 14. Evidence and release gate

For every applied pattern provide: **fixture/inputs**, expected behavior, observed behavior, environment, test level (unit/browser/integration/live), result (PASS/FAIL/NOT RUN/N/A), and remaining risks. Count source files separately from test cases and passed executions. Browser simulation is not live product acceptance.

Use [09 — acceptance scenarios](09-operational-acceptance.md) for seven reproducible scenario specifications and [07 — checklist](07-checklist.md) for release review. Documentation and runnable fixtures are separate deliverables; a written scenario is not an executed test.

## 15. Executable teaching example

Use the [standalone operational lab](../examples/operational-lab.html) to examine a multi-tab form with a modal selector, a scoped fictional directory, and deterministic late-response simulation. It uses the [fixture helpers](../examples/operational-fixtures.mjs), plain HTML/CSS and ES modules, with no server API, personal data or production dependencies. Serve it over local HTTP; see [09 — acceptance scenarios](09-operational-acceptance.md) for running selected Playwright checks. Treat the example as a teaching fixture, not a component library or business implementation.

## 16. Recovery and reporting teaching example

The [recovery lab](../examples/recovery-lab.html) demonstrates selected calendar, uncertain-command, evidence, period-preview and guarded-decision interactions. Use its bounded [date-only adapter](../examples/persian-date-fixture.mjs) and [mock queue](../examples/recovery-fixtures.mjs) as teaching fixtures only. The supported calendar range is explicit; production calendar policy and ICU compatibility must be verified by the consuming application. The mock receiver models one specific immutable-body retry contract. See [09](09-operational-acceptance.md) for precise limitations and test commands.
