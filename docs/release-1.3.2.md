# RTL Vibe UI ۱٫۳٫۲

این نسخه برای رفع اشکالات نمونه‌ها و بهبود تکرارپذیری بسته‌سازی آماده شده است. [صفحهٔ انتشارهای عمومی](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases) مرجع دریافت نسخه‌های منتشرشده است.

## تغییرات قابل مشاهده

- در تقویم، تغییر برنامه مهلت نهایی را جابه‌جا نمی‌کند. عبور از مهلت هشدار دارد و روز انتخابی در نمای هفته مشخص است.
- فرم مشتری فقط فیلدهای فعال را در رویداد محلی `customer-submitted` تحویل می‌دهد. بستن منوی عملیات، تمرکز را به آغازگر برمی‌گرداند.
- در بایگانی، انتخاب کار و مسیر سند در دسترس‌اند. مدارک پرسنلی از انتخاب پروندهٔ مشتری جدا شده‌اند. نام پیوست در نمونهٔ گفتگو خواناتر است.
- در کارتابل، دامنه و علت درخواست، مسئول هر مرحله، مسیر پیش‌بینی‌شده و سابقهٔ واقعی تفکیک شده‌اند.
- وضعیت چاپ در سربرگ قرار دارد. متن بارکد و QR جداست. اختلاف مجوزها نشانهٔ متنی دارد. انتخاب ردیف داشبورد و خواندن سنجهٔ حرکت بهبود یافته است.

## دریافت و کنترل

از انتشار دارای تگ `v1.3.2` دو فایل `rtl-vibe-ui-1.3.2.zip` و `SHA256SUMS.txt` را با هم دریافت کنید. پیش از استخراج، در همان پوشه این فرمان PowerShell را اجرا کنید.

```powershell
$file = 'rtl-vibe-ui-1.3.2.zip'
$hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $file).Hash
if ((Get-Content -Raw -LiteralPath SHA256SUMS.txt).Trim() -ne "$hash  $file") {
    throw 'Checksum mismatch'
}
```

از تغییرات محلی نسخهٔ پشتیبان بگیرید. پوشهٔ کامل اسکیل را طبق [راهنمای نصب](../README.md#نصب) جایگزین کنید. فایل ZIP شامل ۷۰ فایل است. ذخیرهٔ بدون فشرده‌سازی اختلاف خروجی ناشی از نسخه‌های کتابخانهٔ فشرده‌سازی را حذف کرده است.

## حدود ارزیابی

[جمع‌بندی اسپرینت](sprint-01/release-decision.md) به نسخهٔ کاری پیش از شماره‌گذاری مربوط است. معیارهای پذیرش دادهٔ ساختگی، شبیه‌سازی، نمونهٔ محلی و راهنمای طراحی را پوشش می‌دهند. احراز هویت و مجوز سمت سرور، آزمون صفحه‌خوان واقعی و اسکن فیزیکی بارکد در این شواهد تأیید نشده‌اند.

## English summary

This patch fixes scheduling deadlines, conditional form payloads, keyboard focus, archive selection, workflow tracking, permission comparisons and printed labels. The examples use synthetic data. Download the ZIP and SHA256SUMS.txt from the same tagged release, verify the checksum and back up local customizations before replacing the skill folder.
