# Operational acceptance scenarios — fictional RTL fixtures

> Optional RTL Vibe UI reference 09. These are **test specifications**, not claims that browser, integration, or production tests were run. Use [08 — operational workflows](08-operational-workflows.md) for design rules and [07 — checklist](07-checklist.md) for evidence reporting. Implement scenarios with the consumer's framework and a standalone mock; never connect the public demo to a real ERP API.

## Fixture contract (applies to all seven scenarios)

- Language and direction: Persian (fa, RTL) plus a Latin code value rendered locally LTR; optionally repeat in Arabic (ar, RTL) and an LTR host.
- Organization scopes: two **fictional** workspaces, A and B. Two roles: permitted reviewer and restricted viewer. Permission responses are mocked, not authoritative.
- Example identifiers: "00072", "PR-00109" and "INV-00051". These are fictional strings, not real customer data.
- Display modes: light, dark and (when implemented) system; mobile 320/375/400px, intermediate 768/1024px, desktop 1440px.
- Test inputs: long Persian text with ZWNJ, Latin values, Arabic-Indic/Persian/ASCII digits, true zero, missing data, invalid date, network error and delayed out-of-order responses.
- Time/data determinism: fake clock, explicit display time zone and calendar, stable fonts/fallback, fixed mock responses, controlled latency, reduced motion when snapshots are compared.
- Evidence per case: fixture, expected result, observed result, environment, test level, pass/fail/not-run, linked trace/screenshot where available, and risk. Never mark a case PASS solely because its steps were written.

## OP-01 — Responsive operational shell and scope

**Given:** a grouped navigation sidebar, mobile trigger, summary cards, fictional workspace A, an in-flight list request, a locally edited draft, and connection status.

**When:** resize from 1440px to 320px, navigate by keyboard, open/close mobile menu, change active workspace to B while A's request is pending, then resolve A late.

**Then:**
1. Current destination and workspace remain labelled; no destination disappears without an operable mobile alternative.
2. Menu focus is trapped/managed correctly and returns to the trigger after close.
3. Unsaved draft is either preserved for A or explicitly discarded after a documented confirmation; it never silently becomes B's draft.
4. A's response does not populate B's dashboard, even if request cancellation failed.
5. Header distinguishes connected, stale and unsynchronized states.

**Test levels:** browser for responsive focus and stale results; integration only for real server permissions/cache ownership; manual screen reader/zoom. **Not run by this specification.**

## OP-02 — Catalog directory, bidi, table and slow images

**Given:** fictional records with Persian + Latin names, code "PR-00109", zero-prefixed code "00072", image loading/absent/error variations, row actions, server-style paging and sorting fixtures.

**When:** search by name and code with allowed Persian/Arabic yeh/kaf variants, type quickly to produce responses out of order, open a row action, resize to 320/400px, and scroll to the final table column by touch and keyboard.

**Then:**
1. Search normalization is applied only to the search key, not saved or displayed data.
2. Identifiers remain stable and copyable; their punctuation and leading zeros are intact.
3. The displayed page, sort indicator and count correspond to the mocked server query; old responses cannot overwrite current rows.
4. Images reserve consistent space in loading/error/absent modes and do not shift row action targets.
5. A named, semantic table scroller (or labelled card alternative) exposes all columns without root-page overflow.
6. Action handlers reference stable row IDs and versions; an old handler cannot target a new row.

**Test levels:** unit for normalization and identifiers; browser for bidi, scroll, focus, response ordering and image stability; integration for actual paging/version policy. **Not run by this specification.**

## OP-03 — Multi-tab form, picker and calendar

**Given:** a two-tab form with a required field in hidden tab A, entered notes in tab B, a product/person picker with paged results, and a Persian-calendar date field **only if selected by product contract**.

**When:** submit from B while A is invalid; correct the field; open picker; search twice with a slow first result; cancel with Escape; reopen picker; switch months including leap/year boundaries.

**Then:**
1. The invalid tab opens, its field is focused and a linked error description is exposed.
2. Notes and unrelated fields remain unchanged throughout picker interactions.
3. Cancel sends zero write requests, restores focus, and cannot apply a stale previous-picker result.
4. The picker supports name/code selection and can announce paging/empty/error states.
5. Date picker supports labelled month/year, keyboard controls, Escape, invalid-date prevention and clearing an invalid selected day when the month changes.
6. Date-only semantics are not converted implicitly to an instant; operational time-zone requirements are reported separately.

