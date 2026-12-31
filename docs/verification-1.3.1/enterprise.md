# Enterprise journey verification for 1.3.1

Run `node browser-check/enterprise-journey.mjs` after installing the browser-check dependencies. It defaults to the repository skill. Point `SKILL_ROOT` at another absolute skill directory to repeat it. Uses Chrome locally and Playwright Chromium with CI set. Local results below are from Chrome on Windows. The script starts a fresh browser context, blocks HTTP(S), uses only synthetic data and fails on uncaught page errors.

## Negative control and repair

With `SKILL_ROOT` targeting the extracted 1.3.0 tag, the test stopped at `actor 2 exposed a different draft`. In a reused forms tab a seller entered a buyer name and refreshed. Opening the read-only reviewer's link still showed the seller's unsent value. A disabled submit button did not prevent that disclosure.

The identity demo now appends synthetic company, branch and actor IDs plus export flags. The forms and navigation examples partition browser storage by the scope and sales permissions. They ignore the old unscoped identity draft. The standalone forms storage key is unchanged. The navigation example displays the supplied company and branch and locks those selectors for the scoped view. These local snapshots can be edited in the URL. They provide no server authorization or live invalidation. Reopen links after changing the demo role or its rights. Older links without a scope cannot distinguish actors with identical permission flags.

## Candidate results

| Journey | Verified behavior |
| --- | --- |
| Identity → forms and navigation | Reload preserves the seller's draft. A reviewer, another seller with matching permissions, another company and another branch each start without that draft or the seller's pin. Returning restores both. The reviewer cannot submit and the navigation search excludes invoice creation. |
| Identity → reports and dashboard | Seller submits a 125,000 order without an approve action. Manager approves. The reviewer sees the amount and print access with Excel unavailable and dashboard CSV hidden. Revocation removes the seller's report links. A manager with reporting revoked can still approve the sample form but does not get the independent export link. |
| Forms → dashboard → report | Return for rework, quantity retention, second submission, final approval, then follow the fixture links to a report showing 900,000. The sample links do not serialize arbitrary edits. |
| Communication | Two tabs synchronize a read marker. Fifteen UI actions advance the demo, mark the item done, approve 900,000 and produce an XLSX download. Checked the extension and ZIP signature only. Changing company shows fresh progress. |
| Archive | Enter opens preview with focus on close. Escape restores focus to preview. Twenty UI actions produce a 900,000 total, two local messages and three invoice bindings. A non-manager lacks delete in the tested view. Changing company shows fresh progress. |

Communication and archive were exercised independently. Their equal totals are separate seeded examples. No cross-lab event replication is inferred. Tests use actual UI controls and links, supplemented by browser-side model checks for step progression, search, read markers and bindings. No production identity, mail, archive or financial service was contacted.

## Interaction and layout

In five states (connected identity workspace, reviewer navigation, approved form, completed communications and archive journeys), axe-core reported zero violations for the configured A/AA tags at 320 and 1280 CSS pixels. All ten observations had Persian document language, computed RTL direction and no document horizontal overflow. These automated observations do not cover every state, screen reader behavior or WCAG conformance.

At 375 × 790, visual inspection found the persistent connection status covering part of the create-invoice action. The live region now sits in normal flow above the workspace. The regression test compares its bottom edge with the top of the action.
