# گزارش حرکت و تعامل فارسی

[آزمایشگاه زنده](../skills/rtl-vibe-ui/examples/motion-lab.html) · [مقایسهٔ تصویری](images/motion-review/index.html) · [مرجع حرکت](../skills/rtl-vibe-ui/references/05-motion.md)

## نتیجه برای ده پیشنهاد

| پیشنهاد | پیش از این دور | خروجی قابل بررسی |
|---|---|---|
| انتخاب سبک | راهنمای هدف حرکت | قواعد شفاف متناسب با سناریو، گردشگری ۳، گزارش ۱ و فروشگاه ۲ |
| Hero | قواعد عمومی ورود | [کویر](images/motion-review/hero-1280.png) با عبارت فارسی یکپارچه و ترسیم مسیر |
| نشانگر | تفکیک لمس و ماوس | تغییر زاویه و نور تصویر، بازنشانی هنگام خروج |
| فیزیک | قواعد ژست | فنر میرا با مقصد دقیق و لغو بدون ثبت انتخاب |
| داشبورد | منع حرکت متراکم | [نمودار](images/motion-review/chart-390.png) با تغییر شفافیت و ثبات مقادیر و نسبت‌ها |
| فروشگاه | مسیر جایگزین ژست | [سفال](images/motion-review/shop-1280.png) با انتخاب رنگ، دکمه و سبد آزمایشی |
| پس‌زمینه | محدودیت تزئینات | نور و عمق محدود، بدون حلقهٔ دائمی |
| انتقال | جهت منطقی | سه نمای درون یک سند با تاریخچه، بدون آزمون میان دو سند مستقل |
| شدت | رعایت کاهش حرکت | پنج سطح، سرعت و منحنی قابل تنظیم با اولویت تنظیم سیستم |
| آزمایشگاه | راهنمای نوشتاری حرکت | فایل مستقل ۱۹٬۱۲۴ بایتی با پیش‌نمایش و اندازه‌گیری محلی |

فایل HTML را در مرورگر باز کنید. حرکت کویر را تکرار کنید، سپس کاهش حرکت را روشن کنید. در فروشگاه رنگ را با کشیدن و بار دیگر با صفحه‌کلید تغییر دهید. با برگشت مرورگر و تغییر جهت، حرکت بین نماها را مقایسه کنید. انتخاب خودکار از قواعد سناریو استفاده می‌کند. سبد به سرویس خرید متصل نیست.

## بررسی منابع

هر پیوند به راهنمای همان اسکیل می‌رسد. بررسی بر محتوای راهنماها متمرکز بود. آزمون‌ها روی قابلیت‌های منتقل‌شده اجرا شدند. هیچ بستهٔ اجرایی تازه‌ای نصب نشد.

### روایت و اسکرول