**Test levels:** browser for focus, picker, Escape, tab and calendar; unit for date validity; integration for server field errors. **Not run by this specification.**

## OP-04 — Review queue and sensitive decision

**Given:** a mock approval queue containing one eligible, one blocked and one stale-version item; a summary row with expandable detail; a restricted role.

**When:** open details with keyboard, review the decision context, try to confirm while collapsed or without prerequisite, cancel a confirmation, then submit a permitted decision with an expired version.

**Then:**
1. A short summary is readable without opening details; disclosure states are conveyed programmatically.
2. Blocked actions state whether permission, prerequisite, conflicting version or network is the cause.
3. A destructive or irreversible decision is disabled/guarded until its required details are available; visual hiding is not security.
4. Cancel produces **zero** write requests.
5. The version conflict preserves context, indicates recovery, and never reports success.
6. Server permission is ultimately enforced server-side, even if the UI mocks an allowed action.

**Test levels:** browser for disclosure, focus and cancel; integration for real version and authorization enforcement. **Not run by this specification.**

## OP-05 — Multi-line draft, exact amounts and ambiguous retry

**Given:** a fictional draft with two item IDs, amount in a declared **demo unit/scale**, a zero value, a missing value, and a command fixture whose ID and payload are immutable.

**When:** delete an item, reorder items, paste Persian/Arabic/ASCII digits into a code field, format display values, submit while offline, reconnect and retry an ambiguous command.

**Then:**
1. Removal is by stable item ID, not array index or stale DOM target; a second click on an obsolete control cannot delete another item.
2. Codes preserve leading zeros; decimal values use exact scale and unit, not floating-point calculations on formatted text.
3. Zero and missing are labelled differently.
4. Local saved, queued, server accepted, domain completed, uncertain and failed states do not collapse into one claim of success.
5. A retry of the same ambiguous command preserves command ID **and body** when the mocked contract supports idempotency; an edited correction is a new command.
6. No duplicate domain action is claimed without integration evidence.

**Test levels:** unit for exact formats/IDs/command invariants; browser for draft interactions and state copy; integration for server deduplication. **Not run by this specification.**

## OP-06 — Period report, empty/zero and stale preview

**Given:** a report dialog with period A, a mock delayed response, a period B option, and values containing zero, missing and an error. The source of time-zone and calendar rules is declared.

**When:** request A, switch to B, resolve A late, close and reopen the dialog, then request export or print.

**Then:**
1. A's old result cannot appear under B's selected period or in a newly opened dialog.
2. Distinguish loading, empty, zero, stale, failure and retry; show period, unit and freshness.
3. Preview and export reflect the same authorized scope/parameters as the UI contract.
4. Closing cancels locally or ignores the result; it does not falsely claim remote job cancellation.
5. Print/export are accessible and identify the chosen format; a broken download is not labelled successful.

**Test levels:** unit for date/number formatting; browser for stale preview, focus, states, printing UI; integration for authorized export. **Not run by this specification.**

## OP-07 — Race and lifecycle stress matrix

**Given:** two forms, a selector with separate open instances, paged list requests, two workspace scopes, and mock deferred responses.

**When:** perform all of the following in a deterministic sequence:
1. Start request A, change scope, start B, resolve B then A.
2. Open picker #1, start search, close, open picker #2, resolve #1.
3. Navigate from list page 3 to page 1; resolve page 3 after page 1.
4. Remove a row and reuse a prior row-action callback after reordering.
5. Cancel a sensitive confirmation and inspect the mocked write-call counter.
6. Disconnect after sending a command; mark result uncertain; reconnect and retry with same command identity.

**Then:** only current ownership may update visible state; stale callbacks and deleted rows are inert; cancelled actions make zero write calls; ambiguous command handling follows its documented mock idempotency contract.

**Test levels:** deterministic unit simulation and browser with deferred promises; live acceptance for server-side idempotency, privacy and authorization **must be separately evidenced**. **Not run by this specification.**

