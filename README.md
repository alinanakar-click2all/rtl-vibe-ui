# RTL Vibe UI

**RTL Audit 0.1.0-alpha.3** · [امتیاز و گزارش تجاری](audit/README.md) · [افزونهٔ آزمایشی Chrome](extension/README.md) · [گزارش آزمون و GitHub Actions](docs/product/audit-impact.md)

**RTL Audit** · [آزمون عمومی alpha.1](https://alinanakar-click2all.github.io/rtl-vibe-ui/audit/) · [فراخوان داوطلبان](https://github.com/alinanakar-click2all/rtl-vibe-ui/issues/7) · [راهنمای گزارش محلی alpha.2](audit/README.md) · [نتیجهٔ اعتبارسنجی](docs/product/rtl-audit-alpha.md)

[![RTL Vibe UI | طراحی راست‌به‌چپ از اولین خط کد](https://alinanakar-click2all.github.io/rtl-vibe-ui/share/github-fa.png)](https://alinanakar-click2all.github.io/rtl-vibe-ui/)

[دموی فارسی](https://alinanakar-click2all.github.io/rtl-vibe-ui/#demo) · [English demo](https://alinanakar-click2all.github.io/rtl-vibe-ui/en.html#demo) · [گالری مقایسه](https://alinanakar-click2all.github.io/rtl-vibe-ui/#gallery) · [ممیزی RTL](https://alinanakar-click2all.github.io/rtl-vibe-ui/audit.html)

Build and review Persian, Arabic and bilingual interfaces with an open-source agent skill. [Try the five-minute test](https://alinanakar-click2all.github.io/rtl-vibe-ui/en.html#feedback) or [download the stable skill](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/tag/v1.2.0).

**دعوت از ۱۰ آزمایش‌کننده** — در دمو عبارت `INV-27` را جست‌وجو کنید. سفارش گران‌تر را با صفحه‌کلید باز کنید، با Escape برگردید و زبان را تغییر دهید. [نتیجه را با دادهٔ ساختگی گزارش کنید](https://alinanakar-click2all.github.io/rtl-vibe-ui/#feedback).

[نصب پایدار 1.2.0](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/tag/v1.2.0) · [آزمایش 1.3.0-rc.1](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/tag/v1.3.0-rc.1) · [هویت بصری](site/identity.html) · [گزارش ارزیابی](docs/product/1.3.0/rc.md)

برای اجرای آفلاین، بستهٔ سایت را کامل استخراج و `index.html` را باز کنید. برای نسخهٔ انگلیسی از `en.html` استفاده کنید.

نسخهٔ پایدار [1.2.0](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/tag/v1.2.0) است. برای ساخت پیش‌نمایش مستقل، از ریشهٔ مخزن `node scripts/build-site.mjs preview-site` را با نام پوشهٔ تازه اجرا کنید و فایل `index.html` داخل آن را باز کنید.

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

تصاویر زیر با Playwright پس از بارگذاری **وزیرمتن** از `demo.html` نسخهٔ [1.2.0](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/tag/v1.2.0) در حالت **RTL / Light** ثبت شده‌اند. داده‌های فروش و سفارش‌ها نمایشی‌اند. برای مشاهده در اندازه کامل، روی تصویر کلیک کنید.

| دسکتاپ — عرض ۱۴۴۰ پیکسل | موبایل — عرض ۴۰۰ پیکسل |
|:---:|:---:|
| <a href="docs/images/demo-1.2-desktop.png"><img src="docs/images/demo-1.2-desktop.png" width="750" alt="داشبورد فارسی با فونت وزیرمتن، آمار، نمودار فروش و جدول سفارش‌ها"></a> | <a href="docs/images/demo-1.2-mobile.png"><img src="docs/images/demo-1.2-mobile.png" width="145" alt="نمای موبایل همان داشبورد با فونت وزیرمتن"></a> |

### فونت نمایش‌ها

دمو و هر دو آزمایشگاه از [وزیرمتن نسخه 33.003](https://github.com/rastikerdar/vazirmatn/tree/v33.003) استفاده می‌کنند. برای نمایش مستقل، [پوشهٔ فونت](skills/rtl-vibe-ui/assets/fonts/) شامل CSS، فایل متغیر WOFF2 و [مجوز OFL 1.1](skills/rtl-vibe-ui/assets/fonts/OFL.txt) را یکجا نگه دارید. کد پروژه تحت MIT و فونت تحت مجوز خودش توزیع می‌شود. از ریشهٔ مخزن می‌توانید چنین استفاده کنید.

```html
<link rel="stylesheet" href="skills/rtl-vibe-ui/assets/fonts/vazirmatn.css">
<style>
  body { font-family: "Vazirmatn", Tahoma, sans-serif; }
  button, input, select, textarea { font: inherit; }
</style>
```

## راهنمای تکمیلی برای رابط‌های عملیاتی

علاوه بر قواعد پایهٔ RTL، اسکیل یک مسیر **اختیاری و مستقل از ERP** برای رابط‌های داده‌محور و چندمرحله‌ای دارد: فرم چندتب، جست‌وجو و عدد دقیق، پاسخ‌های دیررس، آفلاین، انتخاب‌گر، گزارش و بازیابی خطا. نمونه‌ها ساختگی‌اند و جای آزمون واقعی محصول یا کنترل مجوز در سرور را نمی‌گیرند.

- [قراردادهای UI عملیاتی](skills/rtl-vibe-ui/references/08-operational-workflows.md)
- [۷ سناریوی پذیرش مبتنی بر دادهٔ آزمایشی](skills/rtl-vibe-ui/references/09-operational-acceptance.md)
- [آزمایشگاه تعاملی مستقل (راهنمای اجرای محلی)](skills/rtl-vibe-ui/references/09-operational-acceptance.md#executable-companion-lab-selected-scenarios-only)
- [آزمایشگاه تاریخ، بازیابی و گزارش (راهنمای اجرای محلی)](skills/rtl-vibe-ui/references/09-operational-acceptance.md#executable-recovery-companion-selected-op-0304050607-cases)
- [ماتریس نگاشت قابلیت‌ها و محدودیت شواهد](docs/operational-ui-integration-map.md)

## نصب

برای نصب نسخهٔ مشخص، [بستهٔ اسکیل 1.2.0](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/download/v1.2.0/rtl-vibe-ui-1.2.0.zip) را استخراج کنید. پوشهٔ `rtl-vibe-ui` را همراه تمام محتویات در مسیر اسکیل‌های میزبان قرار دهید. در Codex مسیر پیش‌فرض `~/.codex/skills/rtl-vibe-ui/SKILL.md` است. پیش از ارتقا از نسخهٔ قبلی و تغییرات محلی خود نسخهٔ پشتیبان بگیرید. پس از نصب، Codex را دوباره راه‌اندازی کنید.

```bash
# با GitHub CLI (≥ 2.90.0)
gh skill install alinanakar-click2all/rtl-vibe-ui skills/rtl-vibe-ui

# یا با npx skills
npx skills add alinanakar-click2all/rtl-vibe-ui --skill rtl-vibe-ui
```

## مستندات و پیش‌نمایش

- [راهنمای اصلی اسکیل](skills/rtl-vibe-ui/SKILL.md)
- [دموی رسمی](demo.html) را با فایل‌های همراه آفلاین باز کنید. نیازی به نصب فونت یا اتصال به سرویس بیرونی نیست.
- [شواهد و راهنمای انتشار 1.2.0](docs/release-1.2.0.md)
- [راهنمای آزمون‌های مرورگری](browser-check/README-BROWSER-TESTS.md)

## استفاده و ارزیابی

پس از نصب، از ایجنت بخواهید «با `$rtl-vibe-ui` فقط فاصلهٔ قبل از برچسب را در `.label { margin-left: 8px }` برای فارسی و انگلیسی بررسی کن. فایل را تغییر نده.»
در [پاسخ نمونه](skills/rtl-vibe-ui/examples/review.md) پیشنهاد اصلاح از تغییر واقعی و بررسی ایستا از آزمون مرورگر جدا شده است.

برای استفاده از تغییرات منتشرنشده، پوشهٔ محلی `skills/rtl-vibe-ui/` را با منابع همراه در اختیار میزبان قرار دهید. [مانیفست](skills/rtl-vibe-ui/manifest.json) قرارداد داخلی پروژه است. درخواست متنی کافی است.

- [پرامپت اصلی](skills/rtl-vibe-ui/prompts/main.md) و [بازبینی](skills/rtl-vibe-ui/prompts/review.md)
- [معماری](docs/architecture.md)، [امنیت و حریم خصوصی](docs/security.md) و [برنامه آزمون](docs/test-plan.md)
- [تحلیل شکاف و نقشه تغییرات](docs/gap-analysis.md)، [تحویل و اولویت‌ها](docs/delivery.md) و [تغییرات](CHANGELOG.md)
