# Checklist — RTL Vibe UI release and review quality gates

<!-- cue:live -->
Protect unsaved data. Inspect the current state and accessibility tree locally without reload, submission, recording or upload. Verify visible focus clear of sticky bars. Reproduce separately with synthetic data before running a reloading audit.

> RTL Vibe UI · Reference 07 · Review and release checks
>
> Scope: PR review, CI validation, RTL/LTR verification, premium visual quality, accessibility, performance, and evidence-based release decisions.

This is the operational acceptance checklist for the skill entrypoint and references `01-foundations.md` through `06-accessibility.md`. It is written for both developers and AI agents. **Check a box only when the named verification was actually performed**; an unexecuted test is not a pass. Mark inapplicable items `N/A` with a reason.

The checklist consolidates these references: `01-foundations.md` (language/bidi/layout), `02-typography.md` (text/data), `03-color-and-tokens.md` (themes), `04-components.md` (interaction contracts), `05-motion.md` (transitions), and `06-accessibility.md` (WCAG/keyboard).

The repository's existing `demo.html` is the visual reference for its own brand: retain its considered hierarchy, layered surfaces, Persian-inspired accents, and polished dashboard composition. Those choices are **optional for other products**. RTL correctness is independent of a particular color palette or visual style.

## 1. How to use this checklist

Choose the review scope before using any gate:

| Scope | Required evidence | Example |
|---|---|---|
| Documentation / skill-only patch | Skill structure, links, code examples, existing CI results | Updating `references/02-typography.md` |
| CSS / token patch | Above plus computed styles, both themes and relevant viewports | Updating semantic surfaces |
| Interactive component patch | Above plus keyboard, focus, state, RTL/LTR, accessibility review | Repairing a drawer or tab component |
| Release candidate | All applicable checks, integration tests, known limitations, supported browser matrix | Preparing a release tag |

Use three result states: **PASS**, **FAIL**, and **NOT RUN / N/A**. Never hide `NOT RUN` inside `PASS`; **N/A** requires a reason.

Automated checks cover only part of usability and accessibility. Review static diagnostics against the task and actual rendered behavior.

### 1.1 Web quality audits

<!-- cue:delivery -->
Separate static build evidence, actual HTTP responses and browser interactions. Classify missing prerequisites as NOT RUN separately from product failures. Rerun on the same build, route, state, scope, profile and settings after restoring the missing tool.

Match the audit target to the claim before interpreting a clean report.

| Target | Evidence available | Further check |
| --- | --- | --- |
| Built files | Generated markup, asset references and manifest contents | Inspect real responses for served headers and redirects. A manifest alone cannot confirm installation. |
| Served URL | Final route, response status, headers and resource delivery in that environment | Confirm the expected page actually rendered. A login page or loading shell can return 200. |
| Interactive browser | Rendered language, direction, accessible controls and exercised states | Check an identifying element and the expected data or explicit empty state. A local intercepted response cannot verify deployment settings. |

When using webhint, inspect the project's local package, scripts and
`.hintrc`. Record the command, version, configuration, connector, build and
sanitized target. Check required browser availability. A failed launch,
unexpected redirect or missing readiness signal leaves the intended check
unmeasured. Report the blocker separately from product findings. Retain
valid results for the surface actually inspected. A file-only fallback has
narrower coverage. Re-run the same target and rule set after correction.
Keep results for delivery, markup, accessibility, performance and PWA
separate. Use the project's language linters for source-level checks.

Choose a representative route, locale, access level and user action. Record
the initial state before investigating the code. For a live draft or a
transient error, inspect the current view without navigation, submission or
reload. For validation errors, compare the focused field's visible position
with its name, invalid state and error description in the accessibility tree.
Reproduce destructive or reload-dependent checks on a disposable
fixture. Keep private routes, form values and unredacted traces out of
external audit services and reports.

| Question | Evidence to collect | Retest |
| --- | --- | --- |
| What moved or stalled? | In a local trace, locate the affected element and event. For example, compare the bounds of an Arabic label and its adjacent action during font loading. Check failed requests and console errors around that event. | Replay the same interaction. Confirm the suspected cause with a controlled change before attributing the delay or shift. |
| Can a user or assistant operate the control? | Compare the visible label, role, accessible name, focus and exposed state before and after keyboard activation. Check the rendered accessibility tree, including overlays. | Open and close in each supported direction. Verify state changes and focus restoration even if an automated score is high. |
| Is a public page described accurately? | For pages intended for discovery, compare rendered language, title, description, main heading and link destinations with the selected locale. Inspect canonical and language links against the product's URL policy where applicable. | Check direct entry and in-app locale switching separately. Skip indexing advice for private screens. Semantics and scores cannot establish ranking or assistant visibility. |

