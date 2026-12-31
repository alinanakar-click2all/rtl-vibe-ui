# Report design and export contracts

Open [Report Lab](../examples/report-lab.html) offline for ten synthetic templates.
Start from [report scope and chart decisions](08-operational-workflows.md#11-reports-exports-and-print).
The lab demonstrates output mechanics. Leave business rules, tax, roles, rounding,
calendar, fiscal boundaries and signatories to the host application.

## Select the view

| User task | Structure | Reconciliation |
|---|---|---|
| Find or inspect | Tabular, detailed, master/detail, transactional | Stable record IDs, line and document totals |
| Compare groups | Summary, grouped, hierarchical, matrix, pivot | Aggregate leaf rows once, distinguish drill filters from totals |
| Explain change | Comparative, variance, trend, executive, composite | Lead with decision, time window, benchmark and exception. State denominator and missing periods |
| Close a period | Financial statement, ledger, trial balance, aging | Opening plus signed movement equals closing. Reconcile both sides. Use explicit aging boundaries |
| Investigate | Inventory, exception | Quantities by unit and location, unmatched keys and owners |

Build a typed snapshot from authorized rows. Include company, branch, period,
timezone, as-of revision, column allowlist, filters, stable sort, units and
currency scale. Identify selected IDs vs filtered set vs current page. Distinguish
zero, unavailable and suppressed values. Keep a plain text summary near charts.
A group opens the exact matching records. Preserve the list and scroll on return.

## Print

- Replace controls with readable parameters. Separate brand, document number,
  issue date, status, range and unit from the data. Use an optional watermark
  that preserves contrast. A printed approval line is not a digital signature.
- Choose A4 portrait for documents, landscape or A3 for wide matrices, A5/A6
  for short vouchers, Letter when required. For thermal 58/80 mm confirm
  *printable* width, margins, roll cut and device DPI. Verify label size,
  quiet zones and decode the printed barcode before production.
- Wait for fonts and image decode. Use logical edges, semantic tables and
  repeating thead. Keep group headings with the next row, totals with context
  and signatures together. Repeat a continued group with its scope. Split
  oversized content at meaningful boundaries or stop with an actionable error.
  Verify final page count, last row, grayscale and physical dimensions.
- Prefer live text. Embed licensed glyphs, isolate codes and test Persian
  joining, ZWNJ, punctuation, Latin SKUs, both digit sets and leading zeros.
  Check visual rendering, search and copy separately in target readers. Inspect
  language, bookmarks, tags, heading/table structure and reading order. A tag
  tree alone cannot establish PDF/UA conformance.

## Spreadsheet

Use RTL worksheet views, visible units and filters, frozen headers, bounded
ranges and widths fitted to final formatted values. Export identifiers and
untrusted strings as literal text. Only generate formulas from trusted templates.
Keep amounts numeric within Excel precision. Reject or explicitly preserve
over-precision as text with a documented exact alternate calculation. Store
sortable date values alongside a clearly labeled Jalali representation where
needed. Keep detail rows separate from subtotals. Link summary to the source
calculation, check caches and recalculate after changing an input. An aggregate
matrix is not a refreshable native PivotTable.

## Delivery and verification

On the web, invalidate preview and export together on role or scope changes.
Cancel stale work and check revision before delivering the file. Offer progress,
cancel and retry. A browser print dialog cannot prove that the user saved a file.
For large exports paginate preview and stream or queue server output.

In ASP.NET Core, bind an allowlisted report DTO, resolve tenant and permissions
server-side at request and download, and propagate CancellationToken through
query, writer and response. Use decimal or checked scaled integers and the
project's rounding policy. For queued jobs use an immutable snapshot ID, owner,
expiry and private temporary storage. Keep the rendering adapter replaceable.
Do not place private data in URLs. The lab's fragment is a synthetic fixture only.

Reopen each file. Compare ordered identifiers, counts, amounts, signs, units and
group controls with an independent source. Test denied columns, interrupted jobs,
invalid inputs, stale responses and duplicate keys. Rasterize representative and
boundary pages at fixed scale and compare under the same engine, font and paper.
Record time to first page, full generation, memory, file size and any unverified
reader, printer or screen-reader behavior separately.

Compare both lines and totals to the approved revision. Keep quantities and signed adjustments visible. Check an empty result, one row and a full block plus its two neighbors. Reopen files with an independent reader. Validate long print previews with keyboard scrolling and a named region.
