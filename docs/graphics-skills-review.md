# بررسی ۲۵ اسکیل گرافیکی برای rtl-vibe-ui

[گالری تعاملی محلی](images/operational-review/index.html) · [مرجع ۱۱](../skills/rtl-vibe-ui/references/11-visual-direction.md) · [ابزار سنجش](../browser-check/review-operational.mjs)

«عملی» یعنی کاربرد در نمونه یا ابزار مخزن، «راهنما» یعنی قاعدهٔ قابل انتقال و «موجود» یعنی بدون افزودن بخش مشابه. شمارش بر مبنای منابع است. برخی تغییرها از چند منبع الهام گرفته‌اند. هیچ‌یک از این اسکیل‌ها نصب نشد.

## نتیجهٔ مقایسه

| شاخص | قبل | بعد |
|---|---|---|
| نسبت کنتراست متن راهنمای جست‌وجو در پوستهٔ تیره | ۳٫۳۴ به ۱ | ۸٫۸۶ به ۱ |
| نسبت کنتراست همان متن در پوستهٔ روشن | ۴٫۶۱ به ۱ | ۷٫۱۸ به ۱ |
| فاصلهٔ لبهٔ پایین دکمهٔ ثبت از بالای صفحه، عرض ۳۹۰ | ۶۳۲ پیکسل | ۵۹۲ پیکسل |
| همان شاخص در عرض ۱۴۴۰ | ۵۱۴ پیکسل | ۴۸۵ پیکسل |
| ردیف‌های کامل جدول در نمای دسکتاپ | ۲ | ۲ |
| سرریز افقی سند در چهار حالت | صفر | صفر |

[اندازه‌گیری اولیه](images/operational-review/before.json) و [اندازه‌گیری نهایی](images/operational-review/after.json) با محتوای یکسان، فونت محلی، مرورگر یکسان و مقیاس ۱ ثبت شدند. اندازه‌ها ۱۴۴۰×۹۴۰ در دو پوسته و ۳۹۰×۸۴۴ و ۳۲۰×۷۴۰ در حالت روشن‌اند. جدول باریک همچنان پیمایش داخلی دارد. آزمون برش به دکمه، برچسب و عنوان محدود است. تکرار پس‌زمینه، شعاع و سایهٔ سه بخش قبلاً یکسان بود و بخش شبیه‌سازی اکنون سطح جدا دارد. این نشانه به معنی برتری قطعی طرح یا اثبات دسترس‌پذیری نیست.

| پیش از تغییر | پس از تغییر |
|---|---|
| ![دسکتاپ اولیه](images/operational-review/before-1440-light.png) | ![دسکتاپ منتخب](images/operational-review/after-1440-light.png) |
| ![موبایل اولیه](images/operational-review/before-390-light.png) | ![موبایل منتخب](images/operational-review/after-390-light.png) |
| ![تیره اولیه](images/operational-review/before-1440-dark.png) | ![تیره منتخب](images/operational-review/after-1440-dark.png) |

## سه کانسپت با محتوای ثابت

- [فرم مرحله‌ای](images/operational-review/concept-sequence.png) ورودی را در اولویت قرار می‌دهد و فهرست را پایین می‌برد.
- [میز کار دو ستونی](images/operational-review/after-1440-light.png) انتخاب شد. ثبت و مقایسه کنار هم هستند و فضای خالی زیر فرم به کنترل‌های شبیه‌سازی می‌رسد. در موبایل، فرم پیش از جدول قرار دارد.
- [فهرست عریض](images/operational-review/concept-ledger.png) برای مرور بیشتر کالا مناسب است اما فضای فرم باریک‌تر است.

دو گزینهٔ جایگزین صرفاً پیش‌طرح دسکتاپ هستند. فقط طرح منتخب در نمونهٔ نصب‌شده قرار دارد.

## هویت و خلاقیت