For a before/after comparison record build, route, state, locale, viewport,
device profile, throttling, cache and measurement method. Hold conditions
constant except for the change under test. Repeat variable runs and report
the spread. If conditions differ, report individual observations and the
missing comparison. For field data label URL or origin, time window, device
segment and percentile. Origin-wide data cannot establish a route's result.

In Verification, connect each finding to its evidence source, affected
task and repeatable check. Distinguish reported symptoms, direct observations
and code hypotheses. If only source is available, name the missing runtime
observation. Keep untested categories explicit within the requested scope.

## 2. Copy-ready Pull Request checklist

Paste this section into an applicable PR or adapt it for `.github/pull_request_template.md`. Do not overwrite an existing project-specific template without review.

```markdown
## RTL Vibe UI — PR quality checklist

### Scope and evidence
- [ ] Scope, framework/version, supported locales, affected files and risk level are listed.
- [ ] Changes preserve existing component APIs, content and visual identity unless explicitly requested.
- [ ] Before/after screenshots or recordings are attached for visual/interactive changes.
- [ ] Tests actually run are listed with commands, environment and results; unrun tests are explicitly marked.

### Language and bidirectional text
- [ ] The applicable page/root has correct `lang` and base `dir` (for example `fa` + `rtl`).
- [ ] Embedded Latin, user-generated and unknown-direction strings are isolated where appropriate (`bdi`, `dir="auto"`, or scoped `dir="ltr"`).
- [ ] Email, URL, phone, currency, dates, codes and identifiers use a documented locale/direction policy.
- [ ] Persian/Arabic sample strings, mixed punctuation, ZWNJ, long words and diacritics have been reviewed.

### Direction-aware layout
- [ ] Semantic start/end relationships use logical CSS or verified framework equivalents.
- [ ] Physical coordinates are intentional where retained (maps, graphics, fixed geometry, etc.).
- [ ] Logical border-radius classes and directional transforms were checked against the framework version.
- [ ] DOM reading order and keyboard order remain meaningful; CSS `order` and `row-reverse` do not disguise a broken sequence.
- [ ] Horizontal overflow is controlled; data tables may scroll within an accessible named region where needed.

### Visual design and design tokens
- [ ] Typography hierarchy, spacing rhythm, surface elevation and alignment match the product's design language.
- [ ] Semantic tokens are used instead of unexplained hard-coded colors in components.
- [ ] Light and dark themes, as applicable, retain contrast and visible state distinctions.
- [ ] Empty, loading, error, success, disabled, hover, pressed and focus states are designed as applicable.
- [ ] No accidental visual regression occurred in the existing demo or core UI screens.

### Components and interaction
- [ ] Navigation, breadcrumbs, drawers, dialogs, forms, tabs, menus and tables have correct semantics and behavior where applicable.
- [ ] Modal interactions include focus handling, Escape behavior, background isolation and focus return.
- [ ] Tabs expose accessible names and selection states, with documented keyboard behavior.
- [ ] Feedback remains understandable without relying solely on color, motion or an icon.
- [ ] Gestures have an accessible non-gesture alternative where required.

### Accessibility
- [ ] Keyboard-only navigation, visible focus and logical order have been manually reviewed.
- [ ] Form labels, descriptions, errors and live updates are programmatically associated where needed.
- [ ] Text and important non-text contrast were measured against the applicable WCAG 2.2 AA criteria.
- [ ] Pointer targets satisfy 2.5.8 (24 × 24 CSS px or documented exceptions); larger targets are a preferred design choice.
- [ ] 200% text resize and 320 CSS px reflow were evaluated with applicable exceptions.
- [ ] `prefers-reduced-motion` and high-contrast/forced-colors behavior were checked if relevant.
- [ ] Screen-reader checks were completed for newly introduced complex widgets, or are documented as NOT RUN.

### Motion and performance
- [ ] Directional transitions were checked in RTL and LTR; CSS transforms do not assume automatic mirroring.
- [ ] Motion communicates state rather than delaying interaction; reduced-motion behavior retains essential feedback.
- [ ] Font loading, image sizing and transitions do not introduce avoidable layout shift.
- [ ] Relevant performance evidence or the reason tests could not run is recorded.

### Release safety
- [ ] The diff includes only intended files; `git diff --check` has no whitespace errors.
- [ ] Build, lint, unit, integration and visual tests are run *where configured*; results are recorded.
- [ ] Public claims (WCAG compliance, browser support, performance, tested status) match collected evidence.
- [ ] Open defects, exceptions, and follow-up work are documented before merge.
```