| ردیف | منبع | تصمیم و کاربرد |
|---|---|---|
| 1 | [scroll-driven-animations](https://github.com/x3allamerican/design-skills/blob/main/skills/scroll-driven-animations/SKILL.md) | نگاشت اسکرول به پیشرفت محدود، با حفظ اسکرول طبیعی و نمایش ثابت |
| 2 | [gsap-scrolltrigger](https://github.com/greensock/gsap-skills/blob/main/skills/gsap-scrolltrigger/SKILL.md) | آزمون بازگشت، بازیابی موقعیت و تغییر اندازه وارد راهنما شد. نصب افزونه ضرورتی نداشت. |
| 3 | [subtle-parallax](https://github.com/x3allamerican/design-skills/blob/main/skills/subtle-parallax/SKILL.md) | جابه‌جایی محدود لایهٔ تزئینی کویر با اسکرول |
| 4 | [text-reveal-and-stagger](https://github.com/x3allamerican/design-skills/blob/main/skills/text-reveal-and-stagger/SKILL.md) | آشکارسازی عبارت یکپارچه برای حفظ اتصال و نیم‌فاصلهٔ فارسی |
| 5 | [line-draw-animation](https://github.com/x3allamerican/design-skills/blob/main/skills/line-draw-animation/SKILL.md) | ترسیم مسیر SVG با یک خط و نمایش فوری مسیر کامل در حالت ایستا |

### عمق و انتقال

| ردیف | منبع | تصمیم و کاربرد |
|---|---|---|
| 6 | [z-axis-and-depth](https://github.com/x3allamerican/design-skills/blob/main/skills/z-axis-and-depth/SKILL.md) | عمق با لایه‌های تصویر و تغییر زاویهٔ محدود، بدون دوربین سه‌بعدی |
| 7 | [mask-cutouts-and-edge-treatment](https://github.com/x3allamerican/design-skills/blob/main/skills/mask-cutouts-and-edge-treatment/SKILL.md) | محدود کردن برش به تصویر تزئینی برای حفظ متن و حلقهٔ فوکوس |
| 8 | [hover-state-systems](https://github.com/x3allamerican/design-skills/blob/main/skills/hover-state-systems/SKILL.md) | فعال‌سازی جلوه فقط برای نشانگر دقیق با امکان مکث روی عنصر و بازنشانی هنگام خروج |
| 9 | [view-transitions](https://github.com/thedaviddias/Front-End-Checklist/blob/main/skills/view-transitions/SKILL.md) | تداوم جهت در تاریخچه و مسیر جایگزین فوری. نمونه از جابه‌جایی درون سند استفاده می‌کند. |
| 10 | [gsap-timeline](https://github.com/greensock/gsap-skills/blob/main/skills/gsap-timeline/SKILL.md) | هماهنگی زمان چند جلوه و لغو گروهی با امکانات مرورگر |

### تعامل و وضعیت

| ردیف | منبع | تصمیم و کاربرد |
|---|---|---|
| 11 | [micro-interaction-spec](https://github.com/Owl-Listener/designer-skills/blob/main/interaction-design/skills/micro-interaction-spec/SKILL.md) | تعیین محرک، نتیجه و رفتار هنگام قطع تعامل در راهنما |
| 12 | [gesture-responses](https://github.com/dylantarre/animation-principles/blob/main/skills/05-by-animation-type/gesture-responses/SKILL.md) | دنبال کردن مستقیم اشاره و بازگشت فنری از مکان واقعی رهاسازی |
| 13 | [forms-inputs](https://github.com/dylantarre/animation-principles/blob/main/skills/07-by-ui-element/forms-inputs/SKILL.md) | فرم قبلاً پوشش داشت. شدت حداقلی برای ورود مکرر داده به جدول انتخاب اضافه شد. |
| 14 | [lists-grids](https://github.com/dylantarre/animation-principles/blob/main/skills/07-by-ui-element/lists-grids/SKILL.md) | اندازه‌گیری گروهی، شناسهٔ پایدار و حفظ فوکوس در بازچینی به راهنما اضافه شد. |
| 15 | [exit-animations](https://github.com/dylantarre/animation-principles/blob/main/skills/05-by-animation-type/exit-animations/SKILL.md) | خروج قبلاً پوشش داشت. نسخهٔ موقت عنصر نباید هدف فوکوس یا خوانش دوباره شود. |

### گرافیک سه‌بعدی

| ردیف | منبع | تصمیم و کاربرد |
|---|---|---|
| 16 | [threejs-animation](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-animation/SKILL.md) | معیار نیاز به بررسی فضایی و جایگزین ثابت پذیرفته شد. پخش مدل سه‌بعدی خارج از نیاز نمونه است. |
| 17 | [threejs-interaction](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-interaction/SKILL.md) | محاسبهٔ موقعیت نسبت به محدودهٔ بوم و کنترل مستقل در DOM به راهنما رفت. |
| 18 | [threejs-shaders](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-shaders/SKILL.md) | هزینهٔ شیدر باید جدا سنجیده شود. برای این تصویر، SVG کافی بود. |
| 19 | [threejs-postprocessing](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-postprocessing/SKILL.md) | حذف مرحله‌های پرهزینه روی دستگاه ضعیف در راهنما، بدون زنجیرهٔ افکت تازه |
| 20 | [threejs-performance](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-performance/SKILL.md) | کاهش وضوح، توقف رندر پنهان و آزادسازی منابع به‌عنوان معیار بررسی |

### ژست و کیفیت اجرا

| ردیف | منبع | تصمیم و کاربرد |
|---|---|---|
| 21 | [gesture-patterns](https://github.com/Owl-Listener/designer-skills/blob/main/interaction-design/skills/gesture-patterns/SKILL.md) | لغو و دکمهٔ جایگزین از قبل موجود بود. اکنون روی انتخاب رنگ آزمون عملی دارد. |
| 22 | [carousels-sliders](https://github.com/dylantarre/animation-principles/blob/main/skills/07-by-ui-element/carousels-sliders/SKILL.md) | کنترل دستی حفظ شد. چرخ‌وفلک خودکار برای انتخاب رنگ ضرورتی نداشت. |
| 23 | [motion-budget-discipline](https://github.com/x3allamerican/design-skills/blob/main/skills/motion-budget-discipline/SKILL.md) | انتخاب شدت بر اساس هدف کاربر و محدود کردن کانون‌های توجه |
| 24 | [gsap-performance](https://github.com/greensock/gsap-skills/blob/main/skills/gsap-performance/SKILL.md) | سنجش فاصله‌های زمانی پس از گرم‌شدن و بررسی نمونه‌های کند مستقل از کتابخانه |
| 25 | [motion-audit](https://github.com/dylantarre/animation-principles/blob/main/v2/skills/motion-audit/SKILL.md) | مقایسهٔ سه لحظه در دو عرض و دو حالت با شواهد قابل تکرار |

## شواهد

- ۱۱۹ آزمون Node موفق و یک آزمون پیوند نمادین به دلیل محدودیت دسترسی ویندوز اجرا نشد. ۹۴ آزمون مرورگر موفق، شامل پنج آزمون آزمایشگاه در هر سه موتور Chromium، Firefox و WebKit.
- [آزمون‌های آزمایشگاه](../browser-check/tests/motion-lab.spec.mjs) نتیجهٔ نهایی، تاریخچه و جهت، کشیدن و لغو، صفحه‌کلید، کاهش حرکت و قطع پخش را بررسی می‌کنند.
- شش سناریو به مجموعهٔ ارزیابی اضافه شد. اعتبارسنجی منبع و نصب موفق بود. بررسی مستقل نصب با یک درخواست شش‌بخشی و ارجاع مستقیم به مرجع انجام شد. این اجرا فعال‌شدن خودکار اسکیل را نمی‌سنجد.
- در عرض‌های ۳۹۰ و ۱۲۸۰، تصاویر عادی زمان‌های ۰، ۴۸۰ و ۹۸۰ میلی‌ثانیه متفاوت بودند. در هر عرض هر سه تصویر کاهش حرکت با تصویر پایانی عادی هش یکسان داشتند. این مقایسه میان دو حالت نمونهٔ جدید است. از نسخهٔ پیشین صحنهٔ معادل در دست نبود.

### اندازه‌گیری محلی

اجرای `node browser-check/review-motion.mjs` از ریشهٔ پروژه [فایل داده](images/motion-review/timing.json) و تصاویر را بازتولید می‌کند. Chrome 159.0.8154.113 بدون پنجره، ارتفاع ۹۰۰ پیکسل، یک نوبت گرم‌شدن و سه بار پخش برای هر ترکیب.

| عرض | فاصله‌های ثبت‌شدهٔ کویر | گزارش | فروشگاه | میانه در هر صحنه | صدک ۹۵ در هر صحنه |
|---|---|---|---|---|---|
| ۱۲۸۰ | ۱۷۱ | ۸۹ | ۱۱۱ | ۱۶٫۷ ms | ۱۶٫۸ ms |
| ۳۹۰ | ۱۷۱ | ۹۰ | ۱۱۱ | ۱۶٫۷ ms | ۱۶٫۸ ms |

از ۷۴۳ فاصلهٔ ثبت‌شده میان فراخوانی‌های requestAnimationFrame هیچ‌کدام بیش از ۵۰ میلی‌ثانیه نبودند. این سنجش پخش خودکار، هزینهٔ واقعی GPU، تأخیر لمس، عملکرد روی گوشی فیزیکی یا تجربهٔ کاربران واقعی را مشخص نمی‌کند. برای مقایسهٔ سرعت با نسخهٔ قبلی خط پایهٔ معادل نداریم.
