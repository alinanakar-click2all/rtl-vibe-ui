# Operational acceptance scenarios — fictional RTL fixtures

<!-- cue:probe -->
Establish a passing baseline with independent expected values. Contrast short fractions with leading fractional zeros. Temporarily reverse padding in an isolated copy, require the specific failure, restore clean code and rerun to green.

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

**If drafts persist:** open an older supported draft with code `00072` and
note «پیش‌نویس دوم» beside a truncated record. Interrupt conversion before
commit, restart offline, then reconnect. Expect one recoverable copy of the
valid draft with its original code and note, a keyboard-reachable recovery
action for the damaged item, and zero outbound submissions. Switch to a
different workspace and verify neither the note nor the error leaks across.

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

**If the report charts conversion per visit:** use two branches in period B.
Branch X converted 1 of 2 visits and Y converted 9 of 98. The combined rate
is 10%, and filtering to X gives 50%. Check both values in the summary and
table. For X in the next two periods use 0 of 8 and unavailable data.
Switch between Persian and English when supported. Verify the chart still
associates 50%, 0% and the gap with their respective periods.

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

### Select evidence for a release decision

Use the relevant checks below. Keep the existing [review checklist](07-checklist.md)
for layout, visual comparisons, accessibility and field performance.

- **Change and regression.** State a measurable user outcome and a quality
  constraint with the product owner. Reproduce the defect at the cheapest
  faithful layer, fix it, then check adjacent states and other consumers
  of the changed dependency. For integration name the real components
  and every substitute. Reserve complete journeys for costly failures.
  Keep user acceptance and release sign-off separate from automated results.
- **Gray-box diagnosis.** Pair a visible result with one independent,
  read-only signal from the fixture. After reply loss an offline retry
  must preserve «نتیجه نامطمئن», retry focus and the existing effect count.
  «در صف» applies to a queued command awaiting its first send. Test both.
  Reconnect and verify acceptance without a duplicate. A mock counter
  cannot demonstrate durable delivery.
- **People and locales.** Give representative users a goal without naming
  the controls. Record independent completion, assistance, mistakes and
  recovery separately from preferences. Repeat with actual localized copy
  and mixed IDs. For manual checks log device, browser, reader, language,
  action, expected and heard words, timing, duplicate speech and focus.
  Label simulated devices separately. For a requested A/B study define
  stable assignment, primary outcome, guardrail and stopping rule first.
- **Performance and recovery.** Compare repeated runs with the same build
  settings, data, device and cache state. Record sample size, latency
  distribution, errors and recovery. Distinguish normal traffic, sustained
  peak with ramp and cooldown, sudden spikes and endurance. In an isolated
  fixture inject one fault, define a stop condition and restore the baseline.
  Check stale state, lost and duplicate records after recovery. Distinguish
  switching to a standby from restoring a backup. Compare elapsed recovery
  and the last recovered record with the stated time and data-loss goals.
- **Project decisions.** Link an active decision to a repeatable check,
  evidence and review trigger. Retire obsolete checks when rules change.
  Map required controls to the applicable version and flag manual gaps.
  Automated results alone cannot certify compliance.

### Identify what the runner actually checked

Before evaluating a gap, map the user action to the owning test, runner,
selected project and observed assertion. Read imports, scripts, runner
configuration and the CI invocation. File suffixes alone are weak evidence.
In mixed stacks, check the browser and server suites separately. Use the
host framework's conventions for fixtures, expected errors and exclusions.

1. Compare discovery with run results. Inspect file patterns, project filters,
   focused tests, conditional skips and pending cases. Distinguish an
   unselected file from a collected but skipped case. Look for an unexpected
   drop in executed cases even when the command succeeds.
2. Follow setup, shared helpers and teardown. Locate the assertion that
   observes the result. For asynchronous checks, verify the caller awaits or
   returns the promise through every layer. Replace fixed delays with a
   visible condition or controlled response. A caught error needs a check
   that also fails when the expected error never occurs.
3. Identify data dependencies such as intercepted requests, local files,
   time, locale and shared storage. If state can leak, compare a fresh
   isolated run with a suite run. Limit conclusions to the exercised layer.