## Test design notes

### Example deferred request for browser tests

~~~js
// Test-only utility. Each test owns and resolves its deferred promises.
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  return { promise, resolve, reject };
}
// Example: start A and B, resolve B first, then A, and assert B is visible.
~~~

### Suggested Gherkin form

~~~gherkin
Scenario: Old scope results cannot replace current results
  Given a Persian RTL list loaded in fictional workspace A
  When I request a slow refresh for A
  And I switch to workspace B and load its result
  And the delayed A response resolves last
  Then only workspace B records are visible
  And no workspace A action control remains active
~~~

### Coverage responsibilities

| Test level | Demonstrates | Does not demonstrate |
| --- | --- | --- |
| Unit with synthetic fixtures | Normalization/precision/date/id/race helpers | Rendering, server agreement |
| Browser with mock responses | Keyboard, focus, table scroll, async UI ordering, popup lifetime | Production API permissions or storage |
| Integration in host project | API paging/version/authorization/commands and error mapping | All device and screen-reader combinations |
| Manual assistive-tech/visual QA | Screen-reader output, zoom, touch, RTL spacing, focus visibility | Server data integrity |
| Live acceptance with redacted evidence | Deployment-specific behavior and recovery | Universal applicability across tenants |

Record the environment, browser version, viewport, motion mode, font source, locale, calendar and time zone; do not compare screenshots from mismatched setups.

## Minimal report row

| Case | Fixture and environment | Expected | Observed | Level | Result | Open risk |
| --- | --- | --- | --- | --- | --- | --- |
| OP-07-A | Fictional scopes A/B, deferred responses, Chromium 400px | Only B visible after late A | Not yet executed | Browser | NOT RUN | Host API scope isolation unverified |

Use **NOT RUN** until evidence exists. A list of test files, a code sample, or a previous unrelated green CI run does not convert an unexecuted case to PASS.

## Executable companion lab (selected scenarios only)

The standalone [operational lab](../examples/operational-lab.html) demonstrates selected cases from OP-01, OP-02, OP-03 and OP-07 using fictional records, in-memory drafts and deterministic delayed mock responses. To run it in a browser, serve the repository root through a local static HTTP server (ES modules should not be opened through a file:// URL).

The repository Playwright suite loads these same files using a strictly allowlisted intercepted test origin; it needs no live API, external font or ERP network. From the repository root, after installing browser-check dependencies:

~~~bash
npm --prefix browser-check test -- operational-lab.spec.mjs
~~~

The lab covers hidden-tab validation, picker cancellation and focus, normalized code search, scope-isolated drafts, delayed response rejection, stable row actions, pagination/sorting, loading/error/empty states, and a contained mobile table with stable image slots. Desktop and mobile evidence is written to ignored browser-check/artifacts/.

It does not implement a calendar picker, persistent offline queue, real authorization, real uploads, reports/export, or a full operational product. OP-01 through OP-07 remain scenario specifications; the selected assertions are not evidence that every step or environment in those scenarios passed. Consult the CI run for the actual execution outcome.

## Executable recovery companion (selected OP-03/04/05/06/07 cases)

The [recovery lab](../examples/recovery-lab.html) adds a bounded Persian date-only picker (1390–1420, using Intl/ICU), an in-memory command/retry model, fictional multi-image selection, period-scoped mock report preview and downloadable fixed-fixture CSV, and a guarded review decision. Run from a static HTTP server. Its browser checks use the same local-only intercepted origin pattern:

```bash
npm --prefix browser-check test -- recovery-lab.spec.mjs
node --test tests/recovery-ui.test.mjs
```

The date-only adapter uses UTC as an internal conversion coordinate, not as the stored business date. The time-zone day helper is separately tested with explicit instants. The simulated connection switch is not browser/OS offline mode; queue state is not durable. The fake receiver demonstrates one idempotency contract, not production deduplication. Images are generated SVG fixtures, not uploaded files. Export is a fixed synthetic CSV, not a general spreadsheet-injection-safe exporter or verified print/PDF feature. The review role and write counter are mock-only, not authorization. Actual execution results belong to the relevant CI run; manual screen reader, real API, storage and cross-browser integration remain separate gates.
