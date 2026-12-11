# Operational UI handoff → RTL Vibe UI: coverage and integration map

**Status: proposed skill extension for review; not a new tagged release.**

This matrix compares a **user-supplied, source-level ERP UI handoff** with the public RTL Vibe UI repository at base commit e22bfa4 (main, before this change). The handoff itself distinguished code inspection, design intent, simulated tests, deployment and live acceptance. We have **not** independently inspected the ERP source repository or verified its deployment. Do not treat its component filenames, examples, or file counts as live-product proof.

The integration goal is **portable interaction patterns** for fictional admin/workflow interfaces. Do not transplant ERP-specific accounting, tax, inventory, customer, personnel, or payment behavior, private assets, credentials, or domain source code.

## Decision key

- **Existing:** core rule was already explicit; augment with an operational acceptance edge case rather than duplicate it.
- **Partial:** existing guidance covers the UI foundation but lacks lifecycle, data or failure-contract detail.
- **Gap:** the operational contract had no substantive reusable specification.
- **Integration:** documentation/specification changes proposed; a written scenario is not a passed test. The status column measures **baseline coverage**, not implementation or production completion.

## Capability-to-destination matrix

| # | Transferable capability | Baseline | Primary destination / action | Example | Acceptance |
| --- | --- | --- | --- | --- | --- |
| 01 | Document language, semantic DOM, mixed bidi, isolated Latin IDs and non-mirrored logos | Existing | 01-foundations; cross-contract in 08 §2 | Persian item name + model code + parentheses + zero-prefixed ID | OP-02; copy/paste unchanged |
| 02 | Persian font fallback, semantic theme/status, light/dark/system, accent restraint and text scaling | Partial | 02-typography, 03-color-and-tokens; 08 §12 | Long Persian header with Latin badge in two themes | OP-01 plus contrast/zoom |
| 03 | Persian/Arabic/ASCII digits, exact decimal scale, distinct zero/missing, code leading zeros | Partial | 02-typography; 08 §3; optional fixture unit tests | Code 00072, fictional amount with declared scale | OP-05 |
| 04 | Search key normalization for yeh/kaf/ZWNJ without mutating original values | Partial | 02-typography; 08 §2; optional fixture unit tests | Product name and Latin SKU search | OP-02 |
| 05 | Optional Persian calendar picker, date-only vs instant, time zone and leap/month boundaries | Gap for picker; partial for formatting | 02-typography; 08 §4 | Fictional date-only and instant | OP-03, OP-06 |
| 06 | Operational shell, grouped nav, role landing, scope and sync indicators | Partial | 04-components; 08 §1 | Two fictional workspace scopes | OP-01 |
| 07 | Semantic tables, mobile cards/scroll, paging/sort/filter, row identity/version and stale states | Partial | 04-components; 08 §5 | Long-name catalog, last-column row action | OP-02, OP-07 |
| 08 | Multi-tab forms, inline validation, hidden-tab focus and draft preservation | Partial | 04-components, 06-accessibility; 08 §6 | Hidden invalid field while submitting from another tab | OP-03 |
| 09 | Modal name/code selector, nested lifecycle, paginated results, focus and cancel | Gap for lifecycle | 04-components, 06-accessibility; 08 §6–7 | Two picker openings with late previous result | OP-03, OP-07 |
| 10 | Loading, empty, error, success, offline, stale, disabled and traceable conflict | Partial | 03-color-and-tokens, 04-components; 08 §8–9 | Retryable network error vs missing prerequisite | OP-04–06 |
| 11 | Progressive disclosure and explicit guarded decisions | Partial | 04-components, 06-accessibility; 08 §9 | Review queue details and cancel confirmation | OP-04 |
| 12 | Request lifetime, view epoch, scope invalidation, late callbacks and stable row IDs | Gap | 08 §7; test-only deterministic helper | A resolves after scope switched to B | OP-07 |
| 13 | Offline local/queue/server/domain stages, uncertain outcomes and idempotent retry contract | Gap | 08 §8; test-only command fixture | Offline draft with same-ID retry | OP-05, OP-07 |
| 14 | Image/evidence loading slot, thumbnail, preview, cancel, expiry and upload ownership | Gap | 04-components; 08 §10 | Slow/missing fictional product photo | OP-02 plus image-specific checks |
| 15 | Period-scoped reports, export/print preview, cancellation and invalidated results | Gap | 04-components; 08 §11 | Late period A after changing to B | OP-06 |
| 16 | RTL motion, focus return, keyboard, reduced motion, visible focus under sticky UI | Existing, expand cases | 05-motion, 06-accessibility; 08 §12 | Inline-start drawer; fixed header at zoom | OP-01, OP-03 |
| 17 | Server-owned role, permission, scope and lifecycle vs UI-visible labels | Gap for operational boundary | 01-foundations; 08 §0–1, §9, §13 | Allowed vs blocked approval fixtures | OP-04 |
| 18 | Source-level, unit, mocked browser, integration, manual and live evidence separation | Partial | 07-checklist; 08 §14; 09 report row | Fixture → expected → observed → environment → NOT RUN | OP-01–07 |

## ERP feature families → generic example surfaces (no ERP source copied)