In this repository, Node tests use `node:test` and strict assertions.
Playwright tests live in `browser-check`. From that directory use
`npm test -- --list` to inspect selection per engine. Confirm execution
from the run report. For example, a mocked Persian order page may prove
the status label changed without proving a server write. An awaited
`expect.poll` inside a helper counts when the test waits for that helper.
For unknown runners document uncertainty before suggesting changes to tags
or filters.

### Review the quality of the assertion

Start with failures that could let a wrong action pass. Cite the concrete
test and the incorrect behavior it could accept. Keep style suggestions
separate. Check helper assertions before reporting a missing check.

For each risky behavior, name what the checks establish (presence, shape,
exact identity or value, state change, side effect, or rejection). Try one
plausible wrong result that would still pass. For example, two identical
retries can both send item `72` instead of `00072` in the wrong scope.
Check the expected scope and item independently of replay stability.
A boolean check can fully cover a binary requirement such as visibility.
If asked for metrics, state the sample size, count assertion statements
once across wrapped lines, and flag unresolved helpers. Avoid quotas for
assertion count or matcher variety. Prioritize a missed consequence.

- **Independent expectations.** A comparison using the UI's own formatter
  on both sides can verify wiring while missing a shared formatting defect.
  Use a contract-derived example for the exact ID, amount and unit. For
  a fixture that requires ASCII codes, check that copying 00072 preserves
  both leading and significant digits. Avoid imposing that policy elsewhere.
- **Expected failures.** Establish a valid starting state outside the failure
  assertion. Isolate the operation under test. Prefer a specific domain code
  or error type. If the fixture exposes only generic errors, match the stable
  reason. A missing element or broken setup must not satisfy the check.
  After a rejected action verify the promised state and effects, including
  whether a write occurred. A missing exception must fail the test too.
- **Order dependence.** When a case passes only after another, compare it
  alone and in a different order with fresh locale, storage and clock state.
  Keep an intentionally multi-step journey together. Report the observed
  sequence before attributing the cause to a shared fixture.

### Investigate flaky tests

1. Separate a **risk** in code from **observed variability**. Look for an
   unawaited operation, elapsed-time guess, shared mock or storage, changing
   clock or random input, or live dependency. Mixed outcomes for the same
   case on unchanged code under comparable conditions warrant investigation.
   The cause may still be a product race or an infrastructure failure.
2. Repeat a bounded sample with retries off. Record revision, browser,
   locale, worker count, seed if relevant and first failure evidence.
   Compare isolation with the suite, varying one factor at a time.
   For stale RTL searches, hold the earlier response, wait for the newer
   result, release the old one and verify row identity after it settles.
   Await observable state, restore mocks and timers, and isolate storage.
   Keep the original assertion. Extra sleeps or retries can hide a race.
3. For CI history, group comparable runs by case and configuration. Report
   the window and failed first attempts over actual first executions.
   Exclude skips and cancellations, separate retry recoveries, and keep
   job-only failures at job level. Prioritize recurring failures by impact
   and sample size. After a fix repeat the same probe and report counts.
   A clean sample means “not reproduced” within those conditions.

### Diagnose test smells in RTL scenarios

Report a smell only when its consequence is clear. Give the test location,
the behavior it could miss or the failure it obscures, and a targeted fix.
Prioritize silently skipped outcomes and intermittent failures ahead of
diagnostic improvements. Avoid inferring a product defect from a test smell.

| Signal | Check before reporting | Focused repair |
| --- | --- | --- |
| Conditional Test Logic | Can a missing mandatory action skip its own assertion? Generating a case per direction or width is legitimate. | Select the expected state from the fixture, then assert visibility and name directly. |
| Assertion Roulette | Multiple distinct assertion statements make it unclear which check failed. A single compound assertion, even in a loop, can have poor diagnostics but does not qualify. Several well-labelled checks in one journey can be useful. | Use named cases or include a safe fixture ID, locale, step and expected property. Keep customer values out of logs. |
| Sensitive Equality | Is exact presentation the requirement? Exact localized digits or currency text can be contractual. | For a state check compare the relevant fields instead of serialized markup. Preserve separate checks for required display and copy behavior. |
| Eager Test | Are unrelated behaviors bundled so that one failure masks the rest? | Separate independent scenarios. Keep a single sequence when testing focus restoration, retry or return from details. |

