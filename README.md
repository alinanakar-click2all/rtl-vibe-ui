# RTL Vibe UI

**اسکیل جامع طراحی و کدنویسی UI راست‌به‌چپ برای ایجنت‌های هوش مصنوعی.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-compliant-blue)](https://agentskills.io)
[![WCAG 2.2 AA target](https://img.shields.io/badge/WCAG%202.2%20AA-target-blue)](https://www.w3.org/TR/WCAG22/)

---

## این چیست؟

یک [Agent Skill](https://agentskills.io) است که به ایجنت‌های کدنویسی
(در میزبان‌هایی که از استاندارد Agent Skills پشتیبانی می‌کنند؛ سازگاری و روش نصب هر میزبان جداگانه بررسی شود)
یاد می‌دهد چگونه UI فارسی و عربی را **درست** بسازند — نه صرفاً
«فارسی‌سازی» شده.

برخلاف لیست‌های پراکنده قواعد RTL، این اسکیل:

- **لایه‌بندی‌شده** است: از قواعد بنیادی تا الگوهای کامپوننت.
- **مبتنی بر شواهد** است: WCAG 2.2، UAX #9، و مشخصات Agent Skills.
- **بومی** است: پالت رنگ بر پایه فلسفه ایرانی-اسلامی، نه ترجمه غربی.
- **عملیاتی** است: چک‌لیست PR، اسکریپت audit، و نمونه Tailwind v4.

## پیش‌نمایش واقعی دمو

تصاویر زیر مستقیماً با Playwright از `demo.html` نسخه `v1.0.1` در حالت **RTL / Light** ثبت شده‌اند. داده‌های فروش و سفارش‌ها نمایشی‌اند. برای مشاهده در اندازه کامل، روی تصویر کلیک کنید.

| دسکتاپ — عرض ۱۴۴۰ پیکسل | موبایل — عرض ۴۰۰ پیکسل |
|:---:|:---:|
| <a href="docs/images/demo-desktop.png"><img src="docs/images/demo-desktop.png" width="750" alt="اسکرین‌شات واقعی داشبورد RTL Vibe UI در دسکتاپ با کارت‌های آماری، نمودار فروش و سفارش‌ها"></a> | <a href="docs/images/demo-mobile.png"><img src="docs/images/demo-mobile.png" width="145" alt="اسکرین‌شات واقعی واکنش‌گرای داشبورد RTL Vibe UI در موبایل"></a> |

## راهنمای تکمیلی برای رابط‌های عملیاتی

علاوه بر قواعد پایهٔ RTL، اسکیل یک مسیر **اختیاری و مستقل از ERP** برای رابط‌های داده‌محور و چندمرحله‌ای دارد: فرم چندتب، جست‌وجو و عدد دقیق، پاسخ‌های دیررس، آفلاین، انتخاب‌گر، گزارش و بازیابی خطا. نمونه‌ها ساختگی‌اند و جای آزمون واقعی محصول یا کنترل مجوز در سرور را نمی‌گیرند.

- [قراردادهای UI عملیاتی](skills/rtl-vibe-ui/references/08-operational-workflows.md)
- [۷ سناریوی پذیرش مبتنی بر دادهٔ آزمایشی](skills/rtl-vibe-ui/references/09-operational-acceptance.md)
- [آزمایشگاه تعاملی مستقل (راهنمای اجرای محلی)](skills/rtl-vibe-ui/references/09-operational-acceptance.md#executable-companion-lab-selected-scenarios-only)
- [آزمایشگاه تاریخ، بازیابی و گزارش (راهنمای اجرای محلی)](skills/rtl-vibe-ui/references/09-operational-acceptance.md#executable-recovery-companion-selected-op-0304050607-cases)
- [ماتریس نگاشت قابلیت‌ها و محدودیت شواهد](docs/operational-ui-integration-map.md)

## نصب

```bash
# با GitHub CLI (≥ 2.90.0)
gh skill install alinanakar-click2all/rtl-vibe-ui skills/rtl-vibe-ui

# یا با npx skills
npx skills add alinanakar-click2all/rtl-vibe-ui --skill rtl-vibe-ui
```

## مستندات و پیش‌نمایش

- [راهنمای اصلی اسکیل](skills/rtl-vibe-ui/SKILL.md)
- [دموی رسمی](demo.html) — داده‌های فروش نمایشی هستند. فایل را می‌توانید آفلاین باز کنید. دمو از Vazirmatn نصب‌شده یا فونت جایگزین سیستم استفاده می‌کند و ظاهر آن ممکن است با تصاویر نسخهٔ قبلی متفاوت باشد.
- [راهنمای آزمون‌های مرورگری](browser-check/README-BROWSER-TESTS.md)

## استفاده و ارزیابی

پس از نصب، از ایجنت بخواهید «با `$rtl-vibe-ui` فقط فاصلهٔ قبل از برچسب را در `.label { margin-left: 8px }` برای فارسی و انگلیسی بررسی کن. فایل را تغییر نده.»
در [پاسخ نمونه](skills/rtl-vibe-ui/examples/review.md) پیشنهاد اصلاح از تغییر واقعی و بررسی ایستا از آزمون مرورگر جدا شده است.

برای استفاده از تغییرات منتشرنشده، پوشهٔ محلی `skills/rtl-vibe-ui/` را با منابع همراه در اختیار میزبان قرار دهید. [مانیفست](skills/rtl-vibe-ui/manifest.json) قرارداد داخلی پروژه است. درخواست متنی کافی است.

- [پرامپت اصلی](skills/rtl-vibe-ui/prompts/main.md) و [بازبینی](skills/rtl-vibe-ui/prompts/review.md)
- [معماری](docs/architecture.md)، [امنیت و حریم خصوصی](docs/security.md) و [برنامه آزمون](docs/test-plan.md)
- [تحلیل شکاف و نقشه تغییرات](docs/gap-analysis.md)، [تحویل و اولویت‌ها](docs/delivery.md) و [تغییرات](CHANGELOG.md)
