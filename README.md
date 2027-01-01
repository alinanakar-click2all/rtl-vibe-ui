# RTL Vibe UI

[English guide](docs/english.md) · [Live demos](https://alinanakar-click2all.github.io/rtl-vibe-ui/en.html#labs) · [Request an RTL audit](docs/rtl-audit.en.md)

**رابط فارسی و عربی را در پروژهٔ خودتان طراحی، پیاده‌سازی و بازبینی کنید.** این اسکیل متن دوجهته، فرم‌ها، تقویم شمسی و مسیرهای چندمرحله‌ای را با توجه به کد و سیستم طراحی محصول شما بررسی می‌کند.

[![Validate Skill](https://github.com/alinanakar-click2all/rtl-vibe-ui/actions/workflows/validate-skill.yml/badge.svg?branch=main)](https://github.com/alinanakar-click2all/rtl-vibe-ui/actions/workflows/validate-skill.yml) [![Release](https://img.shields.io/github/v/release/alinanakar-click2all/rtl-vibe-ui)](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/latest) [![License](https://img.shields.io/badge/license-MIT-146454)](LICENSE)

[دانلود رایگان](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/latest) · [راهنمای نصب](#نصب) · [۱۳ دموی تعاملی](https://alinanakar-click2all.github.io/rtl-vibe-ui/#labs) · [نمونه‌گزارش PDF](docs/product/1.3.0/rtl-audit-sample.pdf) · **[درخواست ممیزی تخصصی](docs/rtl-audit.fa.md)**

وقتی دو شناسهٔ `INV-27/A` و `INV-27/B` در موبایل یکسان دیده می‌شوند، کاربر ممکن است سفارش اشتباه را باز کند. از ایجنت بخواهید علت را در کد پیدا کند و آزمونی پیشنهاد دهد که نشان دهد هر دو شناسه بعد از اصلاح خوانا و قابل کپی‌اند.

> با `$rtl-vibe-ui` فهرست سفارش‌ها را در عرض ۳۲۰ پیکسل برای فارسی و انگلیسی بازبینی کن. خوانایی و کپی شناسه، ترتیب حرکت با Tab و حفظ انتخاب بعد از تغییر زبان را بررسی کن. برای هر ایراد، محل کد، روش بازتولید و معیار قبولی بده. موارد آزمایش‌نشده را مشخص کن و فایل‌ها را تغییر نده.

[![کارتابل سه‌ستونهٔ روند در نسخهٔ ۱٫۳٫۱](docs/verification-1.3.1/office-after-1366.png)](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/office-lab.html)

## از کجا شروع کنم؟

| نیاز شما | مسیر پیشنهادی | خروجی |
|---|---|---|
| بررسی یک رابط در مخزن خودتان | [نصب اسکیل رایگان](#نصب) و [۲۰ راهنمای تخصصی](skills/rtl-vibe-ui/references) | پیشنهاد متناسب با کد و آزمون پذیرش |
| دیدن رفتار رابط بدون نصب | [تمرین خرید موبایلی](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/responsive-lab.html) یا [گردش خرید سازمانی](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/organization.html) | آزمایش با دادهٔ ساختگی در مرورگر |
| بررسی اولیهٔ یک صفحه | [ابزار رایگان RTL Audit](https://alinanakar-click2all.github.io/rtl-vibe-ui/audit/) | سرنخ‌هایی برای بازبینی دستی |
| مقایسهٔ قبل و بعد | [پیش‌نمایش آزمایشی Pro](https://alinanakar-click2all.github.io/rtl-vibe-ui/pro/pricing.html) | مقایسه در سه عرض و آشنایی با طرح آزمایشی |
| تصمیم تیم برای انتشار | [ممیزی کارشناسی با برآورد پروژه‌ای](docs/rtl-audit.fa.md) | یافته‌های اولویت‌دار، تصویر، آزمون پذیرش و یک بازآزمایی |

### برای تیم‌های محصول

سه گام مهم را انتخاب کنید. مثلاً انتخاب کالا، بازبینی سبد و ثبت نشانی. برای یک نقش در سه عرض ۳۲۰، ۷۶۸ و ۱۴۴۰ پیکسل، موانع انجام کار را بررسی می‌کنیم. [گزارش نمونهٔ فروشگاه فرضی نارون](docs/product/1.3.0/rtl-audit-sample.pdf) نشان می‌دهد یک ایراد چگونه به کاری قابل تحویل به تیم فنی تبدیل می‌شود.

**[مشاهدهٔ دامنه و درخواست برآورد خصوصی](https://alinanakar-click2all.github.io/rtl-vibe-ui/sales.html#start)** · [جزئیات خدمت و محدودیت‌ها](docs/rtl-audit.fa.md)

اسکیل با [مجوز MIT](LICENSE) رایگان است. سفارش خدمات اختیاری است. اطلاعات مشتری، کد خصوصی یا رمز را در Issue عمومی قرار ندهید.

[مقایسهٔ خدمات](https://alinanakar-click2all.github.io/rtl-vibe-ui/audit.html#plans) · برای چند نقش، زبان یا مسیر، [درخواست سازمانی](https://alinanakar-click2all.github.io/rtl-vibe-ui/audit.html#enterprise) بدهید. دامنه، زمان و مبلغ جداگانه بررسی می‌شوند.

### نمونهٔ قبل و بعد در عرض ۳۲۰ پیکسل

در [فرم تمرینی خرید](https://alinanakar-click2all.github.io/rtl-vibe-ui/sales.html) بین «قبل از اصلاح» و «بعد از اصلاح» جابه‌جا شوید. در این مثال، با حذف حداقل عرض ثابت متن، سرریز افقی از ۸۶ پیکسل به صفر می‌رسد. این اعداد برای نمایش مسئله‌اند و از محصول مشتری گرفته نشده‌اند.

[شرح یک‌صفحه‌ای خدمت](docs/services/rtl-audit/offer.pdf) · [درخواست برآورد برای سه گام](https://alinanakar-click2all.github.io/rtl-vibe-ui/audit.html#quote)

## تغییرات ۱٫۴٫۰

نسخهٔ ۱٫۴٫۰ برای درخواست‌های فارسی و عربی از میان ۲۰ مرجع تخصصی انتخاب می‌کند. در پیش‌نمایش، پیمایش با صفحه‌کلید و بازگشت تمرکز پس از تغییر زبان بهبود یافته است. [دریافت نسخهٔ ۱٫۴٫۰](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/tag/v1.4.0) · [راهنمای بررسی بسته](docs/release-1.4.0.md)

## تغییرات ۱٫۳٫۲

[یادداشت نسخه و روش بررسی بسته](docs/release-1.3.2.md) را بخوانید. در این نسخه مهلت تقویم هنگام جابه‌جایی برنامه ثابت می‌ماند، مدارک پرسنلی از انتخاب مشتری جدا شده‌اند و وضعیت پیش‌نویس در سربرگ چاپ قرار دارد. برای نصب عمومی فقط از نسخه‌های منتشرشده استفاده کنید.

## آزمایشگاه‌های سازمانی

**[گردش خرید سازمان](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/organization.html)** را باز کنید. از داخل آن پیام، گاهیار، بایگان و دیدبان را در برگه‌های جدا باز نگه دارید. با نقش پیش‌فرض گام‌ها را جلو ببرید تا اصلاح مبلغ، رأی موازی، ثبت نامه و نتیجهٔ خرید را ببینید.

| آزمایشگاه زنده | آنچه می‌توانید امتحان کنید |
|---|---|
| [روند](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/office-lab.html) | کارتابل، ارجاع، تأیید موازی و نامهٔ اداری |
| [گاهیار](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/calendar-lab.html) | تقویم شمسی، تداخل رزرو و جلسه |
| [بایگان](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/archive-lab.html) | پیوست، نسخه و صف انتقال آزمایشی |
| [پیام](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/communication-lab.html) | اعلان، بخشنامه و ساعات سکوت |
| [هویت](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/identity-lab.html) | مقایسهٔ نقش، جانشینی و دسترسی مؤثر |
| [گزارشگر](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/report-lab.html) | پیش‌نمایش چاپ و خروجی صفحه‌گسترده |
| [راهبر](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/navigation-lab.html) | جست‌وجوی فارسی و فضای کار چندتب |
| [کاربرگ](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/forms-lab.html) | ورود سریع، پیش‌نویس و اصلاح فاکتور |
| [دیدبان](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/dashboard-lab.html) | شاخص، فیلتر و نمودار فارسی |
| [نقش](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/responsive-lab.html) | خرید موبایلی و انتخاب کالا |
| [مدار](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/motion-lab.html) | شدت حرکت و ترجیح کاهش حرکت |
| [عملیات](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/operational-lab.html) | انتخاب و مقایسهٔ طرح‌های بصری |
| [بازیابی](https://alinanakar-click2all.github.io/rtl-vibe-ui/examples/recovery-lab.html) | قطع ارتباط و تلاش مجدد |

نمونه‌ها با دادهٔ ساختگی اجرا می‌شوند. از اطلاعات واقعی استفاده نکنید. احراز هویت، امضا و پرداخت شبیه‌سازی شده‌اند. آزمایشگاه‌ها ابزار آموزش و ارزیابی رابط‌اند. [شواهد و محدودیت‌ها](docs/release-1.3.1.md) · [تغییرات](CHANGELOG.md) · [راهنمای گزارش مشکل](https://github.com/alinanakar-click2all/rtl-vibe-ui/issues/new/choose)

## ابزارهای همراه

[سایت فارسی](https://alinanakar-click2all.github.io/rtl-vibe-ui/) · [English demo](https://alinanakar-click2all.github.io/rtl-vibe-ui/en.html) · [RTL Audit](https://alinanakar-click2all.github.io/rtl-vibe-ui/audit/) · [افزونهٔ بتا](extension/README.md) · [کالیبراسیون](calibration/README.md) · [گزارش تجاری](audit/README.md)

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

در [صفحهٔ انتشار](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/latest)، بستهٔ اسکیل و فایل `SHA256SUMS.txt` را از همان نسخه دریافت کنید. برای ۱٫۴٫۰ نام بسته `rtl-vibe-ui-1.4.0.zip` است. پس از تطبیق SHA-256، بسته را استخراج کنید. پوشهٔ `rtl-vibe-ui` را همراه تمام محتویات در مسیر اسکیل‌های میزبان قرار دهید. در Codex مسیر پیش‌فرض `~/.codex/skills/rtl-vibe-ui/SKILL.md` است. پیش از ارتقا از نسخهٔ قبلی و تغییرات محلی خود نسخهٔ پشتیبان بگیرید. پس از نصب، Codex را دوباره راه‌اندازی کنید.

```bash
# با GitHub CLI (≥ 2.90.0)
gh skill install alinanakar-click2all/rtl-vibe-ui skills/rtl-vibe-ui

# یا با npx skills
npx skills add alinanakar-click2all/rtl-vibe-ui --skill rtl-vibe-ui
```

## مستندات و پیش‌نمایش

[نقشهٔ راه](ROADMAP.md) · [فهرست کارها](docs/backlog.md) · [گزارش اسپرینت اول](docs/sprint-01/README.md)

- [راهنمای اصلی اسکیل](skills/rtl-vibe-ui/SKILL.md)
- [دموی رسمی](demo.html) را با فایل‌های همراه آفلاین باز کنید. نیازی به نصب فونت یا اتصال به سرویس بیرونی نیست.
- [شواهد و راهنمای انتشار 1.3.1](docs/release-1.3.1.md)
- [راهنمای آزمون‌های مرورگری](browser-check/README-BROWSER-TESTS.md)

## استفاده و ارزیابی

پس از نصب، از ایجنت بخواهید «با `$rtl-vibe-ui` فقط فاصلهٔ قبل از برچسب را در `.label { margin-left: 8px }` برای فارسی و انگلیسی بررسی کن. فایل را تغییر نده.»
در [پاسخ نمونه](skills/rtl-vibe-ui/examples/review.md) پیشنهاد اصلاح از تغییر واقعی و بررسی ایستا از آزمون مرورگر جدا شده است.

برای استفاده از تغییرات منتشرنشده، پوشهٔ محلی `skills/rtl-vibe-ui/` را با منابع همراه در اختیار میزبان قرار دهید. [مانیفست](skills/rtl-vibe-ui/manifest.json) قرارداد داخلی پروژه است. درخواست متنی کافی است.

- [پرامپت اصلی](skills/rtl-vibe-ui/prompts/main.md) و [بازبینی](skills/rtl-vibe-ui/prompts/review.md)
- [معماری](docs/architecture.md)، [امنیت و حریم خصوصی](docs/security.md) و [برنامه آزمون](docs/test-plan.md)
- [تحلیل شکاف و نقشه تغییرات](docs/gap-analysis.md)، [تحویل و اولویت‌ها](docs/delivery.md) و [تغییرات](CHANGELOG.md)
