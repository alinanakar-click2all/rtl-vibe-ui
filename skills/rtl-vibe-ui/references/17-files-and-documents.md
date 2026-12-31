# Files and organizational records

Use the host storage, permissions and document policy. [Bayegan](../examples/archive-lab.html) is an offline synthetic exercise. Its role selector, approval, timers and memory queue cannot enforce security or provide durability.

## Choose a surface by task

- One replaceable photo → capture, rotate, crop, keyboard file picker and replace. A media library needs thumbnails and stable fallback dimensions. Revoke preview URLs on close, replacement and context changes.
- Evidence → compact attachment tray with stable parent and row keys. Missing requirements → checklist per document type with validity, decision, reason and next action. Recheck completeness at submit.
- Many transfers → application-level queue. Documents → searchable list, folder trail, metadata inspector, history and readable viewer. Preserve selected record on return. Keep two rows legible on mobile. Offer buttons for every drag interaction.
- Use bdi for mixed basenames and LTR isolation for the extension. Keep suffix and distinguishing number visible. Flag misleading directional controls. Normalize Persian/Arabic digits, ی/ي, ک/ك and spacing only in a search key. Keep original identifiers and leading zeros. Scope counts, snippets, thumbnails, suggestions and bulk actions to authorized results.

## State and recovery

Track independent axes. A file can be transferred, quarantined and unbound simultaneously.

1. Selection → queued → transferring → paused/failed/cancelled or stored. Show per-file reason, retry and total acknowledged bytes. Unknown progress stays indeterminate. Limit parallelism. Never present a timer as byte progress.
2. On reconnect verify current tenant, owner, upload session, content identity, expiry and authoritative offset. Resume acknowledged ranges only. Finalize idempotently and reconcile unknown completion before retrying. Explain whether closing loses work. Expire partial uploads and orphaned objects.
3. Processing → inspection → approved, rejected or quarantined. No preview, extraction, sharing or binding before approval. Keep retries independent of review. Bind a clean version transactionally to the intended parent revision. Detach a link separately from deleting a shared object.
4. Draft → review → revision → approved/locked → archived. Compare selected immutable versions, author, reason and date. Restore by appending. Handle concurrent updates with a conflict decision. Bind discussion and annotations to version and page.
5. Track expiry separately from retention. Show local calendar, time zone and warning window. Record physical locator, custody and return. Distinguish trash, restore, hold and authorized purge. Inventory derivatives, OCR, caches, links and backups in the retention policy. Record audit events with minimal identifiers.

## Boundaries

- Authorize every resource operation on the server including preview, range reads and exports. For ASP.NET Core consider resource-based authorization, bounded IFormFile binding for small requests and streaming for large bodies. Treat filenames and MIME as untrusted. Enforce size, count, signature, permitted formats and processing budgets. Use opaque storage names outside the web root, isolated inspection and explicit download headers. Avoid active content and untrusted HTML previews. Revoke expiring links on permission changes. UI restrictions cannot prevent copying.
- Use native viewers only for trusted supported formats. For other types provide an authorized safe rendition or metadata fallback. Use isolated conversion for office files, mail, SVG and archives. Keep originals immutable. OCR review pairs page evidence with editable values, confidence, units and explicit confirmation. Preserve the source and correction history. Never send private files to an external processor without authorization.
- Exercise mixed names, zero-byte files, partial failures, simultaneous edits, tenant changes, expired links, denied downloads, late callbacks, accessible progress summaries and focus return. Report actual bytes, local simulations and architectural guidance separately.
