# RTL Audit for Chrome · 0.3.1-beta.2

در نسخهٔ بتا «نمایش محل» را زیر هر گروه بزنید. شمارهٔ روی دکمه، محل بعدی را نشان می‌دهد. هر بار یک یافته از همان گروه نمایش داده می‌شود. برای قاعده‌های مربوط به سند، قاب دور نمای صفحه است. نشان بعد از ۶ ثانیه، با دکمهٔ برداشتن نشان یا با Escape در خود صفحه پاک می‌شود. پس از دو دقیقه، پیمایش به سند دیگر یا تغییر محتوای پویا دوباره بررسی کنید. اگر عنصر پنهان یا حذف شده باشد، محل قابل مشاهده نیست.

Select Locate to cycle through a group. The marker clears after six seconds, on dismissal or when Escape is received by the page. A viewport border indicates a document-level check. Scan again after navigation or when the two-minute session expires.

ZIP افزونه را در پوشه‌ای تازه استخراج کنید. در chrome://extensions حالت Developer mode را فعال و با Load unpacked پوشهٔ دارای manifest.json را انتخاب کنید. در یک صفحهٔ مجاز HTTP یا HTTPS، افزونه را باز و «بررسی زبانهٔ فعلی» را انتخاب کنید. Language رابط را می‌توانید با دکمهٔ English تغییر دهید.

نسخهٔ آزمایشی فقط در پاسخ به درخواست کاربر، سند اصلی را تا سقف ۵۰۰۰ عنصر بررسی می‌کند. قاب‌ها، Shadow DOM و جریان کامل تعامل پوشش داده نمی‌شوند. با فعال کردن تاریخچه، ۲۰ خلاصهٔ آخر روی دستگاه ذخیره می‌شود. خاموش کردن گزینه همه را پاک می‌کند. تغییر صفحه یا زبان را با اسکن دوباره بسنجید. برای حذف، در صفحهٔ افزونه‌ها Remove را انتخاب کنید. نصب روی پروفایل اصلی یا انتشار فروشگاهی خودکار انجام نمی‌شود.

Extract the archive. Open chrome://extensions, enable Developer mode, select Load unpacked and choose the folder containing manifest.json. Open the extension on an authorized HTTP(S) page and select English, then Check current tab. The popup shows a snapshot of the top document. Rerun after changes. No background scan or remote reporting. Optional history keeps up to 20 summaries locally until cleared or disabled.

از ریشهٔ مخزن با Node و در مسیر خروجی تازه بسازید.

```sh
node scripts/build-extension.mjs extension-output
node browser-check/check-extension.mjs extension-output
```

برای آزمون به وابستگی‌های browser-check و Chromium کامل Playwright در پروفایل موقت نیاز است. تست فقط با صفحهٔ ساختگی و محیط جدا اجرا شود. مجوزهای [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) و [scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting) برای اجرای درخواستی و storage برای تاریخچه استفاده می‌شوند.

Visual checks review solid sRGB text backgrounds, document overflow, horizontally clipped controls and the mobile viewport declaration. Resize and scan again at 320, 768 and 1440 CSS pixels. Visual signals do not affect the static score. Verify manually, especially for overlays, gradients, images, transformed content, inactive controls and intentional cropping. No accessibility certification is implied. Local history stores only scan time, viewport dimensions, score and two finding counts.

با «باز کردن خلاصه در داشبورد Pro» ابعاد، امتیاز، سرریز و شمارش قواعد از بخش پس از # به داشبورد می‌روند. دکمه فقط پس از بررسی موفق فعال است. این مسیر برای انتقال متن، نشانی یا تصویر نیست. مرورگر ممکن است نشانی اولیه را در تاریخچه نگه دارد. ذخیرهٔ پروژه در سایت اختیاری و جدا از تاریخچهٔ افزونه است.

Open summary in Pro opens the project dashboard with dimensions, score, overflow and rule counts in a URL fragment. It may appear briefly in browser history. No audited URL or content is included. Saving project stats on the site is optional.