**When this PR changes only documentation:** mark browser interaction, screenshots, and runtime performance `N/A — docs only` instead of checking them as passed. Code snippets still need syntax and applicability checks.

## 3. CI: what can be checked automatically

A CI gate must execute available tests and fail correctly when they fail. Do not treat a command's absence, failure to install dependencies, or a skipped test as success.

| Gate | Suggested implementation | Can CI prove it alone? |
|---|---|---|
| Skill metadata and file presence | Skill validator; filesystem and YAML checks | Structure only |
| Markdown links / fences | Markdown linter + local-link check | Mostly; remote links may be flaky |
| HTML and component code | Project build, ESLint/TypeScript, HTML validation | Syntax and selected rules |
| CSS and design tokens | Stylelint, PostCSS/Tailwind build, token tests | Syntax and selected semantic checks |
| Accessibility smoke tests | axe-core / Playwright | Selected rules, **not full conformance** |
| Keyboard and modal behavior | Browser interaction tests | Specified interaction paths |
| RTL/LTR screenshots | Playwright snapshot tests | Selected viewports/states |
| Contrast values | Tested semantic token pair script | Defined pairs, not every rendered pixel |
| Performance | Lighthouse CI / lab profile | Lab conditions only |
| Audit script | Repository CI runs `--check` on skill assets | Errors block this check. Warnings require review. |

### 3.1 Minimal reliable local preflight

Run from the repository root. The commands below validate Git state only; they do **not** replace project tests:

```bash
git branch --show-current
git status --short
git diff --check
git diff --stat
```

After staging files, use `git diff --cached --check` and `git diff --cached --stat` to check the staged patch. `git diff --check` does not verify Markdown semantics, functional correctness, or accessibility.

### 3.2 Do not enable a broken audit as a release gate

The repository-level `scripts/audit-rtl.mjs` is optional in standalone installs. Check exit codes and false positives against fixtures when changing its rules. Never run `--fix` automatically on user files.

A future acceptance fixture set should cover:

- CSS rules with only `left`, only `right`, both, and deliberate physical positioning.
- Logical corner mappings in supported Tailwind versions.
- Mixed `dir="rtl"` and `dir="ltr"` subtrees.
- CSS in JS, conditional classes, arbitrary Tailwind values, and unrelated strings.
- Clean input, error input, skipped files, and unreadable files.
- `--fix` dry-run/diff, idempotency, and exit codes before/after repair.

Do **not** run auto-fix on a user's repository without a reviewable backup/diff and explicit authorization.

### 3.3 CI completion criteria

- Required jobs have been triggered for the **current** commit SHA.
- Each required job is green; no required job was silently skipped.
- Dependencies and runtime versions are pinned or constrained deliberately.
- Tool warnings are reviewed for relevance; warnings are not automatically failures.
- The CI run URL and SHA are recorded in the PR.
- CI claims are scoped to checks that actually ran.

## 4. Manual RTL/LTR and responsive test matrix

Use representative *real content* as well as intentionally difficult test strings. Evaluate both directions when the component claims bidirectional support.

| Case | RTL (`fa` / `ar`) | LTR (`en`) | Evidence |
|---|---|---|---|
| Dashboard shell / sidebar | Start/end edges, hierarchy | Mirrored layout if supported | Screenshots + DOM/keyboard check |
| Mobile navigation / drawer | Open, close, focus, backdrop | Equivalent behavior | Keyboard/video |
| Dialog and popover | Focus, Escape, anchor alignment | Same | Browser interactions |
| Tabs / pagination | Arrows, focus, active panel | Same | Keyboard assertions |
| Forms and validation | Labels, messages, mixed inputs | Same | Manual + automation |
| Table and chart | Number direction, overflow, labels | Same | Responsive screenshots |
| Toast and alerts | Placement, announcements | Same | Visual + assistive-technology review |
| Motion and gestures | Start/end geometry | Matching semantics | Reduced-motion comparison |

Recommended viewport coverage **as a testing starting point**, not a claim of universal device support:

| Width | Intent |
|---|---|
| 320 CSS px | Reflow stress test, subject to WCAG exceptions |
| 375–390 CSS px | Common narrow mobile layouts |
| 768 CSS px | Tablet / intermediate layout |
| 1024 CSS px | Compact desktop |
| 1440 CSS px | Wide dashboard layout |

