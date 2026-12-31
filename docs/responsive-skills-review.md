# بررسی طراحی واکنش‌گرا و تجربهٔ موبایل فارسی

[نمونهٔ تعاملی نقش](../skills/rtl-vibe-ui/examples/responsive-lab.html) · [گالری قبل و بعد](images/responsive-review/index.html) · [راهنمای اسکیل](../skills/rtl-vibe-ui/references/07-checklist.md#42-mobile-browser-and-installed-pwa)

## نتیجهٔ ده پیشنهاد

| قابلیت | تغییر نسبت به پوشش قبلی | محل استفاده |
|---|---|---|
| انتخاب استراتژی | قواعد انتخاب بر اساس مقایسه یا ویرایش رکورد | راهنما |
| تبدیل کامپوننت | پنجرهٔ وسط صفحه به پنل پایین یا دو ستون در فضای کوتاه تبدیل می‌شود | انتخاب‌گر عملیاتی |
| دسترسی شست | نقشهٔ هندسی اختیاری برای هر دو دست | نمونهٔ نقش |
| صفحه‌کلید | کاهش شبیه‌سازی‌شدهٔ ارتفاع و نمایش فیلد فعال در کنار راهنمای موجود | نمونه و آزمون |
| اولویت محتوا | تقسیم به پنج سطح و نگه‌داشتن قیمت و اقدام در دسترس | راهنما و مشخصات تاشو |
| فارسی | حفظ اتصال متن، کد مستقل، عدد و واحد و فیلتر فارسی | نمونه و ارزیابی |
| کشف نقاط شکست | پویش عرض و ثبت تغییر تعداد ستون‌ها و سرریز | اسکریپت بازبینی |
| ممیزی موبایل | شمارندهٔ زنده، برخورد هدف‌ها در تست و رد موانع تکمیل | بدون نمرهٔ کل |
| آزمایشگاه | عرض، چرخش، جهت، اندازهٔ متن، پوسته، حاشیه، کیبورد و لمس | HTML مستقل با فونت پروژه |
| گردش‌کار | جست‌وجو تا رسید آزمایشی و بازگشت | سه موتور مرورگر |

برای امتحان، «سرو» را جست‌وجو کنید، دستهٔ طبیعت و حاشیهٔ سفید را برگزینید و به مرحلهٔ ارسال بروید. نشانی ساختگی بنویسید، پست را انتخاب کنید و چرخش را بزنید. در ویرایش دوباره، مبلغ ۵۳۰٬۰۰۰ تومان، رنگ و نشانی باید حفظ شوند. ثبت آزمایشی فرم را پاک می‌کند و اطلاعات به شبکه ارسال نمی‌شود. عرض انتخابی بزرگ‌تر از پنجره در قاب بیرونی قابل پیمایش است. شمارنده فقط محتوای فروشگاه را می‌سنجد.

## منابع و تصمیم‌ها

بررسی از روی محتوای منتشرشده و بخش‌های قابل بازیابی هر مدخل در Skills.sh انجام شد. دسترسی مستقیم به متن کامل بعضی مدخل‌ها محدود بود. اسکیل‌های خارجی نصب یا اجرا نشدند. ستون تصمیم کاربرد پیشنهادی هر منبع در همین پروژه را نشان می‌دهد.

### چیدمان

| شماره | منبع | تصمیم |
|---|---|---|
| 1 | [web-css-container-queries](https://www.skills.sh/therealvandad/claude-web-skills/web-css-container-queries) | عرض والد مبنای شبکهٔ محصول شد. قواعد وابسته به Tailwind وارد نشد. |
| 2 | [web-css-fluid-typography](https://www.skills.sh/therealvandad/claude-web-skills/web-css-fluid-typography) | تیتر شناور با حدهای وابسته به اندازهٔ متن در نمونهٔ فارسی به کار رفت. |
| 3 | [responsive-craft](https://www.skills.sh/dragoon0x/everything-design-taste/responsive-craft) | پویش عرض به عرض و بررسی دو طرف مرز به روش ارزیابی اضافه شد. |
| 4 | [responsive-and-multi-device](https://www.skills.sh/jpoindexter/design-and-ai-skills/responsive-and-multi-device) | اهمیت اطلاعات و امکان تکمیل کار، معیار تغییر تراکم و جای عملیات شد. |
| 5 | [flutter-build-responsive-layout](https://www.skills.sh/flutter/agent-plugins/flutter-build-responsive-layout) | اندازه‌گیری فضای محلی به نمونهٔ وب منتقل شد. نیازی به ویجت Flutter نیست. |

### تعامل موبایل

| شماره | منبع | تصمیم |
|---|---|---|
| 6 | [mobile-ux-optimizer](https://www.skills.sh/curiositech/some_claude_skills/mobile-ux-optimizer) | نقشهٔ تقریبی چپ و راست برای مقایسه در نمونه فعال است. دسترسی واقعی به اندازهٔ دست وابسته است. |
| 7 | [mobile-navigation](https://www.skills.sh/vanman2024/ai-dev-marketplace/mobile-navigation) | بازگشت از ارسال به کالا، نگهداری انتخاب و بازیابی فوکوس آزمایش شد. برای یک محصول نوار مقصدهای متعدد اضافه نشد. |
| 8 | [bottom-sheet](https://www.skills.sh/nexu-io/motion-anything/bottom-sheet) | انتخاب‌گر کوتاه در گوشی از پایین باز می‌شود. بستن صریح، دکمهٔ انصراف و رفتار بومی dialog حفظ شد. |
| 9 | [touch-target](https://www.skills.sh/dragoon0x/optik/touch-target) | شمارندهٔ اهداف کوچک‌تر از ۴۴ پیکسل در نمونه و آزمون برخورد بین کنترل‌ها اضافه شد. این عدد سیاست نمونه است. |
| 10 | [accordion-patterns](https://www.skills.sh/dragoon0x/everything-design-taste/accordion-patterns) | مشخصات فرعی چاپ در details قرار دارد. قیمت و اقدام خرید بیرون آن می‌مانند. |

### فرم و داده

| شماره | منبع | تصمیم |
|---|---|---|
| 11 | [better-forms](https://www.skills.sh/danieldxd/myapp-skills/better-forms) | اعتبارسنجی بومی نشانی، برچسب و enterkeyhint به کار رفت. تکمیل خودکار دادهٔ شخصی در نمونهٔ آزمایشی خاموش است. |
| 12 | [wizard-stepper](https://www.skills.sh/thedaviddias/ux-patterns-for-developers/wizard-stepper) | ویرایش پیش از تأیید، نمایش مبلغ و حفظ پیش‌نویس در مسیر کوتاه سفارش آزموده شد. |
| 13 | [search-ux](https://www.skills.sh/owl-listener/designer-skills/search-ux) | جست‌وجوی نام و کد، دسته و نتیجهٔ خالی اضافه شد. برای یک کالای نمونه موتور پیشنهاد لازم نیست. |
| 14 | [table-design](https://www.skills.sh/dragoon0x/everything-design-taste/table-design) | قرارداد موجود جدول قابل پیمایش حفظ شد. برای مقایسه، هم‌ترازی اعداد بر تبدیل به کارت اولویت دارد. |
| 15 | [ryux-forms](https://www.skills.sh/ryuxdsgn/design-intelligence/ryux-forms) | فرم ارسال تک‌ستونه و خواندن دوبارهٔ مبلغ نهایی بدون تکرار قواعد فرم موجود. |

### دستگاه‌ها

| شماره | منبع | تصمیم |
|---|---|---|
| 16 | [safe-area-handling](https://www.skills.sh/aver005/agent-skills/safe-area-handling) | مالکیت حاشیه‌های فیزیکی از قبل مستند بود. حاشیهٔ واقعی CSS برای پنل و شبیه‌ساز جدا به کار رفت. |
| 17 | [mobile-webapp-ux](https://www.skills.sh/swyxio/skills/mobile-webapp-ux) | مسیر کامل خرید در هر عرض تا رسید و بازگشت به فهرست بررسی شد. |
| 18 | [pwa-expert](https://www.skills.sh/curiositech/some_claude_skills/pwa-expert) | پوشش قبلی بازیابی و اتصال مجدد حفظ شد. ثبت آزمایشی محلی نیازی به نصب سرویس‌ورکر ندارد. |
| 19 | [edge-to-edge-adaptive-ui](https://www.skills.sh/gdvega/super-android-kotlin-firebase-skill/edge-to-edge-adaptive-ui) | اصل بازچینی هنگام تغییر فضای پنجره پذیرفته شد. شبیه‌سازی لولای سخت‌افزاری انجام نشد. |
| 20 | [ipados-design-guidelines](https://www.skills.sh/ehmo/platform-design-skills/ipados-design-guidelines) | راهنمای فهرست و جزئیات در فضای تقسیم‌شده اضافه شد. API بومی iPad وارد نشد. |

### ارزیابی

| شماره | منبع | تصمیم |
|---|---|---|
| 21 | [responsive-testing](https://www.skills.sh/jovd83/responsive-testing/responsive-testing) | ۱۳ اندازه همراه با تعویض عرض و ارتفاع در سه موتور به آزمون‌ها اضافه شد. |
| 22 | [ux-mobile-responsiveness-audit](https://www.skills.sh/uxcel-lab/product-skills/ux-mobile-responsiveness-audit) | خروجی شامل خطای قابل بازتولید و موانع تکمیل است. امتیاز تجمیعی ممکن است خطای بحرانی را پنهان کند. |
| 23 | [mobile-testing](https://www.skills.sh/thedaviddias/front-end-checklist/mobile-testing) | آزمون لمس شبیه‌سازی‌شده جدا از آزمون عادی و شواهد دستگاه واقعی گزارش می‌شود. |
| 24 | [browser-qa](https://www.skills.sh/affaan-m/ecc/browser-qa) | بررسی هندسه با کنترل نتیجهٔ عمل، اعتبارسنجی، حفظ انتخاب و مبلغ همراه شد. |
| 25 | [browserstack-automate](https://www.skills.sh/testland/qa/browserstack-automate) | ماتریس مرورگر و اندازه ثبت شد. از سرویس ابری و حساب خارجی استفاده نشد. |

## مقایسهٔ واقعی انتخاب‌گر

تصویر مبنا از نمونهٔ موجود ثبت شد. برای بازتولید، اسکریپت همان نمونه را یک بار بدون قسمت Adaptive picker و بار دیگر با آن اجرا می‌کند.

| پنجره | قبل | بعد |
|---|---|---|
| ۳۹۰ × ۸۴۴ | [وسط صفحه با عرض ۳۵۲](images/responsive-review/before-390.png) | [عرض ۳۹۰ و متصل به پایین](images/responsive-review/after-390.png) |
| ۸۴۴ × ۳۹۰ | [ارتفاع ۳۵۸، بخشی از کنترل‌ها بیرون دید](images/responsive-review/before-844.png) | [ارتفاع حدود ۲۷۱، نمایش دو ستون و کنترل‌ها](images/responsive-review/after-844.png) |
| ۱۲۸۰ × ۹۰۰ | [عرض ۵۱۲](images/responsive-review/before-1280.png) | [هش تصویر یکسان](images/responsive-review/after-1280.png) |

[فروشگاه موبایل](images/responsive-review/shop-390.png) و [فروشگاه دسکتاپ](images/responsive-review/shop-1280.png) تازه ساخته شدند و خط پایهٔ قبلی ندارند.

## شواهد و محدودیت‌ها

- ۱۳۶ آزمون Playwright موفق شامل ۹۴ آزمون قبلی و ۴۲ اجرای جدید. در Chromium و Firefox و WebKit، برای هر موتور ۱۳ گردش خرید همراه با چرخش و یک مورد تنظیمات شامل متن دوبرابر، جهت LTR و حاشیه و کیبورد شبیه‌سازی‌شده اجرا شد.
- عرض‌های ۳۲۰، ۳۶۰، ۳۷۵، ۳۹۰، ۴۱۲ و ۴۳۰ با ارتفاع ۸۴۴، عرض‌های ۶۰۰ و ۷۶۸ با ارتفاع ۱۰۲۴ و عرض‌های ۱۰۲۴، ۱۲۸۰، ۱۴۴۰، ۱۹۲۰ و ۲۵۶۰ با ارتفاع ۹۰۰ بررسی شدند. در هر مورد عرض و ارتفاع در میانهٔ خرید جابه‌جا شدند.
- در Chromium انتخاب‌گر در ۲۶ هندسه بررسی شد. پس از تغییر اندازه‌های متوالی، جست‌وجو حفظ شد و لمس شبیه‌سازی‌شدهٔ نتیجه پنل را بست.
- از ۳۲۰ تا ۱۴۴۰ با گام یک پیکسل، سرریز افقی فهرست نمونه در ۲٬۲۴۲ حالت صفر بود. مرز تغییر یک به دو ستون برای متن عادی ۶۴۰ و برای متن دوبرابر ۱۲۸۰ بود. این‌ها مرزهای مشاهده‌شدهٔ نمونه‌اند. اسکریپت دربارهٔ کیفیت هنری یا همهٔ انواع بریدگی قضاوت نمی‌کند.
- Node با ۱۱۹ موفق، صفر شکست و یک مورد اجرا‌نشده به دلیل محدودیت ساخت پیوند نمادین ویندوز پایان یافت. ارزیابی‌های اسکیل از ۸۸ به ۹۲ رسید. اعتبارسنجی ساختاری و تطبیق فایل‌های منبع با نصب انجام شد. اجرای مستقل فقط‌خواندنی با ارجاع صریح به مرجع به چهار پرسش پاسخ داد.
- خروجی دسترس‌پذیری نمونه‌های قبلی مواردی مانند کنتراست و تطابق نام و برچسب را برای بررسی دستی علامت زد. موفقیت آزمون‌ها تأیید کامل دسترس‌پذیری نیست. صفحه‌کلید واقعی، دسترسی شست، صفحه‌خوان، لولای گوشی تاشو و عملکرد روی سخت‌افزار فیزیکی تأیید نشده‌اند.
- فایل آزمایشگاه ۱۰٬۷۱۰ بایت است. فایل اصلی SKILL.md در این دور تغییر نکرد. تصویرها و اسکریپت‌های بازبینی خارج از بستهٔ نصب هستند.

[آزمون مسیر خرید](../browser-check/tests/responsive-lab.spec.mjs) · [کد تولید شواهد](../browser-check/review-responsive.mjs)

برای بازتولید تصاویر، لمس و پویش عرض، از ریشهٔ پروژه `node browser-check/review-responsive.mjs` را اجرا کنید.
