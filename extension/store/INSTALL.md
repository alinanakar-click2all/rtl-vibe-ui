# RTL Audit for Chrome · 0.3.1-beta.2

[GitHub Release](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/tag/rtl-audit-v0.3.1-beta.2) · [Privacy](https://alinanakar-click2all.github.io/rtl-vibe-ui/extension-privacy.html)

## نصب دستی روی Chrome دسکتاپ ۱۰۶ به بالا

۱. از بخش Assets همین انتشار فقط RTL-Audit-0.3.1-beta.2.zip را دریافت کنید. فایل‌های Source code برای نصب آماده نیستند. این بتا از فروشگاه Chrome توزیع نمی‌شود.
۲. هش را با SHA256SUMS.txt مقایسه کنید. در صورت اختلاف نصب نکنید. فایل ZIP را در پوشه‌ای تازه و دائمی استخراج کنید.
۳. در یک نمایهٔ آزمایشی به chrome://extensions بروید. Developer mode را روشن کنید، Load unpacked را بزنید و پوشه‌ای را انتخاب کنید که manifest.json مستقیماً در آن است. محدودیت سازمانی را دور نزنید.
۴. یک صفحهٔ آزمایشی مجاز HTTP یا HTTPS باز کنید. از منوی افزونه‌ها RTL Audit و سپس «بررسی زبانهٔ فعلی» را انتخاب کنید. روی «نمایش محل» بزنید. اگر زبانه از قبل باز بوده، صفحه را تازه‌سازی کنید. صفحات داخلی مرورگر قابل بررسی نیستند.
۵. تاریخچه اختیاری است. با خاموش کردن آن سوابق پاک می‌شوند. برای حذف افزونه در chrome://extensions گزینهٔ Remove را بزنید. به‌روزرسانی دستی است. برای نسخهٔ بعدی پوشهٔ جدید و هش همان نسخه را بررسی کنید.

## Desktop Chrome 106+ · manual install

1. Download RTL-Audit-0.3.1-beta.2.zip under Assets, not the generated Source code archives. Verify the SHA-256 against SHA256SUMS.txt before extracting to a new permanent folder. This is a GitHub beta outside the Chrome Web Store.
2. Use a test profile. Open chrome://extensions, enable Developer mode, select Load unpacked and choose the folder directly containing manifest.json. Respect managed browser restrictions.
3. On an authorized HTTP(S) test page, open RTL Audit, choose English, Check current tab, then Locate. Reload the test page if needed. Browser internal pages are unsupported.
4. Turn off optional History to clear entries. Remove via chrome://extensions. Updates require manual installation of a verified new build.

PowerShell
```powershell
Get-FileHash .\RTL-Audit-0.3.1-beta.2.zip -Algorithm SHA256
```

macOS / Linux
```sh
shasum -a 256 RTL-Audit-0.3.1-beta.2.zip
```

Permissions: activeTab and scripting for user-triggered checks and highlights, storage for opt-in local history. No remote reporting. Manual review required.

پس از بررسی، «باز کردن خلاصه در داشبورد Pro» را بزنید. فقط ابعاد، امتیاز، سرریز و تعداد موارد هر قاعده از بخش پس از # نشانی خوانده می‌شود. این بخش ممکن است در تاریخچهٔ مرورگر ظاهر شود. برای جلوگیری از اجرای هم‌زمان دو نسخه، بتای قبلی را در نمایهٔ آزمایشی غیرفعال کنید.

Disable the previous test build before loading this one. After scanning, choose Open summary in Pro. Only dimensions, score, overflow and rule counts pass via a URL fragment, which may briefly appear in browser history. Saving in the dashboard is optional.