Additionally check the applicable 200% text resize behavior, effective 400% zoom/reflow, landscape orientation, large user fonts, and browser zoom where relevant. WCAG 1.4.10 does **not** prohibit all horizontal scrolling in intrinsically two-dimensional content such as complex data tables; assess exceptions rather than concealing data.

### 4.1 Field boundary checks

Trace the displayed value from its source through formatting to the actual
cell or control. Record optionality, known bounds and what must remain
distinguishable. A stress string tests layout. It cannot establish a new
validation limit. Start with one ordinary record, change one field at a time,
then combine the longest relevant values in adjacent records.

| Field | Synthetic variation | What to preserve |
| --- | --- | --- |
| Name or avatar | «ژ», «مُؤسّسهٔ پژوهش‌های بین‌رشته‌ای», an absent optional name, a joined emoji | Allow wrapping and marks above the line. If deriving initials, use whole grapheme clusters and a meaningful fallback. |
| Contact or code | A long unbroken mailbox at example.test, two codes ending in -A and -B | Preserve exact copy and distinguish the suffixes. Isolate direction. For shortened secondary text provide full access by keyboard and touch. |
| Quantity, amount or date | Zero, unavailable, largest supported precision and a negative value only if valid | Keep signs, dates, precision and units intact. Never round for layout. Omit orphan punctuation around missing optional fields. |
| Collection | Empty, filtered empty, one, page size minus one, full page and one extra record | Verify the last single row and its action after paging. Keep missing and broken images distinct where relevant. |

Use the existing local test harness with synthetic records. Simulate large
totals with bounded pages. Keep fixtures out of customer APIs, persistent
storage and offline queues. Avoid adding production switches for test data.

Measure the component's available width as well as the viewport. A wide
screen can contain a narrow panel. Check local clipping even if document
overflow is zero. Inspect flex minimums and grid tracks before trying
`min-inline-size: 0` or `minmax(0, 1fr)` on the flexible item. Protect the
action from shrinking. Verify it by keyboard and pointer against the correct
record, including inside an intentional table scroll region. Repeat with
ordinary data and enlarged text. Record the field, safe sample, container
width, state and observed effect alongside the retest.

### 4.2 Mobile browser and installed PWA

<!-- cue:touch -->
Show reversible pressed feedback immediately on contact. Commit only on deliberate activation (native click), never on pointerdown. On cancel or scroll clear feedback without a write. Test exactly one activation each with Enter, Space and touch. Check ancestor touch-action, horizontal and vertical pan and pinch zoom.

<!-- cue:keyboard -->
Keep zoom enabled. Give each physical safe-area edge one owner. Check focus, scrolling and submit visibility with soft keyboard open and closed, portrait and landscape. Report emulator results separately from actual device, browser and installed PWA tests, explicitly marking hardware not tested.

Try the [offline responsive lab](../examples/responsive-lab.html) for a
Persian purchase loop. For a real review use the product's own content.

- **Choose the layout by task.** Rank essential decision data, primary
  actions, supporting details, rare tools and decoration. Preserve aligned
  rows, identities and units for comparison (local scrolling if needed).
  A record task can use stacked cards. Collapse a split view to list/detail
  with Back restoring the query, selection, scroll and focus. A short picker
  can become a bottom sheet with explicit close. Give a long form a full
  scrolling page. Keep one state owner through resizing and rotation.
- **Find the failing boundary.** Resize the actual parent, including a
  tablet split pane. Sweep for overflow, clipping, overlapping controls
  and unreadable measures. Refine around each change and retest immediately
  below, at and above it. Prefer container queries for reused blocks.
  Bound fluid type with scalable units. Repeat with 200% text, Persian
  joining and ZWNJ, mixed codes, long amounts with units and both directions.
- **Prove completion.** Search, filter, inspect, edit, rotate during entry,
  go back, verify the exact item and total, submit once in a fixture and
  confirm the receipt. Repeat with interrupted connectivity where supported.
  Record viewport, container, input, failure and recovery. A thumb map is
  approximate. Try both hands and actual touch. A local 44px warning is a
  review prompt. Never average away a covered action, lost data or wrong
  total. Simulated insets and keyboards need confirmation on real hardware.

Reproduce the reported symptom in its actual container. Inspect the viewport
meta tag, ancestor styles and existing layout tokens before changing defaults.

