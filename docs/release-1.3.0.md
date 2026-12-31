# RTL Vibe UI 1.3.0 · رابط‌های سازمانی فارسی

[اجرای گردش خرید](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/organization.html) · [۱۳ آزمایشگاه](https://alinanakar-click2all.github.io/rtl-vibe-ui/#labs) · [English guide](https://github.com/alinanakar-click2all/rtl-vibe-ui/blob/v1.3.0/docs/english.md)

نسخهٔ پایدار ۱٫۳٫۰ شامل ۲۰ راهنمای تخصصی و ۱۳ آزمایشگاه است. در نمونهٔ سازمان، پروندهٔ خرید را از ثبت تا بازبینی مبلغ، تصمیم موازی و ثبت دبیرخانه دنبال کنید. برای دیدن انتقال رویداد، پیام، گاهیار، بایگان و دیدبان را از داخل همین نمونه باز کنید.

### Install / نصب

Download **rtl-vibe-ui-1.3.0.zip** from Assets and verify it against **SHA256SUMS.txt**. Extract the whole folder into `~/.codex/skills/` and start a fresh session. The entry point is `~/.codex/skills/rtl-vibe-ui/SKILL.md`.

پیش از ارتقا از تغییرات محلی خود نسخهٔ پشتیبان بگیرید. پوشهٔ اسکیل را کامل استخراج کنید و در نشست جدید درخواست خود را با `$rtl-vibe-ui` آغاز کنید. فایل‌های PDF و Excel بزرگ، نمونه‌های اختیاری آزمون حجم‌اند.

### Highlights

- Persian and Arabic UI reviews, mixed-direction data, keyboard flows and motion preferences.
- Responsive layouts, dashboards, forms, navigation, reports, identity, messaging and document handling.
- Solar Hijri scheduling, a workflow inbox, a Persian correspondence bank and a 30-step purchasing exercise.

[Verification and limitations](https://github.com/alinanakar-click2all/rtl-vibe-ui/blob/v1.3.0/docs/release-1.3.0.md) · [Compare with 1.2.0](https://github.com/alinanakar-click2all/rtl-vibe-ui/compare/v1.2.0...v1.3.0)

Use synthetic data only. Identity, approvals, signatures and payments are local simulations. No server, production authorization or general BPMN engine is included.

## Evidence / شواهد

| Area | Review |
|---|---|
| Workflow inbox | [روند](office-skills-review.md) |
| Solar Hijri scheduling | [گاهیار](calendar-skills-review.md) |
| Document archive | [بایگان](archive-skills-review.md) |
| Notifications | [پیام](communication-skills-review.md) |
| Identity and access | [هویت](identity-skills-review.md) |
| Reports and print | [گزارشگر](report-skills-review.md) |
| Enterprise navigation | [راهبر](navigation-skills-review.md) |
| Enterprise forms | [کاربرگ](forms-skills-review.md) |
| Dashboards | [دیدبان](dashboard-skills-review.md) |
| Responsive shopping | [نقش](responsive-skills-review.md) |
| Motion preferences | [مدار](motion-skills-review.md) |
| Visual direction | [طراحی بصری](graphics-skills-review.md) |
| Testing | [کیفیت آزمون](testing-skills-review.md) |
| Operations and recovery | [سناریوهای عملیاتی](operational-ui-integration-map.md) |

The office review covers local checks of queue operations, authorization decisions, keyboard navigation, exports and 20 performance scenarios. The local browser regression suite passed 334 tests during development. These measurements do not establish production throughput or WCAG conformance. See [CI runs](https://github.com/alinanakar-click2all/rtl-vibe-ui/actions/workflows/validate-skill.yml) for the published revision.

[PDF](office-review/letter.pdf) · [Word](office-review/letter.docx) · [Excel](office-review/purchase.xlsx) · [Process JSON](office-review/purchase.json)

خروجی‌های خرید شامل دادهٔ ساختگی‌اند. ترتیب برخی واژه‌های فارسی در استخراج متن PDF به نرم‌افزار خواننده وابسته است. فرم‌های امضا و پرداخت آموزشی‌اند. گردش نمونه حافظه‌ای است و با بازخوانی از ابتدا آغاز می‌شود. در کار واقعی، سیاست‌های دسترسی و تصمیم را سمت سرور اعمال کنید.

For local previews, run `node scripts/build-site.mjs preview-site` with a fresh destination and serve the output with a local static HTTP server. The published examples keep their relative font and module paths. The four large volume-test files are optional release downloads.