### Would the current tests catch this failure?

Start with one costly user-visible mistake. Trace the relevant branch to
the assertion that should detect it, including tests through callers. A
visited line or a screenshot alone cannot show that the value is correct.

| Plausible fault | Discriminating check |
| --- | --- |
| Old data wins after switching workspaces | Replay A → B → A with the same resource and repeated request number. Resolve the first A last. Check the latest query, row identity and action together. Also verify the current response succeeds. |
| A short fraction is padded on the wrong side | At two decimal places compare ۱۲٫۳ and ۱۲٫۰۳ against exact minor-unit strings 1230 and 1203. A full-width fraction alone never exercises padding. |
| A valid endpoint is rejected | Use the documented limit, a nearby permitted value and the first rejected value. Check the exact result or error type. Never infer business limits from sample data. |

For review-only work, describe the proposed counterexample and label an
untested prediction unverified. When test changes are in scope, run the
relevant tests unchanged first. In an isolated local copy with synthetic
data, introduce one plausible fault at a time and rerun the same tests.
Keep edits away from the working source, shared services and real records.

Count detection only when the intended behavior fails. A setup failure
is inconclusive. For a passing run check reachability and demonstrate that
the change alters a valid outcome before calling it a gap. Exclude equivalent
changes. Add a focused assertion, repeat the fault and verify the restored
code passes. Report the specific suite, fault, observed result and remaining
scope. A gap in a test does not establish a defect in the original UI.

### Black-box testing

Derive cases from the stated contract before inspecting implementation.
Group inputs by expected behavior (equivalence partitions), including
distinct rejection reasons. Pick a representative per class, then add
boundary checks. If the contract is silent, flag the question and label
experience-based guesses as exploratory.

For interacting rules, build a decision table with the starting state,
conditions, observable result and effects. Exercise feasible combinations.
Merge rows only when the contract makes a condition irrelevant. For the
fictional receiver, start each row after one accepted command.

| Same workspace and command ID? | Same body? | Second result | Total effects |
| --- | --- | --- | --- |
| Both match | Yes | Accepted retry | 1 |
| Both match | No | Conflict | 1 |
| Workspace, ID or both differ | Either | Accepted new command | 2 |

Vary workspace and ID independently even when the expected result agrees.
Use public actions and observable outcomes. Report the rules exercised.
These results alone cannot establish branch coverage, root cause or
deduplication on a live server.

### White-box testing

Trace a high-impact public action through guards, short-circuit conditions,
state changes and error handlers. Map each outcome to a reachable input
and an observable assertion. For example, an unknown command and a known
command in the wrong workspace can take the same rejection branch through
different operands. Exercise both and verify the queue remains unchanged.

Compare this source review with runtime coverage for the same suite, file
and runner before and after. Report measured line, statement or branch
counts separately. If totals change, compare per-location records before
interpreting percentages. A one-line guard can execute without taking its exit.
For compound decisions vary each relevant operand with earlier guards
permitting evaluation. For loops consider zero, one and several iterations.
Select meaningful paths such as receiver failure → offline retry → online
acceptance, checking intermediate states and effect counts.

Record unmeasured paths and justify infeasible ones. Full branch coverage
does not prove all condition combinations, sequences or requirements.
Cross-check the black-box contract for missing behavior and probe whether
assertions detect a plausible wrong result.

### Boundary testing

Identify the constrained quantity, unit, step and whether each endpoint
is included. For each documented threshold, check the nearest representable
value below, the threshold itself and the nearest value above. Deduplicate
overlapping cases and keep other inputs valid. For amounts use the smallest
declared unit. For text confirm whether the limit counts graphemes, code
points or bytes. For pagination inspect row IDs around a full page and
the first overflow, including whether the next action is available.

Separate rules that apply to different parts of a value. In the strict
decimal fixture, try 0–4 digits before the first thousands separator and
2, 3 and 4 digits per following group. Check the exact amount or the
specific rejection. Include an ungrouped control because the group limit
does not cap the total digits. Keep separate cases for invalid formats.

### Property-based testing

For a pure transform, state the input domain and a rule that must hold for
every generated case. Use the existing generator or enumerate a small
domain deterministically. Construct related fields together (fraction
length within scale). Generate invalid cases separately. Check that cases
actually ran and include boundary values and mixed scripts.