- **A bottom action disappears.** Compare browser controls expanded and
  collapsed, then focus the last field and open and dismiss the keyboard.
  Check the visible viewport, scroll owner, error text and action together.
  A dynamic viewport height alone cannot guarantee keyboard clearance.
  Let the form scroll or return its action to normal flow when covered.
  Preserve the user's zoom. Check input font size and focus zoom on iOS.
  Choose `inputmode` and `enterkeyhint` for the expected entry and next
  step without changing the stored value, precision or submission rules.
- **Edge spacing looks wrong.** Check `viewport-fit`, effective safe-area
  insets and existing padding in both landscape orientations. Assign each
  inset to one layout owner. Keep physical left and right insets on their
  physical edges when RTL changes inline start. Compare installed and tab
  modes, including manifest and browser theme colors under an app override.
- **A table stops panning.** Inspect `touch-action` on the target and its
  ancestors. Preserve browser horizontal scrolling and pinch zoom. A vertical
  pan restriction used by a custom swipe handler can block a native table.
  Scope scroll containment to the affected region. Verify the last column
  is reachable and identifiers, addresses and errors remain selectable.
- **A tap sticks or fires twice.** Test touch followed by mouse on hybrid
  hardware. Gate hover effects on hover capability. Keep press feedback and
  keyboard focus visible. Use pointer down for feedback only. Commit through
  the native control's activation path. Test a cancelled press, a scroll
  starting on a control, a tap and keyboard activation with a mock counter.
  Expect zero effects on cancellation or scroll and one per activation.
  Keep permission and duplicate-submit protections intact.

Use synthetic local fixtures. Report emulated viewport and input separately
from physical device checks. List untested keyboard, zoom, browser chrome,
orientation, Safari and installed-mode behavior relevant to the symptom.

## 5. Visual acceptance: premium without unnecessary decoration

For new layouts or UX reviews, use the [task-based design guide](10-design-intelligence.md).

- [ ] Identify the primary task from the first view and trace one failure through recovery.
- [ ] Check whether users can compare the necessary values at narrow widths. A page without horizontal overflow can still hide key columns inside a scroll region.
- [ ] Tie each visual finding to an affected task, a location and an observable retest. Separate static predictions from observed behavior.

### 5.1 Preserve visual DNA

- [ ] If modifying the existing `demo.html`, retain its overall aesthetic unless a deliberate redesign is approved.
- [ ] Keep the dashboard's clear information hierarchy; never trade readability for decorative effects.
- [ ] Use consistent semantic surfaces, borders, radii, shadows and accent colors across components.
- [ ] Preserve distinctive Persian-inspired brand accents where they belong; do not force them into unrelated products.
- [ ] Typography scale supports scanning: page title, section heading, metric, label, body, helper/error text.
- [ ] Icons share size and stroke rhythm; directional icons mirror only when their *meaning* requires it.
- [ ] Cards and empty states have intentional density rather than unexplained blank space.
- [ ] Animation creates continuity and feedback; do not add movement simply to make the interface look active.

### 5.2 Required state coverage when a component changes

| State | Inspect |
|---|---|
| Default | Alignment, readability, contrast |
| Hover | Appropriate pointer feedback, not the only cue |
| Focus-visible | Clear keyboard focus against surrounding surface |
| Active/selected | Semantic state and visible differentiation |
| Loading | Progress communicated, layout remains stable |
| Empty | Helpful next action, no misleading placeholder data |
| Error | Clear cause/recovery, not just red decoration |
| Disabled | Semantics and appearance agree |
| Dark mode | Text, borders, icons, feedback and focus remain legible |
| Reduced motion | Content and state remain usable without animated travel |

For review, capture matching before/after states at the **same** viewport, scale, theme, locale and data. A screenshot diff reveals visual changes; it does not establish whether those changes are good or accessible.

### 5.1 Playwright visual regression

Choose the assertion that answers the question. A saved screenshot alone
documents a state. For changes between builds, prefer Playwright's
`expect(locator).toHaveScreenshot(...)` against a reviewed reference. Use
a component crop for local issues and a page view for displacement or
overflow outside the crop. Reuse an existing project comparator when needed.

Without a reviewed reference, test a reversible interaction within one run.
For example, assert the selected period and row count for 7 → 30 → 7 days.
Confirm the middle capture differs and the last matches the first. Keep
all three on failure. This detects a failure to restore the state, but a
defect present in both endpoints can still pass.

1. Use isolated synthetic data and a fresh context. Match OS, browser build,
   headless mode, installed fonts, viewport, scale, locale, time zone, theme
   and direction. Include the relevant dimensions and state in artifact names.
2. Wait for the intended content, selected control, decoded images and
   actual Persian or Arabic font face. Check that the face loaded. Avoid
   fixed sleeps. Freeze changing dates or timers in fixtures. Disable motion
   for settled views and test transitions separately (§7.1).
