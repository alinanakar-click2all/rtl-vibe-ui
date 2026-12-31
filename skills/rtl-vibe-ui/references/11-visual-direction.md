# Visual direction for Persian, Arabic and mixed interfaces

## 1. Match the surface to the work

Read the product's existing decisions (§3) first. Use the user's immediate
decision to select a starting point. Apply it to the populated, narrow and
error states. Skip this selection for a scoped repair.

| Surface and task | Visual direction | First visible relationship | Failure to check |
| --- | --- | --- | --- |
| Finance or inventory, reconcile entries | Ledger | Shared baselines, quiet dividers, aligned amounts beside stable identifiers | A negative sign or unit disappears at zoom |
| CRM, act on exceptions | Operational queue | Compact search, prioritized rows, one clear action per record | A marketing hero or KPI wall displaces the queue |
| News, read a long report | Editorial | A wrapping headline, restrained byline, readable measure and pull quotes | A rigid masthead crowds the lead in Arabic |
| Shop, choose a variant | Product gallery | Image, selected variant, availability and payable price in one group | Switching variant leaves a stale price or obscures the action |
| Public service, submit a request | Guided form | One question group, nearby hint and correction, visible progress if known | A sticky action hides the first error under the phone keyboard |
| Brand launch, explore features | Asymmetric showcase | One focal image paired with a concrete claim and a clear next step | The mobile reading order follows decorative grid placement |
| Reports, compare branches | Analytical small multiples | Comparable scales, directly labelled units and a shared period filter | Each panel silently picks its own scale |
| Cultural archive, browse a collection | Typographic index | Strong section titles, aligned metadata and restrained image rhythm | Decorative lettering replaces searchable titles |

For example, the same shop can use a gallery for selection and a ledger for
returns. Keep the same tokens, status vocabulary and navigation. When two
directions fit, test the most expensive mistake identified in guide 10.

### Explore alternatives when the brief is open

Lock the brand assets, real copy, data, primary task and smallest width.
Name one relationship to emphasize and one cost to avoid. Choose the
direction that shows the relationship without that cost. For a landing
page, pair a concrete offer with its evidence and action. For inventory,
keep comparable rows and the operation in view.

When alternatives help, sketch three concepts against those same inputs.
Change at least two of focal object, grouping, reading path and image role.
For example try a sequential form, a split workbench and a directory with
a compact editor. Describe the first glance, mobile order and trade-off
for each. Preserve keyboard order and reject a design that hides a required
step. Select one before polishing. Skip variants for a narrow repair.

### Direct the artwork

Use one motif drawn from the subject. Specify silhouette, focal point,
light direction, palette roles and crop at phone width. For flat SVGs,
check recognition at thumbnail size. For isometric objects reuse axes and
consistent face lighting. Keep Persian text live outside decorative art.
Use a shared icon grid and stroke, checking optical weight at actual size.
Balance dark surfaces by lightness and recheck artwork edges, placeholder
text and focus. For photos choose source sizes from the rendered slot,
reserve the aspect ratio and use an alternate crop if the subject disappears.

## 2. Translate optional controls into visible choices

Accept plain language or 1–10 preferences. Apply each independently. Leave
unspecified choices with the host. A number expresses intent, never a CSS
multiplier or an accessibility score.

| Control | 1–3 | 4–7 | 8–10 |
| --- | --- | --- | --- |
| Variance / تنوع بصری | Repeated alignment and one type rhythm | Vary section emphasis within a grid | Offset a lead image or title while preserving DOM order and comparison columns |
| Density / تراکم | Separate groups with generous host spacing | Group related fields and actions | Reduce repeated chrome and group gaps, disclose secondary fields, retain legible lines and targets |
| Motion / حرکت | Immediate feedback or brief fade | Transition a changed panel with a clear origin | Coordinate related changes in stages only when they clarify continuity |

Example: density 9 and variance 8 in a queue can use a distinctive heading
above predictable rows. Verify two records at 320 CSS px with enlarged text.
If «در انتظار تأیید پرداخت» wraps, let the row grow. Remove repeated metadata
before shrinking type. With reduced motion, show the final state and feedback
without spatial choreography even when motion is 10.

## 3. Carry decisions across sessions

Read project conventions, shared tokens and the applicable page notes. When
the project uses design-system/<project>/MASTER.md and pages/<page>.md in
that folder, inherit the master and apply only explicit page differences.
Resolve the project and page from the repository. Never treat a page-specific
choice as a global default. Flag stale or conflicting notes against the
implemented system and the current request.

When asked to save decisions, update the existing design documentation in
place. If none exists, use the layout above. Keep unrelated entries intact.
Record only agreed choices, with the reason and a concrete check. During
review or proposal return proposed text inline without writing files.

| Location | Example decision | Check |
| --- | --- | --- |
| MASTER.md | Use the host body face, price token and currency policy. Keep stock codes in canonical form. | Copy AB-0012 from a Persian row and compare the pasted value. |
| pages/returns.md | Use compact spacing for returns only so staff can compare adjacent amounts. | At phone width keep both codes and amounts visible. Verify the shop gallery remains unchanged. |

## 4. Resolve implementation details on demand

- Pair the existing Persian or Arabic text face with the host technical face
  for codes. Compare «می‌پردازم», «المُستحقّ» and AB-0012 at actual weights
  for clipping and baseline drift. For unbranded previews follow SKILL.md.
- Derive surface, text, accent and on-accent pairs from [semantic tokens](03-color-and-tokens.md).
  Check selected, focus and error states together in both themes. Keep the
  primary action distinct from a positive status without relying on color.
- Choose from the installed icon set by meaning. Back follows navigation,
  panel collapse points toward the actual edge, and sort follows value
  order. Keep playback and brand marks stable. Give icon buttons local names.
- For a truncated chip, allow the label to shrink inside a flex row and
  keep its remove button reachable. Offer the full value by touch and
  keyboard. Test two labels differing only at the end.
- Inspect the installed stack before giving code. For React portals or Vue
  Teleport, inspect computed direction at the rendered overlay. For Tailwind,
  verify the compiled logical utilities. For native views check inherited
  layout direction and accessibility traversal on the target platform.

## 5. Critique the rendered result

At matched widths, theme, content, zoom and loaded fonts, compare the
same task before and after. Inspect actual screenshots alongside geometry.
Flag repeated panels, decorative gradients or equal emphasis as hypotheses.
Remove one treatment temporarily. If grouping, recognition or legibility
worsens, keep it. A common frame can help compare peers. Never penalize
a pattern solely for frequency.

Report location, observed effect, remedy and retest. Check the first two
things noticed, whitespace between groups, Persian dots and descenders,
mixed codes, art crops and consistency with approved brand assets. Compare
action visibility, readable rows, clipping, contrast and focus. Record
regressions alongside gains. Geometry alone cannot score beauty. Without
a baseline label the review single-state and avoid improvement claims.

For multiple concepts, vary structure, density and interaction model before varying palette. Record the mobile reading order and implementation cost of each option. Inspect a representative long label, mixed identifier, empty state and recovery in each. Test whether removing a repeated decoration harms grouping before calling it a cliché.