- A constant output passes idempotence. Also verify the exact canonical
  ID from independently chosen digit values, keeping zeros and separators.
- Build decimal text by inserting a separator into known minor-unit digits.
  Parsing must recover those units exactly, even beyond safe JS integers.
  For lossy search folding, check the canonical key and its stability
  under the same options. Original spelling cannot always be recovered.

On failure, replay the input (include seed and path if available), then
shrink while preserving the domain and failure. Check the generator and
the rule against the contract before attributing a bug. Keep a minimal
confirmed example and rerun the property. Report the tested bounds.

### Fuzz testing localized inputs

Vary the input while keeping the implementation fixed. Start with a small
corpus of fictional examples and verify their expected results first.
For a bounded local run, insert, remove or repeat one token at a time.
Deduplicate inputs and record the budget and number actually exercised.
Describe deterministic enumeration accurately. Claim coverage guidance
only when execution feedback guided the next inputs.

Classify each edit against the contract. A second decimal mark is invalid
in the strict fixture, while deleting a digit may yield a valid new amount
and surrounding whitespace may be trimmed. Check exact valid results and
specific expected rejections. Never swallow unrelated exceptions. Separate
silent coercion, unexpected errors and timeouts from ordinary rejection.
Replay with the seed text, position and Unicode code point, then minimize
and retain a synthetic regression case per distinct confirmed failure.

### Mutation testing for critical logic

Prefer the project's configured runner and scoring rules when available.
Otherwise select a small, reproducible set of manual changes in one module.
Include boundary shifts (drop Arabic ٩ from the digit range) and swapped
conditions (use the letter-folding flag for ZWNJ folding). Exercise mixed
flag settings because both-on and both-off cases hide that substitution.

Record each change once, even if several tests fail. Separate detected,
surviving, uncovered, equivalent and inconclusive changes. For a manual
sample, report detected / (detected + confirmed non-equivalent survivors)
with all exclusions listed. If the denominator is zero, report no rate.
Show the same sample before and after. Keep this local measure separate
from tool scores and line coverage. Use only project-defined thresholds.
Prioritize survivors by user impact and add a distinguishing input with
an expected result derived from the contract.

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

## Cross-surface release review

Build the actual package first. Record its version and digest. Run each critical
scenario on the extracted copy, including rejected and interrupted paths. A
source test, an example, a generated answer and an installation check prove
different things. Track missing evidence separately from failure.

- For persisted or role-sensitive state, cover account and branch switches in
  the same tab, a cold restart, revoked access, an old response arriving last,
  and a return to the original account. Recheck focus and unsent edits.
- For bulk selection and finance, preserve stable row IDs and explicit exclusions.
  Reconcile source, screen, printable record and spreadsheet after correction.
  Check cached as well as formula totals. Reopen the result independently.
- For timing or visual claims, keep scope, viewport, font, dataset and user
  preference fixed. Record sample count, median, slow tail, device and limits.
  Recheck focus and reading order after cancel, reverse, reload and resize.
- Separate a test that was never discovered from a skipped one. Count first-run
  failures separately from retries. For a meaningful regression, preserve the
  failing input and show the same check passing after repair.

## Transition safeguards

Check the matching transition and its reverse. Include these checks in the answer when relevant.

- Pause/resume consumes remaining scheduled minutes across short shifts and holidays. Keep earlier SLA breaches in history. For personal flags switch A → B → A within and across company/branch and verify isolation and restoration.
- A handoff needs a traceable receipt tied to the submitted revision. If delivery is unknown, show who reconciles it before retry.
- During IME composition preserve focus and raw text. Suppress intermediate searches and shortcuts, deduplicate the final input, reset composing state and stale selection on reopen.
- Cancel returns focus to the enabled opener. After commit choose a stable next target if the opener becomes disabled. Announce once.
- Reverse interrupted motion from current progress. Test open/close/reopen separately in RTL and LTR, including focus and backdrop cleanup. Check real-device keyboard and safe-area behavior separately from emulation.
- Across a counter digit boundary, track intermediate button geometry and focus with font and data delayed separately. Preserve the full count at zoom.