3. Mask only unavoidable volatile content outside the assertion. Keep
   distinguishing code suffixes, units, validation messages, focus indicators
   and directional icons visible. Check keyboard behavior independently.
4. Inspect expected, actual and diff together. Reproduce in the reference
   environment. Separate unstable rendering, outdated references, intentional
   changes and regressions. Resolve instability before adjusting a tolerance.
   Document why a tolerance still catches the smallest meaningful defect.
5. Keep missing or changed baselines visible in pull requests. Preserve safe
   failure artifacts, report and trace. Never auto-approve replacements in CI.
   Generate candidates in the comparison environment and review the affected
   states before accepting a scoped update. Report untested engines and themes.

## 6. Accessibility acceptance: exact standards, not invented rules

**Default target:** WCAG 2.2 Level AA where specified by the product. Design preferences are distinct from normative success criteria.

| Test | Standard or status | Verification |
|---|---|---|
| Main page language | 3.1.1 (A) | Inspect `lang` |
| Language of foreign passages | 3.1.2 (AA), with exceptions | Inspect mixed-language content |
| Meaningful reading sequence | 1.3.2 (A) | Read DOM order and assistive output |
| Focus order | 2.4.3 (A) | Keyboard traversal |
| Visible focus | 2.4.7 (AA) | Inspect focus-visible |
| Focus not fully obscured | 2.4.11 (AA) | Sticky headers, drawers, overlays |
| Normal text contrast | 1.4.3 (AA) | At least 4.5:1 unless exempt |
| Large text contrast | 1.4.3 (AA) | At least 3:1 for qualifying large text |
| Non-text contrast | 1.4.11 (AA) | At least 3:1 where applicable |
| Target size minimum | 2.5.8 (AA) | 24 × 24 CSS px or official exception |
| Target size enhanced | 2.5.5 (AAA) | 44 × 44 CSS px or official exception |
| Reflow | 1.4.10 (AA) | 320 CSS px equivalent with valid exceptions |
| Text resize | 1.4.4 (AA) | At least 200% without loss of content/function |
| Focus appearance enhanced | 2.4.13 (AAA) | Do not label this an AA requirement |

**Preferred product design, not a universal AA mandate:** generous 44 × 44 touch targets, comfortably visible focus indicators, sufficient row heights, and clear spacing. These preferences can improve usability while not substituting for the normative criteria.

Automation is insufficient for modal focus management, real reading order, screen-reader announcements, visual contrast under all states, or whether a UI is understandable. Include manual testing and document untested combinations.

## 7. Performance and technical stability

Performance checks must use a repeatable environment and distinguish field measurements from lab simulations.

- [ ] Fonts use deliberate preload / subset / `font-display` strategies appropriate for the product.
- [ ] Image dimensions or aspect ratios reserve layout space.
- [ ] Interaction feedback does not depend on lengthy decorative animation.
- [ ] Transforms/opacity are preferred for simple animations where appropriate, without hiding content from assistive technologies.
- [ ] Large tables and charts remain usable under constrained width and device capability.
- [ ] No avoidable JavaScript runtime errors or blocked critical interactions occur.
- [ ] Performance measurements include device/browser/network assumptions.

Useful **field performance targets** from Core Web Vitals are LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, typically evaluated at the 75th percentile. These are targets, **not results claimed for this project**. A single Lighthouse run is a lab measurement and cannot prove those field thresholds.

### 7.1 Diagnose Core Web Vitals

<!-- cue:shift -->
Unsupported layout-shift observation means CLS unknown. Separate moved elements from causes. Test fallback font, delay fonts alone, then data alone against a controlled baseline. Track intermediate geometry, pointer target, focus and full values. Reserve space without clipping and check heading legibility at zoom. Matching endpoints cannot rule out a transient jump.

Use §1.1 for measurement conditions. Start with the affected route, locale
and device. Use field data when available to prioritize the problem, then
replay it locally. With source alone, report a hypothesis and the missing
measurement. Choose the relevant branch below.

**LCP — when did the main content become visible?** Identify the actual
element for this viewport. A Persian heading may replace a desktop image
as the largest element on mobile. For an image, compare navigation to first
byte, delay until the image request, transfer duration and time from download
completion to paint. Investigate the longest avoidable interval. Check late
discovery or lazy loading before adding priority hints. If the image arrives
early, inspect blocking styles, scripts and hidden entrance states before
preloading. For text, trace font availability and content insertion. Retest
with the intended face and verify the resulting LCP element again.

