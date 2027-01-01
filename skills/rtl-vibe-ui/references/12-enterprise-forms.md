# Enterprise entry and decisions

<!-- cue:rotation -->
Exercise rotation, navigating away and back, then completing the order once. Check the same item ID, exact amount, filters, address draft, focus and caret at every step.

Use [the eight local examples](../examples/forms-lab.html) with invented
data only. They simulate one tab and one revision stream, with no identity
provider, backend, legal checks or real approvals. Use the host contract
for locale, authorization, privacy, amounts, decisions and recovery.

## From task to controls

Start with the record key, fastest repeat task, costliest mistake and
required evidence. Keep frequent fields first. Use a short form for one
decision, grouped sections for non-linear edits, a stepper for dependent
steps, and master/detail for repeatable lines. Let users review and return
without losing valid entries. For high volume, measure keystrokes as well
as time and correction rate.

- Text, masked and OTP inputs must support paste, composition, correction,
  and whitespace policy. Allow native autofill where appropriate. Avoid
  split OTP boxes that force focus. Do not retain verification codes.
- Distinguish whole counts, decimals, money and percentages. Define scale,
  unit, rounding mode and whether to round per line or at the end. Use
  exact decimals or scaled integers. A live separator must preserve both
  selection endpoints, undo, deletion and IME. Format on blur if uncertain.
- For dates, ranges and times provide labelled manual entry alongside
  calendar controls. Check open ends, inclusivity, operational day and zone.
  See [calendar and recovery](08-operational-workflows.md#4-calendar-and-operational-day).
  For recurring Jalali events, reservations, task boards and minutes, load
  [calendar and scheduling](18-calendar-scheduling.md) on demand.
- For autocomplete, searchable select, multi-select, tree select, lookup
  and tags distinguish typed query, highlighted choice and committed IDs.
  Show disambiguating attributes. Keep parent/child selection rules explicit.
  Name removable items. A nested create must return the confirmed new ID.
- For barcode scans separate terminator from form submit. Test keyboard
  wedges, repeated scans, partial codes and manual fallback. Address fields
  should retain free text if a parent region changes. Revalidate child IDs.
- For files expose per-item type, size, progress, failure, cancel and retry
  with a button alternative to drag. Distinguish local selection, uploaded
  object, approved attachment and binding to the correct record version.
  For transfer queues, document libraries, retention and revisions, consult
  [files and records](17-files-and-documents.md) on demand.
- For editable grids keep a client row key before server ID assignment.
  Key error paths, derived totals, selection and focus by that key. Delete
  the middle row while a lookup is pending. Recheck the surviving rows.

## Persian field review

| Family | Contract to verify |
| --- | --- |
| National code, legal entity ID, economic code, registration number | Treat as distinct strings. Preserve leading zeros. Version format and checksum policy with an authoritative source. Structural validity cannot establish identity. |
| Mobile, landline | Keep country code, national prefix and extension separate. Display the complete dial string in an isolated run. |
| Postal code, address | Preserve postal zeros, locality IDs and original address spelling. |
| IBAN, card, bank account | Separate grouping and stored identifier. Mask sensitive views. Exclude from drafts, telemetry and screenshots unless explicitly permitted. |
| Vehicle plate | Label letter, region and digit groups. Verify visual order and clipboard order with real fixtures. |
| Persian date | Keep the calendar explicit during editing and transport. Check leap Esfand and cross-year ranges. |
| Rial, toman, percent, weight or quantity | State unit at entry and confirmation. Never infer currency or convert silently. Test negatives, precision, caps and zero independently. |
| Barcode, invoice number, personnel code | Keep prefixes, leading zeros and suffixes intact. Check exact lookup and uniqueness within the authorized scope. |

## Rules, imports and decisions

1. Record each dependency as condition, visibility, requiredness, value
   retention, request inclusion and error clearing. Reject cycles. Preserve
   reversible answers only when safe. Do not submit inactive branches.
   Validate across fields when both are complete. Recheck with the server.
2. Autosave a revisioned draft separately from final submission. Coalesce
   edits and handle failure visibly. For a conflict compare base, local
   and latest values by field and row ID. Keep non-conflicting edits,
   review collisions, recalculate totals and submit against the new version.
   Never auto-merge approvals or carry signatures to a changed document.
3. For CSV, spreadsheet or grid paste, declare encoding, delimiter, header,
   quoting, locale and column mapping. Keep original row numbers, detect
   duplicates within input and existing records, separate preview from
   commit, state atomic vs partial policy and reconcile accepted, failed
   and skipped counts. Bound memory, support cancellation, and retry only
   uncommitted rows. Validate again on import. Do not execute formulas.
4. Map state × actor × condition × event to the next owner and side effects.
   Define sequential vs parallel joins, quorum, delegation, due dates,
   escalation, withdrawal and invalidation on revision. Require server
   enforcement including stale-version checks. Log actor, record version,
   outcome, reason and time with permitted redactions. Keep inbox counts
   consistent with filters. A returned item links directly to the defect.
5. Test at thresholds and on either side. Cover prohibited transitions,
   intervening edits, expired authority, duplicate commands and recovery.
   Pairwise combinations supplement mandatory high-risk paths. Assert request
   counts and resulting records, not just disabled styles or success text.
   Block delivery on lost data, wrong totals or unauthorized transitions.

For shared worklists, routing and service clocks see [workflow and inbox](19-workflow-and-inbox.md). For Persian letters and registration see [correspondence](20-office-correspondence.md).

Partition any draft by tenant, branch, actor and document identity. On role change hide stale data immediately, then reauthorize before any recovery. Respect the product retention policy. Exercise two accounts in the same tab, a cold restart and a return to the original scope.
