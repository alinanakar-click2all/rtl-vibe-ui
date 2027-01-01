# Expert review for Persian and Arabic interfaces

[فارسی](rtl-audit.fa.md) · [Free skill](english.md) · [Sample report in Persian](product/1.3.0/rtl-audit-sample.pdf)

Pick a flow that matters to your next release. We review what could prevent a user from completing it, document how to reproduce each issue and give your team a way to verify the fix.

**[Request a private quote](mailto:ali.nanakar@gmail.com?subject=RTL%20Audit%20Pilot)** · [Try the interactive example in Persian](https://alinanakar-click2all.github.io/rtl-vibe-ui/sales.html)

## What a finding looks like

In the fictional shop used in our sample report, the order list clips the last character of two IDs at 320px. A customer could open the wrong order.

| Step | Evidence |
|---|---|
| Reproduce | Place `INV-27/A` and `INV-27/B` inside Persian order rows. Reduce the viewport to 320px. |
| Inspect | Check whether both suffixes remain distinguishable before opening either order. |
| Verify | Users can distinguish the IDs and copying each one returns the exact original string. |

This is a teaching example. The number and severity of issues depend on the product.

## Scope and deliverables

- **One role, one language, three steps.** For example, choose an item, review the cart and submit an address. Agree on a primary task and an alternate state for each step.
- **Three viewport widths.** We use desktop Chrome at 320, 768 and 1440 pixels with synthetic data. Review areas include mixed-direction text, keyboard navigation, focus, contrast and form behavior.
- **A handoff your team can use.** Receive a PDF, editable findings, sanitized screenshots, reproduction steps and acceptance checks. Review priorities together in a 30-minute session.
- **A written quote.** The proposed turnaround is five business days after scope and test access are confirmed, with one retest of agreed findings within 14 days of delivery. Confirm price and dates in writing before work begins.

Code changes, physical device testing, security testing and compliance certification are outside this scope. The [Pro software pilot](https://alinanakar-click2all.github.io/rtl-vibe-ui/pro/pricing.html) and the [MIT-licensed skill](../LICENSE) are separate options.

## Request a quote

[Open an email draft](mailto:ali.nanakar@gmail.com?subject=RTL%20Audit%20Pilot) and adapt this brief.

> Our product is … . The user role is … and the interface language is … . The three steps are …, … and … . Our main concern is … . We plan to release on … . Please send an estimate and your earliest availability.

Opening a draft does not place an order. Keep credentials, private URLs, source code and customer data out of the initial email. Use a private channel for commercial inquiries.