**INP — where did the interaction wait?** Replay the exact key, tap or click
with realistic row counts and localized content. Inspect three intervals:

| Dominant interval | Inspect | Trial change |
| --- | --- | --- |
| Before callbacks | Work already occupying the main thread | Split or postpone unrelated startup tasks |
| During callbacks | Repeated filtering, sorting or parsing | Reuse computed values and defer nonessential work |
| After callbacks until the next paint | Invalidated styles, layout, paint and other tasks | Limit updates to affected rows and avoid alternating DOM writes and geometry reads |

Keep immediate feedback, keyboard focus, selection and reading order intact.
Repeat the action and check both the next frame and the final result. A fast
spinner can conceal slow completion. One slow click cannot establish field INP.

**CLS — what changed before the movement?** Inspect the largest unexpected
shift cluster, including late updates after load. Compare frames and the
geometry of preceding siblings and ancestors. Trace late inserts, media
dimensions and font swaps before changing the element that moved. For a
wrapping Arabic heading, compare fallback and final line breaks at the same
width. Test a closer fallback or measured font metrics with cold and warm
caches separately. Preserve full text at zoom. For media, reserve its actual
aspect ratio. Replay the sequence to verify the trigger and check for new
shifts elsewhere.

**Jumping controls and flicker.** Separate persistent overflow from movement.
In an isolated RTL fixture, delay data, fonts and media one at a time.
Track a stable record ID and its action during loading, refresh, validation
and recovery as applicable. Compare viewport rectangles and the hit target
at the original pointer location before, during and after the change. Sample
intermediate frames for a transform or a temporary jump that returns to the
same coordinates. Distinguish an intentional overlay from background drift.
Prioritize a possible wrong action even when the score looks good.