| ردیف | فایل اصلی | تصمیم | ارزش افزوده یا دلیل حفظ روش قبلی |
|---|---|---|---|
| 1 | [impeccable](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/SKILL.md) | راهنما | بازبینی نهایی بر اساس محل، اثر، اصلاح و بازآزمایی. فرمان‌ها و تنظیمات خارجی منتقل نشدند. |
| 2 | [art-direction](https://github.com/zstvns/design-skills/blob/main/skills/art-direction/SKILL.md) | عملی | سبک تصویر از موضوع موجودی انتخاب شد. بسته‌ها با سطوح گرم و پس‌زمینهٔ سبز تیره ساخته شدند. |
| 3 | [brand](https://github.com/zstvns/design-skills/blob/main/skills/brand/SKILL.md) | موجود | مرجع ۱۰ هویت فعلی را در اولویت می‌گذارد. برای نمونه لوگو یا هویت تجاری تازه نساختیم. |
| 4 | [parallel-concepts](https://github.com/Owl-Listener/designer-skills/blob/main/prototyping-testing/skills/parallel-concepts/SKILL.md) | عملی | سه چیدمان با دادهٔ یکسان ساخته شد. تفاوت در کانون و گروه‌بندی است. |
| 5 | [canvas-design](https://github.com/anthropics/skills/blob/main/skills/canvas-design/SKILL.md) | راهنما | انتخاب یک نقش‌مایه و ارزیابی فضای خالی. گردش‌کار تولید پوستر وارد اسکیل وب نشد. |

## ترکیب‌بندی

| ردیف | فایل اصلی | تصمیم | ارزش افزوده یا دلیل حفظ روش قبلی |
|---|---|---|---|
| 6 | [web-design](https://github.com/zstvns/design-skills/blob/main/skills/web-design/SKILL.md) | راهنما | راهبرد بصری تابع هدف صفحه و دارایی‌های موجود است. قواعد بازطراحی برند کنار گذاشته شد. |
| 7 | [landing-page-design](https://github.com/elayadesign/ai-design-skills/blob/main/skills/landing-page-design/SKILL.md) | راهنما | پیشنهاد، شاهد و اقدام باید کنار هم دیده شوند. در نمونهٔ عملیاتی فضای تبلیغاتی لازم نبود. |
| 8 | [layout-grid](https://github.com/Owl-Listener/designer-skills/blob/main/ui-design/skills/layout-grid/SKILL.md) | عملی | کنترل شبیه‌سازی زیر فرم رفت و فهرست در ستون بازتر باقی ماند. |
| 9 | [spacing-system](https://github.com/Owl-Listener/designer-skills/blob/main/ui-design/skills/spacing-system/SKILL.md) | عملی | فاصله‌های سربرگ و نوار اطلاع‌رسانی فشرده شد و اقدام اصلی بالاتر آمد. |
| 10 | [visual-hierarchy](https://github.com/Owl-Listener/designer-skills/blob/main/ui-design/skills/visual-hierarchy/SKILL.md) | عملی | تأکید بر فرم و جدول، کاهش وزن پنل شبیه‌سازی و نمایش انتخاب تب با خط و ضخامت متن. |

## رنگ و تایپوگرافی

| ردیف | فایل اصلی | تصمیم | ارزش افزوده یا دلیل حفظ روش قبلی |
|---|---|---|---|
| 11 | [color-palette](https://github.com/jezweb/claude-skills/blob/main/plugins/design-assets/skills/color-palette/SKILL.md) | موجود | مرجع ۰۳ نقش‌های رنگ را دارد. تولید تعداد ثابتی سایه برای همهٔ برندها لازم نیست. |
| 12 | [dark-mode-design](https://github.com/Owl-Listener/designer-skills/blob/main/ui-design/skills/dark-mode-design/SKILL.md) | عملی | وضوح متن راهنمای جست‌وجو در پوستهٔ تیره اصلاح و اندازه‌گیری شد. |
| 13 | [typography-scale](https://github.com/Owl-Listener/designer-skills/blob/main/ui-design/skills/typography-scale/SKILL.md) | موجود | مرجع ۰۲ تناسب حروف فارسی و لاتین را پوشش می‌دهد. مقیاس لاتین ثابت تحمیل نشد. |
| 14 | [critique-color](https://github.com/Owl-Listener/designer-skills/blob/main/visual-critique/skills/critique-color/SKILL.md) | عملی | رنگ محاسبه‌شدهٔ راهنمای جست‌وجو روی سطح مات، پیش و پس از تغییر مقایسه شد. |
| 15 | [critique-typography](https://github.com/Owl-Listener/designer-skills/blob/main/visual-critique/skills/critique-typography/SKILL.md) | راهنما | نقطه‌ها، دنبالهٔ حروف و شناسهٔ ترکیبی در اندازهٔ واقعی بررسی شوند. |

## تصویر و آیکون

| ردیف | فایل اصلی | تصمیم | ارزش افزوده یا دلیل حفظ روش قبلی |
|---|---|---|---|
| 16 | [icon-design](https://github.com/omer-metin/skills-for-antigravity/blob/main/skills/icon-design/SKILL.md) | عملی | آیکون بازخوانی همراه برچسب فارسی است و نام کنترل را تکرار نمی‌کند. |
| 17 | [icon-system](https://github.com/Owl-Listener/designer-skills/blob/main/design-systems/skills/icon-system/SKILL.md) | راهنما | شبکه و ضخامت مشترک همراه سنجش وزن دیداری در اندازهٔ نهایی. |
| 18 | [illustration-style](https://github.com/Owl-Listener/designer-skills/blob/main/ui-design/skills/illustration-style/SKILL.md) | راهنما | برای هر تصویر، شکل کلی، نور، نقش رنگ و نقطهٔ کانونی تعیین شود. |
| 19 | [illustration-flat](https://github.com/MengTo/Skills/blob/main/agent-skills/illustration/illustration-flat/SKILL.md) | راهنما | وضوح شکل در اندازهٔ کوچک و متن فارسی زنده. سبک خاص شخصیت‌ها تحمیل نشد. |
| 20 | [illustration-isometric-v2](https://github.com/MengTo/Skills/blob/main/agent-skills/illustration/illustration-isometric-v2/SKILL.md) | عملی | تصویر اصلی SVG دست‌ساز با هندسهٔ تکرارپذیر و نور یکسان روی وجه‌ها. |
| 21 | [responsive-images](https://github.com/thedaviddias/Front-End-Checklist/blob/main/skills/responsive-images/SKILL.md) | راهنما | اندازهٔ منبع بر پایهٔ محل نمایش، نسبت ابعاد و برش ویژهٔ موبایل. تصویر نمونه برداری است. |

## نقد و پرداخت

| ردیف | فایل اصلی | تصمیم | ارزش افزوده یا دلیل حفظ روش قبلی |
|---|---|---|---|
| 22 | [critique-composition](https://github.com/Owl-Listener/designer-skills/blob/main/visual-critique/skills/critique-composition/SKILL.md) | عملی | تکرار قاب‌ها و تغییر دیدپذیری اقدام و ردیف‌ها ثبت شد. هشدار تکرار به‌تنهایی حکم حذف نیست. |
| 23 | [critique-brand-consistency](https://github.com/Owl-Listener/designer-skills/blob/main/visual-critique/skills/critique-brand-consistency/SKILL.md) | راهنما | مقایسه با دارایی‌های مصوب همان پروژه. فایل‌های اختصاصی منبع الزامی نیستند. |
| 24 | [motion-system](https://github.com/Owl-Listener/designer-skills/blob/main/design-systems/skills/motion-system/SKILL.md) | موجود | مرجع ۰۵ زمان‌بندی و کاهش حرکت را پوشش می‌دهد. تصویر سه‌بعدی ثابت ماند. |
| 25 | [data-visualization](https://github.com/Owl-Listener/designer-skills/blob/main/ui-design/skills/data-visualization/SKILL.md) | موجود | مرجع ۰۸ انتخاب نمودار، واحد و مقایسه‌پذیری را پوشش می‌دهد. دادهٔ ساختگی برای نمودار جدید تولید نشد. |

## آزمون و دامنه

- ۷۹ آزمون Playwright موفق بود. ۶۵ مورد Chromium و برای Firefox و WebKit هرکدام هفت مورد دسترس‌پذیری اجرا شد. ارزیابی بصری دستی روی خروجی Chrome بود. بازبینی‌های دستی گزارش‌شده در آزمون دسترس‌پذیری همچنان مستقل‌اند.
- Node از ۱۲۰ آزمون، ۱۱۹ موفق و یک مورد اجرا‌نشده به علت مجوز symlink ویندوز داشت. بررسی ساختار بانک ۸۲ سناریویی و اعتبارسنجی هر دو نسخه موفق بود. شش سناریوی تازه با معرفی مرجع ۱۱ به نسخهٔ نصب‌شده ارزیابی شدند. انتخاب خودکار مرجع جداگانه سنجیده نشد.
- برای بازتولید از ریشهٔ مخزن، ابتدا `node browser-check/review-operational.mjs before 90f7038` و سپس `node browser-check/review-operational.mjs after` را اجرا کنید. فایل‌های تصویری و JSON متناظر بازنویسی می‌شوند. اجرای اول فقط HTML و CSS پیشین را از Git با همان داده و منطق نمونه بار می‌گیرد. آزمون‌های اصلی با `node --test tests/*.test.mjs` و `npm --prefix browser-check test` اجرا می‌شوند.
- این ابزار به نمونهٔ محلی پروژه محدود است. اسکیل نصب‌شده دستورالعمل‌های عمومی را دارد و به Playwright یا سرویس خارجی وابسته نیست. ارزیابی زیبایی و تشخیص اهمیت یک هشدار همچنان نیاز به مشاهده و قضاوت دارد.
