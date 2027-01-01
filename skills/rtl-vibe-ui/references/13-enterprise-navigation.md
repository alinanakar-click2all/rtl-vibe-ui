# Enterprise information architecture and navigation

<!-- cue:command -->
For command lookup derive a separate normalized search key. Preserve the original identifier and leading zeros, require exact code matching, guard IME Enter, recheck permissions and confirm sensitive actions before execution.

Try the [offline Rahbar shell](../examples/navigation-lab.html). The same
fictional catalogue drives eight presentations. Its client-side role switch
simulates policy. Real services must authorize every request and resource.

## Find the task before choosing the shell

Inventory destinations, actions and records separately. Capture the user's
verb, object, frequency, risk, owning module, canonical parent, route ID,
required capability, applicable scope and approved terms. Compare the
business vocabulary with support queries and actual user labels. Preserve
original titles, codes and accessible names. One primary home per destination
can have multiple shortcuts. Keep groups meaningful even without icons.

- With real participants, group cards by task and inspect disagreements by
  role. For uncertain labels compare alternatives with a tree test before
  polishing the UI. Do not invent research findings from sample fixtures.
- Give a realistic task without naming its target. Record first choice,
  successful arrival, backtracking and time. Inspect wrong branches and
  terminology separately. Count clicks as diagnostic evidence only.
- Lint stable IDs, missing parents, cycles, dead links, empty groups after
  filtering and unreachable authorized tasks. Test every entry point
  including shortcuts, browser history and stale bookmarks.

## Choose a pattern

| Need | Starting point | Verify |
| --- | --- | --- |
| Stable desktop groups | Persistent sidebar | Active branch and viewport space |
| Variable content width | Collapsible sidebar | Explicit expand control and retained focus |
| Familiar frequent modules | Icon rail | Accessible names and discoverable labels |
| Large module catalogue | Dual sidebar | Selected module vs current page |
| Few peer modules | Top navigation | No wrapping over controls at larger text |
| Broad grouped choices | Mega menu | Disclosure button and ordinary links, Escape and tap |
| Nested records | Tree or nested disclosures | Reveal ancestors of matches. For a true tree implement full keyboard semantics and lazy load errors |
| Narrow screen | Drawer | Modal focus, return and safe edges |
| Frequent mobile tasks | Bottom navigation | Keep content, errors and keyboard focus clear |
| Parallel work | Document tabs | Independent drafts, reachable overflow and dirty-close handling |
| Expert task recall | Command palette | Keyboard, touch and explicit confirmation for writes |
| Record-specific actions | Contextual navigation | Visible button alongside right click, placement in both directions |
| Unfamiliar modules | Hub | Task examples and visible destinations |
| List and record | Master/detail | Restore query, sort, page, scroll anchor and focus |
| Mixed workflows | Hybrid | One catalogue and one current destination across layouts |

Use the [component contracts](04-components.md) for focus, tabs and overlays.
Page links and document switches are distinct from a tablist of panels.
Use the canonical hierarchy for breadcrumbs, history for Back, and a
separate return target for the source list. Collapse middle crumbs into
a labelled disclosure and retain the current record and nearest parent.
For RTL use logical edges, isolate Latin identifiers, and test long names,
diacritics, mixed direction, mirrored arrows, collisions and 200% text.

## Retrieval and routing

Normalize Persian and Arabic yeh, kaf, digits and approved spacing only in
search keys. Preserve leading zeros. Rank exact IDs before aliases and
partial matches. Never fuzzy-execute a transaction. Group routes, commands
and records. Register actions with scope, availability, confirmation policy
and a visible alternative. Suppress conflicting shortcuts during IME,
editing and modal interaction. Respect browser and assistive shortcuts.
Recheck the active record and version at execution.

Keep the canonical path and approved shareable parameters reloadable.
Validate incoming parameters and permissions before rendering. Exclude
drafts, sensitive queries and personal history from URLs. Only push a
meaningful transition. Back and Forward must not create new history entries.
Abort or ignore old replies by destination, revision and scope. On return
focus the surviving row by ID, otherwise a labelled fallback. Avoid stealing
focus on asynchronous refresh.

Key tabs by user, organization, branch, period, record ID and operation.
Reuse an exact match. Distinguish current, dirty, pinned, loading and
failed. On close select a predictable neighbor. Protect unsaved changes
on close, bulk close, switch and reload. Revalidate before reopening.
Scope favorites and recent items, provide clear history, cap retention
and never revive withdrawn permissions from storage. On forced revocation
immediately hide restricted content and invalidate commands, caches,
pending work and previews. Follow authorized draft retention policy.
See [operational context](08-operational-workflows.md#1-operational-shell-context-and-role).

## Evidence

Compare identical data on desktop, touch and keyboard. Measure menu render,
tree traversal, search, tab activation and interrupted route updates
separately. Distinguish synthetic work from real network, memory, device
and user evidence. Block on a leaked title, lost edit or unreachable
critical action regardless of aggregate score.
