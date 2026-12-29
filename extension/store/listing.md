# RTL Audit · Beta

نسخهٔ نمایشی 0.3.0-beta.1 و نسخهٔ عددی 0.3.0 برای Chrome 106 به بالا. دستهٔ پیشنهادی Developer Tools است.

## معرفی فارسی

جهت متن، کنتراست و سرریز صفحه را بررسی کنید، محل یافته‌ها را ببینید و در صورت تمایل خلاصه‌ها را روی دستگاه نگه دارید.

در یک صفحهٔ مجاز، افزونه را باز کنید و «بررسی زبانهٔ فعلی» را بزنید. یافته‌ها را با «نمایش محل» دنبال کنید. برای مقایسهٔ واکنش‌گرایی، ذخیرهٔ تاریخچه را روشن کنید، عرض پنجره را تغییر دهید و ممیزی را تکرار کنید. تاریخچه بدون نام صفحه است. امتیاز فقط به قواعد ایستا مربوط است. زمینه‌های تصویری، سندهای توکار، Shadow DOM و همهٔ حالت‌های تعامل بررسی نمی‌شوند. نتیجه به بازبینی انسانی نیاز دارد.

## English listing

Check RTL direction, text contrast, overflow and clipped controls on demand. Locate issues and optionally save local summaries.

Open RTL Audit on an authorized web page. Select English and Check current tab. Locate cycles through affected elements. Review mobile viewport configuration, horizontal clipping and contrast on simple backgrounds. Enable History and repeat after resizing to compare dimensions manually. Records have no page identifiers. Only static findings affect the score. Frames, shadow trees, image backgrounds and interaction flows need manual review. A scan is limited to 5,000 elements and does not certify accessibility.

## Dashboard and reviewer notes

- Single purpose — inspect right-to-left interface quality on the page selected by the user.
- activeTab grants temporary access following the toolbar action. scripting runs packaged checks and optional markers in that tab. storage keeps opt-in summaries and preference locally. No standing host access, remote code or backend.
- Data handling — page address, document contents and layout are processed on-device only. No off-device collection or sharing. Review the current dashboard disclosures against privacy.html, including local-only use, before certification.
- Reviewer test — no login. Open an ordinary HTTP(S) page with a form. Select English, scan, then Locate and Remove highlight. Turn on History, rescan, inspect History, clear and turn off. Chrome internal pages and protected tabs cannot be scanned.
- Upload only the extension ZIP with manifest.json at root. Use icon.png, fa.png and en.png (real popup over a staged sample page) and promo.png. Support at https://github.com/alinanakar-click2all/rtl-vibe-ui/issues.
- Before submission, host privacy.html and its fonts folder together on public HTTPS, verify the live link without login, enter it in the dashboard and verify developer contact, declarations, countries and public visibility. No store submission is performed by these scripts.

## منابع

[راهنمای تصاویر](https://developer.chrome.com/docs/webstore/images) · [حریم خصوصی](https://developer.chrome.com/docs/webstore/program-policies/privacy) · [کنتراست](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## بازتولید

در مسیر خروجی جدید و با Chromium کامل Playwright اجرا کنید. برای ZIP محتوای build را مستقیم در ریشهٔ آرشیو قرار دهید. فایل‌های این پوشه و fonts را جداگانه کنار تصاویر نگه دارید.

```sh
node scripts/build-extension.mjs build
node browser-check/check-extension.mjs build
node browser-check/store-preview.mjs build store-output
```