| Source family reported in handoff | Safe public skill abstraction | Best example/scenario |
| --- | --- | --- |
| Home, navigation and display preferences | Stateful app shell with context and theme | OP-01 |
| Organization and fiscal hierarchy | Hierarchical selector with scope/parent and blocked state | OP-01 / OP-03 |
| People, contacts, roles, addresses | Directory plus authorized picker and versioned record | OP-02 / OP-03 |
| Catalog, media, inventory, bulk paste | Searchable table, image slot, input preview and exact units | OP-02 / OP-05 |
| Purchase drafts and receiving | Multi-line editable draft and conflict handling | OP-05 |
| Sales, field orders and office review | Queue with visible prerequisites and guarded decisions | OP-04 |
| Distribution/driver delivery and evidence | Offline workflow and fictional file evidence | OP-05 / OP-07 |
| Treasury and payments | Precise units, states and explicit authorization; no payment logic | OP-05 |
| Accounting and reporting | Period-scoped read-only report, zero vs missing | OP-06 |
| Market acquisition | Draft preservation, photo picker and address selection | OP-03 / OP-02 |
| Devices, notices and consent | Accessible statuses, scope, permission and evidence handling | OP-01 / OP-04 |
| Cross-cutting session, sync and diagnostics | Request ownership, safe recovery and traceable errors | OP-07 |

## Proposed implementation phases

1. **Foundation integration (this review branch):** retain original seven guides, add 08 operational contracts and 09 acceptance scenarios, route via SKILL.md, extend the checklist, and log changes as Unreleased. No changes to the demo UI, production API, design tokens, existing screenshots or release/tag.
2. **Focused fixture tests:** independent mock-level proof for search digits/ID, exact decimal representation, stale request guards and command retry identity. Report precise executed unit cases; this is **not** an ERP integration test.
3. **Selected browser fixtures (implemented):** the separate operational and recovery labs cover selected cases across OP-01–07 without crowding demo.html. CI #40 passed 36 Chromium cases at d922dd7, including 18 existing demo cases, 10 operational cases and 8 recovery cases. This is mock-level evidence; full scenario coverage is not implied.
4. **Future host acceptance:** verify real framework/API permissions, durable offline persistence and recovery, full calendar keyboard/assistive-technology behavior, and manual screen-reader/zoom verification in the consuming product. Only then make environment-specific claims.

These are gates, not a declaration that all phases have been executed.

## Public publishing and evidence guardrails

- Use fictional names, codes, photos, amounts and scopes; never reuse operational screenshots, actual ERP routes, live identifiers or user data.
- Prefer standards and generic behavior over copying any third-party UI component implementation. Check the original license before reusing code or assets from external sources.
- Do not require shadcn, Tailwind, Vite, MCP, a given map provider, a calendar library or financial framework. State any implementation-dependent choice as conditional.
- Do not rewrite the public demo or replace the existing branding merely because an ERP design used another visual system.
- Never equate a source module's presence, an intended behavior, a test file count, a mock success, or a passing documentation CI job with verified production behavior.
- Keep the current v1.0.1 release intact; decide future version and scope separately after review and tests.

**Owner review questions:** Does each added rule preserve the host data/domain contract? Is there a reproducible fixture? Is the claim backed by a matching test level? Are the design and licensing boundaries respected?

## Selected executable browser coverage (review branch)

The independent operational lab now provides a multi-tab draft, a modal picker, two fictional scope contexts, an asynchronous paged directory, deterministic response controls and stable simulated image slots. The new Playwright file is browser-check/tests/operational-lab.spec.mjs. Its ten cases target subsets of OP-01/02/03/07; the complete seven scenario specifications remain broader than this fixture. Actual results are recorded by CI, not inferred from source presence.

| Added executable example | Selected checks | Still outside this fixture |
| --- | --- | --- |
| Multi-tab draft / picker | Hidden-tab error focus, Escape and cancel without mock writes, notes and selection, paging, closed-instance rejection | Calendar picker, server validation and persistence |
| Scope and request lifetime | Separate in-memory drafts, old scope/page/query rejection, obsolete row action rejected | Live authorization, durable offline state and server concurrency |
| Responsive catalog | Mixed code/search, zero/missing, sorting, paging, refresh failure, 320/400px overflow, image dimensions and retained focus | Real image upload, touch-device/screen-reader manual verification |

## Recovery companion: selected additional executable cases

| Scenario | Example / assertion | Remaining host responsibilities |
| --- | --- | --- |
| OP-03 | Persian date-only, keyboard, leap boundary, month invalidation | Product calendar policy, full keyboard/APG and assistive-tech review |
| OP-04 | Mock role, prerequisite and explicit confirmation/cancel | Server permission and record-version enforcement |
| OP-05 / OP-07 | Memory-only local/queue/uncertain/accepted/complete, immutable retry, scope separation | Durable encrypted storage, actual connectivity, API idempotency |
| Evidence | Synthetic image selection/removal, cancel and scope separation | File validation, actual upload lifetime, access policy |
| OP-06 | Delayed period and closed-dialog response rejection, zero vs missing, error and CSV | Authorized server export, printable/PDF layout and real report job cancellation |

Executable companions cover selected cases across all seven OP scenario families, not every step or environment. Unit and browser evidence must be verified against the current commit.


## Final audit hardening

The review branch now adds regression cases for scope-owned review decisions (including A → B → A), detached queue actions and focus after list replacement, calendar keyboard movement across month/year boundaries, and separate date and command drafts. These cases are pending evidence from the CI run for the exact updated head; earlier CI #40 does not validate these changes. The labs remain in-memory teaching examples. Manual assistive-technology testing, real host integration, durable storage, upload and print/PDF are NOT RUN.
