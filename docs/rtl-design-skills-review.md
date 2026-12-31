# بررسی ۲۵ اسکیل طراحی و گردش‌کار برای rtl-vibe-ui

هر پیوند به فایل اصلی منبع می‌رسد. عنوان «نمونه» نشان می‌دهد نکته در نمونهٔ اجرایی یا آزمون آن به کار رفت. «راهنما» یعنی بخشی از پیشنهاد به قواعد مستقل از چارچوب افزوده شد. «موجود» یعنی راهکار هم‌پوشان بود. برخی منابع به یک تغییر مشترک منتهی شدند.

تغییرات آموزشی فقط در [مرجع ۰۴](../skills/rtl-vibe-ui/references/04-components.md) و [مرجع ۰۸](../skills/rtl-vibe-ui/references/08-operational-workflows.md) قرار گرفتند. فایل اصلی اسکیل، بسته‌های نرم‌افزاری و ابزارهای موردنیاز تغییر نکردند.

## فارسی و چندزبانگی

| ردیف | منبع | تصمیم | مقایسه و محدوده |
|---|---|---|---|
| 1 | [RTL Text](https://github.com/SSShooter/mind-elixir-core/blob/master/skills/rtl-text/SKILL.md) | راهنما | مرجع ۰۱ جهت متن را توضیح می‌داد. در ۰۴ هندسهٔ شاخه‌ها، حرکت بوم و ویرایش برچسب جدا شدند. وابستگی به Mind Elixir وارد نشد. |
| 2 | [rtl](https://github.com/GetStream/stream-chat-react-native/blob/develop/.claude/skills/rtl/SKILL.md) | راهنما | کنترل آینه‌سازی خودکار میزبان برای جلوگیری از دوبار برگرداندن جهت به ۰۴ افزوده شد. قواعد خاص React Native منتقل نشد. |
| 3 | [i18n-localization](https://github.com/sickn33/agentic-awesome-skills/blob/main/skills/i18n-localization/SKILL.md) | راهنما | به بررسی زبان و جهت، تطبیق جای‌خالی‌های نام‌دار، صورت‌های جمع و زبان جایگزین در برچسب و خطا افزوده شد. |
| 4 | [i18n-translations](https://github.com/handsontable/handsontable/blob/develop/.claude/skills/i18n-translations/SKILL.md) | نمونه | آزمون جست‌وجو در فهرست و انتخاب‌گر، متن موقت را از متن نهایی جدا می‌کند. API جدول Handsontable لازم نیست. |
| 5 | [typography](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/typography/SKILL.md) | موجود | مرجع ۰۲ به‌طور خاص فونت، خوانایی، فاصله و ارقام فارسی را پوشش می‌دهد. قواعد کلی تکرار نشد. |

## معماری طراحی و مؤلفه‌ها

| ردیف | منبع | تصمیم | مقایسه و محدوده |
|---|---|---|---|
| 6 | [design-system-patterns](https://github.com/wshobson/agents/blob/main/plugins/ui-design/skills/design-system-patterns/SKILL.md) | راهنما | مرجع ۰۳ لایه‌های توکن را داشت. بررسی مصرف‌کنندگان نام‌های مستعار و تغییر هر پوسته پیش از تغییر نام به ۰۴ افزوده شد. |
| 7 | [visual-design-foundations](https://github.com/wshobson/agents/blob/main/plugins/ui-design/skills/visual-design-foundations/SKILL.md) | موجود | مراجع ۰۲، ۰۳، ۱۰ و ۱۱ برای رنگ، ریتم بصری و سلسله‌مراتب کافی بودند. پالت و مقیاس ثابت وارد نشد. |
| 8 | [responsive-design](https://github.com/wshobson/agents/blob/main/plugins/ui-design/skills/responsive-design/SKILL.md) | راهنما | در کنار قواعد کانتینر مرجع ۰۱، بررسی یک مؤلفه در پنل باریک و صفحهٔ عریض با عرض ثابت مرورگر اضافه شد. |
| 9 | [web-component-design](https://github.com/wshobson/agents/blob/main/plugins/ui-design/skills/web-component-design/SKILL.md) | راهنما | در قرارداد مؤلفه، مالک وضعیت از نحوهٔ ترکیب محتوا و عملیات اختیاری تفکیک شد. |
| 10 | [design-tokens-sync](https://github.com/southleft/figma-console-mcp/blob/main/skills/design-tokens-sync/SKILL.md) | راهنما | پیش‌نمایش تفاوت، تعارض نام و ارجاع حل‌نشده پیش از همگام‌سازی. هیچ اتصال یا نوشتنی در Figma انجام نشد. |
| 11 | [vercel-composition-patterns](https://github.com/vercel-labs/agent-skills/blob/main/skills/composition-patterns/SKILL.md) | راهنما | وضعیت‌های ناسازگار به حالت‌های نام‌دار تبدیل شوند و API موجود حفظ شود. الگوی اختصاصی React الزامی نشد. |
| 12 | [vercel-react-best-practices](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md) | راهنما | در توالی فرایند، خواندن‌های مستقل از نوشتن‌های وابسته تفکیک شدند. بهینه‌سازی مختص Next.js وارد نشد. |

## تجربهٔ کاربر

| ردیف | منبع | تصمیم | مقایسه و محدوده |
|---|---|---|---|
| 13 | [microcopy](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/microcopy/SKILL.md) | نمونه | پیام اعتبارسنجی اصلاح‌شده و پیام موفقیت منقضی پاک می‌شوند. نمونهٔ فارسی برای پاسخ نامعلوم در ۰۸ آمده است. |
| 14 | [anticipatory-design](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/anticipatory-design/SKILL.md) | راهنما | پیشنهاد قابل رد با علت، دامنه و اعتبار زمانی مشخص. ویرایش دستی حفظ می‌شود و تأیید قبلی انتقال نمی‌یابد. |
| 15 | [interaction-design](https://github.com/wshobson/agents/blob/main/plugins/ui-design/skills/interaction-design/SKILL.md) | موجود | مرجع ۰۵ حرکت و کاهش آن و مرجع ۰۴ بازخورد را پوشش می‌دهند. جلوهٔ بصری تازه لازم نبود. |
| 16 | [mobile-first-design](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/mobile-first-design/SKILL.md) | موجود | طراحی برای عرض کم در مراجع ۰۱، ۰۴ و ۰۷ وجود دارد. آزمون تازه هم در عرض ۴۰۰ پیکسل اجرا شد. |
| 17 | [user-centred-design](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/user-centred-design/SKILL.md) | موجود | مرجع ۱۰ هدف و هزینهٔ خطا و مرجع ۰۹ مشاهدهٔ کاربر را پوشش می‌دهند. پژوهش واقعی انجام نشد. |
| 18 | [customer-journey-map](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/customer-journey-map/SKILL.md) | راهنما | در ۰۸ یک مسیر موفق و یک وقفه دنبال می‌شود. اصطکاک مشاهده‌شده از فرضیه جدا می‌شود. |

## فرم و دسترس‌پذیری

| ردیف | منبع | تصمیم | مقایسه و محدوده |
|---|---|---|---|
| 19 | [forms-specialist](https://github.com/Community-Access/accessibility-agents/blob/main/skills/forms-specialist/SKILL.md) | نمونه | فرم چندمرحله‌ای نمونه از متن فارسی و شناسهٔ ترکیبی استفاده می‌کند. اصلاح عنوان و ویرایش یادداشت پس از ارسال آزموده شد. شرایط استفادهٔ مجدد از پاسخ در ۰۸ ثبت شد. |
| 20 | [keyboard-navigator](https://github.com/Community-Access/accessibility-agents/blob/main/skills/keyboard-navigator/SKILL.md) | نمونه | تمرکز روی ورودی پس از ترکیب متن و بازگشایی انتخاب‌گر بررسی شد. جداسازی جهت میانبرهای لاتین در ۰۴ آمده است. |
| 21 | [live-region-controller](https://github.com/Community-Access/accessibility-agents/blob/main/skills/live-region-controller/SKILL.md) | نمونه | برای متن موقت جست‌وجو، وضعیت نتایج تغییر نمی‌کند. اعلان کهنهٔ فرم پس از اصلاح حذف می‌شود. خروجی صوتی نیازمند ارزیابی انسانی است. |
| 22 | [accessibility-compliance](https://github.com/wshobson/agents/blob/main/plugins/ui-design/skills/accessibility-compliance/SKILL.md) | موجود | مرجع ۰۶ و چک‌لیست ۰۷ کنترل‌های مرتبط را پوشش می‌دهند. نتیجهٔ خودکار برای ادعای انطباق کافی نیست. |

## گردش‌کار سازمانی

| ردیف | منبع | تصمیم | مقایسه و محدوده |
|---|---|---|---|
| 23 | [state-diagram](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/state-diagram/SKILL.md) | راهنما | به قواعد وضعیت، رویداد و پیش‌شرط و وضعیت قبل و بعد در یک ردیف قابل بررسی اضافه شد. |
| 24 | [sequence-diagram](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/sequence-diagram/SKILL.md) | راهنما | برای پاسخ دیررس، ترتیب رویدادها، شاهد تحویل و مسئول پیگیری مشخص می‌شود. |
| 25 | [swimlane-diagram](https://github.com/skills-on-ai/skills-on-ai/blob/main/skills/swimlane-diagram/SKILL.md) | راهنما | در انتقال میان ثبت‌کننده و بازبین، دادهٔ منتقل‌شده، مالک بعدی، رسید و نسخه مشخص می‌شود. تولید نمودار اجباری نیست. |

## گزارش اجرا

- از ۲۵ منبع، پنج مورد در نمونه یا آزمون، ۱۴ مورد در راهنما و شش مورد در بخش‌های قبلی پوشش داده شدند. این اعداد شمار منابع‌اند.
- [سه سناریوی مرورگر](../browser-check/tests/operational-lab.spec.mjs) پیش از تغییر [نمونهٔ محلی](../skills/rtl-vibe-ui/examples/operational-lab.mjs) شکست خوردند. دو مورد هنگام تایپ موقت درخواست ساخته بودند و در سومین مورد پیام اعتبارسنجی پس از اصلاح باقی مانده بود.
- بعد از تغییر، تایپ آزمایشی «۰۰۰۷۲» در انتخاب‌گر و فهرست بدون درخواست میانی، حفظ متن و تمرکز، یک نتیجه با شناسهٔ دقیق و صفر ثبت را نشان داد. انتخاب‌گر پس از بازگشایی همان عبارت را دوباره پذیرفت. در فرم، یادداشت حفظ شد و پس از ویرایش پیام قدیمی پاک شد.
- مجموعهٔ اصلی مرورگر ۷۹ موفق داشت. ۶۵ مورد Chromium و برای Firefox و WebKit هرکدام هفت مورد دسترس‌پذیری. سه سناریوی یادشده در هر یک از دو موتور اخیر با پیکربندی موقت هم اجرا شدند و شش اجرای اضافه موفق بود. این بررسی از رویدادهای مصنوعی ترکیب متن استفاده کرد. صفحه‌کلید واقعی موبایل و گفتار صفحه‌خوان آزموده نشدند.
- در Node از ۱۲۰ آزمون، ۱۱۹ موفق بودند. یک مورد به علت محدودیت ساخت پیوند نمادین در ویندوز اجرا نشد. ساختار هر ۷۶ مورد [بانک ارزیابی](../skills/rtl-vibe-ui/evals/cases.json) کنترل شد. ابزار مستقل نسخهٔ نصب‌شده برای شش سناریوی جدید، دو مرجع را خواند و پاسخ داد. این ارزیابی هدایت‌شده با معرفی مرجع است و انتخاب خودکار مرجع را نمی‌سنجد.
- اعتبارسنجی ساختاری نسخهٔ مخزن و نسخهٔ نصب‌شده موفق بود. هیچ کد یا وابستگی از منابع خارجی وارد نشد. هیچ تغییری در سامانهٔ عملیاتی، دادهٔ واقعی یا فایل طراحی خارجی انجام نشد.

## بازاجرا

از ریشهٔ مخزن با وابستگی‌های موجود، `node --test tests/*.test.mjs` و `npm --prefix browser-check test` را اجرا کنید. برای تکرار سه سناریوی اصلی در Chromium از `npm --prefix browser-check test -- operational-lab.spec.mjs --grep "IME commits|invalid hidden tab"` استفاده کنید.
