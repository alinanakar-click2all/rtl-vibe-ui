# RTL Audit for Chrome · 0.1.0-alpha.3

ZIP افزونه را در پوشه‌ای تازه استخراج کنید. در chrome://extensions حالت Developer mode را فعال و با Load unpacked پوشهٔ دارای manifest.json را انتخاب کنید. در یک صفحهٔ مجاز HTTP یا HTTPS، افزونه را باز و «بررسی زبانهٔ فعلی» را انتخاب کنید. Language رابط را می‌توانید با دکمهٔ English تغییر دهید.

نسخهٔ آزمایشی فقط در پاسخ به درخواست کاربر، سند اصلی را تا سقف ۵۰۰۰ عنصر بررسی می‌کند. قاب‌ها، Shadow DOM، CSS و جریان کامل تعامل پوشش داده نمی‌شوند. نتیجهٔ تجمیعی در پنجرهٔ افزونه است و با بسته شدن آن از بین می‌رود. تغییر صفحه یا زبان را با اسکن دوباره بسنجید. برای حذف، در صفحهٔ افزونه‌ها Remove را انتخاب کنید. نصب روی پروفایل اصلی یا انتشار فروشگاهی خودکار انجام نمی‌شود.

Extract the archive. Open chrome://extensions, enable Developer mode, select Load unpacked and choose the folder containing manifest.json. Open the extension on an authorized HTTP(S) page and select English, then Check current tab. The popup shows a snapshot of the top document. Rerun after changes. No background scan, storage or remote reporting is included.

از ریشهٔ مخزن با Node و در مسیر خروجی تازه بسازید.

```sh
node scripts/build-extension.mjs extension-output
node browser-check/check-extension.mjs extension-output
```

برای آزمون به وابستگی‌های browser-check و Chromium کامل Playwright در پروفایل موقت نیاز است. تست فقط با صفحهٔ ساختگی و محیط جدا اجرا شود. مجوزهای [activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) و [scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting) به همین منظور انتخاب شده‌اند.