For a browser test, install a buffered layout-shift PerformanceObserver
before navigation where supported. Keep timestamps, values, hadRecentInput,
available source rectangles and synthetic labels. Report unsupported
observation as unmeasured. For a single visit, process entries in time
order. Set recent-input entries aside for a separate interaction review.
Start a new group when the gap from the previous eligible entry reaches
1000 ms or the elapsed time from the group's first entry reaches 5000 ms.
Use the largest group sum as the observed CLS estimate. Keep the grouping
across load and refresh even when reporting these phases separately.
See [CLS measurement](https://web.dev/articles/cls).

Try matching the loading placeholder to the final content or reserving
inline space for an expected count such as ۹۹ → ۱۰۰. Equal-width digits
alone cannot absorb an extra digit. Allow larger values and errors to wrap
or grow at zoom. Replay the same transitions at narrow and wide widths.
Report movement in CSS pixels and verify the target, focus, readable text
and enabled state throughout.

Report the local before/after evidence under equivalent conditions. Confirm
field changes separately once new visits cover the deployed version.

## 8. AI-agent acceptance contract

An agent using RTL Vibe UI should finish a change with the following concise report:

```markdown
### Scope
- Target: [screen/component], framework: [...], locales: [...]
- Design constraints: [existing brand/demo preserved, if applicable]

### Changes
- `path/to/file`: [what changed and why]

### Verification
| Check | Result | Evidence |
|---|---|---|
| Build | PASS / FAIL / NOT RUN | command, output or reason |
| RTL/LTR layout | PASS / FAIL / NOT RUN | viewport, locale and screenshot |
| Keyboard / focus | PASS / FAIL / NOT RUN | tested path |
| Accessibility | PASS / FAIL / NOT RUN | automated + manual scope |
| Visual regression | PASS / FAIL / NOT RUN | comparable screenshots |

### Remaining risks
- [known defect or untested scenario]

### Next action
- [smallest concrete follow-up]
```

Agents must **not** turn a review checklist into a false test report. If no browser, runtime, or source code was available, report static review only. If a sample is intentionally illustrative rather than drop-in runnable, label it.

## 9. Release decision and blockers

Do **not** mark the full skill `production-ready` solely because its Markdown passes CI or because its demo looks polished.

**Block release when:**

1. The skill entrypoint or required references are truncated, malformed, or link to missing files.
2. Install instructions point to a nonexistent repository or incompatible runtime.
3. A mandatory CI gate fails or returns false success.
4. An advertised copy-paste asset cannot parse or compile in its declared environment.
5. A critical component is inoperable by keyboard or has a demonstrated blocking accessibility regression.
6. Directional layout breaks a supported target locale in a core user journey.
7. The release notes omit known critical limitations or falsely claim tests ran.

**Allow a documented exception only when:** the limitation is not release-blocking for the stated scope, the owner approves the risk, a reproducible issue and mitigation are recorded, and public claims remain accurate.

Report the audit, token build and browser evidence separately for the actual candidate. A green metadata-validation job alone does not clear them.

## 10. Maintenance and evidence log

Update this checklist whenever `SKILL.md`, the component contract, or the target standards change. Link each release decision to its PR, commit SHA, CI run and manual-test evidence. Prefer a short, accurate report to a comprehensive checklist filled with unsupported ticks.

| Evidence item | Required detail |
|---|---|
| Source revision | Exact commit SHA and branch |
| Test environment | Browser, OS, Node/tool versions, framework version |
| Tested scope | Pages/components, languages, viewport/theme combinations |
| Automated results | Commands, pass/fail counts, CI URL |
| Manual results | Keyboard paths, assistive technology, recorded defects |
| Visual results | Same-state before/after screenshots |
| Remaining risks | Severity, owner, mitigation, follow-up issue |

## 11. Additional operational-workflow gate (conditional)

Use these checks for server-backed directories, scopes, forms, offline queues,
evidence uploads, review/approval flows, reports and related interfaces.
See [08 — operational contracts](08-operational-workflows.md) and
[09 — acceptance scenarios](09-operational-acceptance.md).
For a simple static RTL page mark them **N/A with reason** instead of forcing
an ERP-style lifecycle on it.

| Contract | Explicit review question | Best evidence |
| --- | --- | --- |
| Context and roles | Is the visible organization/workspace unambiguous? Does the server own authorization? | UI screenshot + integration, not CSS |
| Language and identity | Do mixed-script IDs, parentheses and leading zeros survive paste/copy? | Fixture unit + browser |
| Search key | Are yeh/kaf/ZWNJ transformations limited to the agreed search policy, leaving stored names intact? | Unit + browser |
| Amounts and units | Are scale, unit and zero/missing semantics explicit? Does math avoid formatted floating-point text? | Unit + host contract |
| Calendar | Is date-only separate from an instant? Are zone, invalid day, leap year and keyboard picker semantics tested? | Unit + browser |
| Lists | Are paging/sorting ownership, version conflicts, long cells and accessible final-column scroll correct? | Mock browser + integration |
| Forms and selectors | Does invalid submission reveal/focus the hidden field? Does Escape preserve draft and make zero writes? | Browser with write-call assertion |
| Response lifetime | Can a late request from an old scope, page, modal or row change the current view? | Deferred-promise browser test |
| Recoverability | Are locally saved, queued, server accepted, domain completed, uncertain and failed separately labelled? | Mock browser + live/integration |
| Retry | Does an ambiguous retry retain identity and payload **only** under a verified idempotency contract? | Unit + server integration |
| Review and approval | Does opening detail reveal prerequisites before a consequential decision? Is cancel non-writing? | Keyboard browser + integration |
| Image and evidence | Do pending/error/missing photos reserve space? Does closing prevent stale upload/preview? | Browser + security review |
| Report and print | Can stale previews and exports survive parameter/scope changes or dialog close? | Browser + authorized API test |
| Layout and focus | Are fixed headers/bottom bars non-obscuring at 320px and zoom? Is 48px a product preference, not a fictional AA mandate? | Browser + manual assistive-tech |
| Evidence provenance | Are unit, mocked browser, integration, manual and live outcomes reported distinctly? | Test report and trace |

**Operational scenario record:** ID, fixture inputs, expected result,
observed result, environment (including viewport, calendar, zone and font),
test level, PASS/FAIL/NOT RUN/N/A, and remaining risk. Do not mark a
source-code review or authored scenario as a browser run. If a browser test
covers only a fictional fixture, say so.

### Minimum non-destructive integration sequence

1. Inspect existing component API, visual identity and product contracts.
2. Select applicable OP-01…OP-07 tests; do **not** make every domain sample mandatory.
3. Add the least invasive reusable rules and standalone fictional fixtures.
4. Run existing checks unchanged, then add narrow new unit/browser tests for the actual new examples.
5. Review screenshots and interaction; keep newly added docs/examples and CI outcome separate from proof of the originating ERP.
6. Merge only after scope, licenses, privacy, evidence, and regression results are reviewed.

## 12. Authoritative references

- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [WAI: Understanding Target Size (Minimum) — 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [WAI: Understanding Reflow — 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- [WAI-ARIA Authoring Practices: Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [web.dev: Web Vitals](https://web.dev/articles/vitals)
- Other project references: `01-foundations.md` through `06-accessibility.md` in this directory.
