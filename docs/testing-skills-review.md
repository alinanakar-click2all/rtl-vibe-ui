# بررسی چهار بستهٔ آزمون برای rtl-vibe-ui

از ۳۰ عنوان، ۲۹ فایل اصلی از Skills on AI بررسی شد. برای عنوان نخست فایل مستقلی با نام دقیق پیدا نشد. [تعریف جعبه‌خاکستری](https://www.checkpoint.com/cyber-hub/cyber-security/what-is-gray-box-testing/) مبنای بررسی روش با دسترسی محدود به وضعیت داخلی بود. پیوند هر عنوان دیگر به فایل بررسی‌شده می‌رسد.

«ادغام» یعنی نکتهٔ تازه در راهنما یا آزمون وارد شد. «موجود» یعنی راهکار اصلی از قبل پوشش داشت و بخش مستقلی به آن اختصاص نیافت. «راهنما» یعنی معیار انتخاب و گزارش آمده و اجرای زیرساخت یا مطالعهٔ انسانی انجام نشده است. گزارش در مخزن می‌ماند و همراه اسکیل بارگذاری نمی‌شود.

## مهندسی آزمون

| ردیف | منبع | تصمیم | تفاوت با وضعیت قبلی و دامنهٔ کاربرد |
|---|---|---|---|
| 1 | gray-box-testing | روش | وضعیت فارسی و تمرکز با شمارندهٔ مستقل گیرنده سنجیده شد. آزمون تازه خطای تلاش آفلاین را آشکار کرد. |
| 2 | [integration-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/integration-testing/SKILL.md) | ادغام | در هر آزمون مشخص شود کدام اجزا واقعی و کدام جایگزین هستند. صف و گیرندهٔ حافظه‌ای با هم آزموده شدند. |
| 3 | [end-to-end-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/end-to-end-testing/SKILL.md) | موجود | مسیر کامل را به کارهای پرهزینه محدود کردیم. مسیر مرورگر تا گیرندهٔ ساختگی ادامه دارد. |
| 4 | [regression-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/regression-testing/SKILL.md) | ادغام | پس از بازتولید خطا، حالت مجاور «هنوز ارسال نشده» هم بررسی شد. |
| 5 | [acceptance-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/acceptance-testing/SKILL.md) | ادغام | معیار رفتاری و قید کیفی اندازه‌پذیر را پیش از اجرا تعیین کنید. تأیید مالک محصول جداست. |
| 6 | [functional-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/functional-testing/SKILL.md) | موجود | سناریوهای OP-01 تا OP-07 قبلاً ورودی و خروجی مورد انتظار دارند. |
| 7 | [unit-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/unit-testing/SKILL.md) | موجود | آزمون‌های مستقل تبدیل، تاریخ و فرمان وجود دارند. چارچوب جدید لازم نبود. |
| 8 | [system-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/system-testing/SKILL.md) | موجود | جدول مسئولیت لایه‌ها از قبل شواهد مرورگر و سامانهٔ واقعی را تفکیک می‌کند. |
| 9 | [shift-left-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/shift-left-testing/SKILL.md) | ادغام | خطا را در نخستین لایه‌ای بازتولید کنید که رفتار را واقعاً نشان می‌دهد. خطای متن در مرورگر دیده شد. |
| 10 | [fitness-function-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/fitness-function-testing/SKILL.md) | ادغام | تصمیم معماری ۰۰۰۲ با مقایسهٔ اثر انگشت فونت در تست قرارداد کنترل می‌شود. |

## رابط فارسی و RTL

| ردیف | منبع | تصمیم | تفاوت با وضعیت قبلی و دامنهٔ کاربرد |
|---|---|---|---|
| 11 | [localization-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/localization-testing/SKILL.md) | ادغام | متن واقعی فارسی و شناسهٔ ترکیبی در سناریوی بازیابی استفاده شد. زبان‌های دیگر باید مستقل سنجیده شوند. |
| 12 | [screen-reader-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/screen-reader-testing/SKILL.md) | ادغام | گفتار مورد انتظار و شنیده‌شده، تأخیر، تکرار، زبان و تمرکز ثبت شوند. بررسی نقش DOM به‌تنهایی کافی نیست. |
| 13 | [accessibility-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/accessibility-testing/SKILL.md) | موجود | مرجع ۰۷ و مجموعهٔ دسترس‌پذیری آزمون خودکار را از ارزیابی دستی جدا می‌کنند. |
| 14 | [usability-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/usability-testing/SKILL.md) | ادغام | هدف بدون معرفی کنترل‌ها داده شود. تکمیل مستقل، کمک، خطا و بازیابی جدا ثبت شوند. |
| 15 | [ui-ux-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/ui-ux-testing/SKILL.md) | موجود | ارزیابی کارشناسی در مرجع ۱۰ است. ترجیح کاربر از موفقیت رفتاری در بخش کاربری جدا شد. |
| 16 | [visual-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/visual-testing/SKILL.md) | موجود | مقایسهٔ پایدار تصویر و بازبینی تغییرات در مرجع ۰۷ پوشش داده شده است. |
| 17 | [playwright-testing-with-javascript](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/playwright-testing-with-javascript/SKILL.md) | ادغام | در آزمون جدید از نام دسترس‌پذیر، وضعیت قابل مشاهده و تمرکز استفاده شد. حرکت تغییر جهت پیش از نمونه‌گیری کشو تمام می‌شود. |
| 18 | [field-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/field-testing/SKILL.md) | ادغام | شواهد شبیه‌ساز و دستگاه واقعی برچسب جدا دارند. آزمون میدانی اجرا نشد. |

## عملکرد و بازیابی

| ردیف | منبع | تصمیم | تفاوت با وضعیت قبلی و دامنهٔ کاربرد |
|---|---|---|---|
| 19 | [performance-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/performance-testing/SKILL.md) | ادغام | توزیع زمان، خطا، اندازهٔ نمونه و بازیابی در شرایط همسان گزارش شوند. |
| 20 | [load-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/load-testing/SKILL.md) | راهنما | بار عادی را از جهش و اوج جدا کنید. شمار فرمان‌های حافظه‌ای نمایندهٔ ترافیک شبکه نیست. |
| 21 | [stress-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/stress-testing/SKILL.md) | راهنما | پس از فشار، بازیابی و داده‌های باقی‌مانده را بسنجید. آزمون تا نقطهٔ شکست خارج از دامنه بود. |
| 22 | [benchmark-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/benchmark-testing/SKILL.md) | ادغام | دو اندازهٔ داده، یک اجرای گرم‌سازی و پنج تکرار ثابت برای هر اندازه بررسی شد. |
| 23 | [peak-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/peak-testing/SKILL.md) | راهنما | افزایش تدریجی، اوج پایدار و بازگشت را جدا از جهش ناگهانی بسنجید. |
| 24 | [failover-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/failover-testing/SKILL.md) | راهنما | جابجایی به سرویس پشتیبان را از اتصال مجدد تفکیک کنید. محیط نمونه سرویس جایگزین ندارد. |
| 25 | [disaster-recovery-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/disaster-recovery-testing/SKILL.md) | راهنما | زمان بازیابی و آخرین رکورد قابل بازیابی با اهداف مصوب مقایسه شوند. صف حافظه‌ای شاهد بازیابی نسخهٔ پشتیبان نیست. |
| 26 | [chaos-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/chaos-testing/SKILL.md) | ادغام | در نمونهٔ محدود، گم‌شدن پاسخ و سپس قطع اتصال کنترل شد. پس از اتصال، اثر تکراری بررسی شد. |

## فرایند و تضمین کیفیت

| ردیف | منبع | تصمیم | تفاوت با وضعیت قبلی و دامنهٔ کاربرد |
|---|---|---|---|
| 27 | [test-driven-development](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/test-driven-development/SKILL.md) | ادغام | آزمون جدید ابتدا با پیام نادرست شکست خورد و پس از اصلاح پیام موفق شد. |
| 28 | [decision-record-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/decision-record-testing/SKILL.md) | ادغام | آزمون به تصمیم فعال پیوند خورد. تغییر نسخهٔ فونت نیازمند بازبینی تصمیم و انتظار آزمون است. |
| 29 | [compliance-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/compliance-testing/SKILL.md) | ادغام | نسخهٔ الزام، مدرک خودکار و موارد بازبینی دستی تفکیک شدند. گواه انطباق صادر نشد. |
| 30 | [a-b-testing](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/a-b-testing/SKILL.md) | راهنما | برای مطالعهٔ درخواستی، تخصیص ثابت، معیار اصلی، معیار محافظ و قاعدهٔ توقف پیشاپیش تعیین شوند. ردیابی نصب نشد. |

## شواهد عملی

- [سناریوی OP-05](../browser-check/tests/recovery-lab.spec.mjs) در عرض ۴۰۰ پیکسل پیش از اصلاح به‌درستی شکست خورد. پس از گم شدن پاسخ، گیرنده یک اثر داشت ولی اعلان آفلاین پیام «در صف» می‌داد. [نمونهٔ اصلاح‌شده](../skills/rtl-vibe-ui/examples/recovery-lab.mjs) وضعیت نامطمئن را حفظ می‌کند. پس از اتصال، دو دریافت و فقط یک اثر ثبت شد. حالت در صف پیش از اولین ارسال هم کنترل شد.
- در اجرای اول مرورگر ۶۹ از ۷۷ آزمون موفق شد. هفت اجرا به علت راه‌اندازی Firefox در محیط محدود و یک اجرا به دلیل نمونه‌گیری حرکت کشو در LTR شکست خورد. در [آزمون کشو](../browser-check/tests/demo.spec.mjs) حرکت تنظیم جهت پیش از سنجش تمام می‌شود. بدون تغییر آستانه، سه تکرار هر جهت و سپس اجرای کامل موفق شد. اجرای نهایی با مرورگرهای نصب‌شده و بدون تلاش مجدد خودکار، ۶۳ آزمون Chromium، هفت Firefox و هفت WebKit را گذراند. دو موتور اخیر فقط مجموعهٔ دسترس‌پذیری را اجرا کردند. موارد نیازمند بازبینی دستی از جمله کنتراست و تطبیق نام دکمه با متن همچنان باید جدا بررسی شوند.
- آزمون محلی با Node v26.15.1 و [صف حافظه‌ای](../skills/rtl-vibe-ui/examples/recovery-fixtures.mjs) برای هر اندازه یک بار گرم و پنج بار زمان‌گیری شد. در هر نوبت فرمان‌ها ساخته و در صف قرار گرفتند، پاسخ هر ارسال گم شد، تلاش آفلاین و سپس تلاش متصل انجام شد. زمان شامل بررسی‌هاست. میانه برای ۱۰۰ فرمان ۰٫۷۰ میلی‌ثانیه و برای ۵۰۰ فرمان ۱٫۴۳ میلی‌ثانیه بود. در همهٔ تکرارها تعداد اثرها با تعداد فرمان‌ها برابر ماند. این اعداد محلی، بدون شبکه، پایگاه داده و هم‌زمانی هستند.
- [قرارداد بسته](../tests/skill-contract.test.mjs) اکنون فایل فونت را با [تصمیم ۰۰۰۲](decisions/0002-preview-font.md) تطبیق می‌دهد. اعتبارسنجی ساختاری پروژه و نسخهٔ نصب‌شده موفق بود. Node از ۱۲۰ آزمون، ۱۱۹ موفق و یک مورد اجرا‌نشده به علت مجوز ساخت پیوند نمادین ویندوز داشت.
- [مرجع ۰۹](../skills/rtl-vibe-ui/references/09-operational-acceptance.md) تنها محل افزایش دستورالعمل‌هاست. [بانک ارزیابی](../skills/rtl-vibe-ui/evals/cases.json) از ۶۵ به ۷۰ سناریو رسید. اعتبار ساختار همه بررسی شد. پاسخ رفتاری فقط برای پنج مورد جدید بررسی شد.
- آزمون انسانی، شنیدن خروجی واقعی صفحه‌خوان، دستگاه فیزیکی، ترافیک واقعی، تعویض سرور، بازیابی پشتیبان و آزمایش واقعی A/B انجام نشدند. هیچ سرویس، ردیاب یا وابستگی جدیدی نصب نشد.

## اجرای دوباره

از ریشهٔ مخزن `node --test tests/*.test.mjs` و برای مجموعهٔ مرورگر `npm --prefix browser-check test -- --retries=0` را با مرورگرهای پروژه اجرا کنید. برای بررسی متمرکز، `npm --prefix browser-check test -- recovery-lab.spec.mjs --grep "offline retry"` دو مسیر صف را اجرا می‌کند.
