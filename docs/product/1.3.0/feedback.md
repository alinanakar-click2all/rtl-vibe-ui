# دور نخست بازخورد RTL Vibe UI

## وضعیت اولیه

در بررسی 2026-12-27، شاخهٔ release/1.3.0-rc.1 و برچسب v1.3.0-rc.1 هر دو روی a45d949 بودند. درخت کار پاک و main روی 32ad6cf بود. Pages غیرفعال بود و شاخهٔ gh-pages وجود نداشت. شمارندهٔ API برای هر چهار پیوست صفر و جست‌وجوی Issues بدون نتیجه بود. از شمارندهٔ دریافت نمی‌توان تعداد کاربران را استنباط کرد. برای بازسازی نسخهٔ قبلی از خروجی ساخت همان برچسب استفاده کنید. [نسخهٔ آزمایشی](https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/tag/v1.3.0-rc.1) ثابت می‌ماند.

## نتیجهٔ انتشار سایت

[سایت فارسی](https://alinanakar-click2all.github.io/rtl-vibe-ui/) و [نسخهٔ انگلیسی](https://alinanakar-click2all.github.io/rtl-vibe-ui/en.html) با تأیید مالک از ریشهٔ شاخهٔ مستقل gh-pages با HTTPS اجباری در دسترس‌اند. [استقرار موفق](https://github.com/alinanakar-click2all/rtl-vibe-ui/actions/runs/52064459854) روی b15f2c8a6689dadb87000731ce1300296155f25a انجام شد. محتوا از بستهٔ rtl-vibe-feedback-preview.zip با SHA256 برابر D89FA3A49209FD4CCA3E5F1100D1D21F747AF43998CA02D2933C55DB8FABDC82 به همراه نشانگر .nojekyll ساخته شد.

در Chrome با عرض ۳۹۰ پیکسل، هش هر ۴۱ فایل عمومی با نسخهٔ محلی یکسان بود. در هر شش صفحه جهت، عرض و بارگیری وزیرمتن بررسی شد. در دو صفحهٔ اصلی جست‌وجو و جزئیات، بازگشت فوکوس، حفظ جست‌وجو پس از تغییر زبان و بزرگ‌نمایی تصویر فرم عربی بررسی شدند. پیوندهای ثبت نتیجه و درخواست تجاری کنترل شدند و هیچ گزارشی ارسال نشد.

برای به‌روزرسانی، خروجی scripts/build-site.mjs را در پوشهٔ تازه بسازید و فقط فایل‌های عمومی بازبینی‌شده را در gh-pages ثبت کنید. برای بازگرداندن این نسخه، در شاخهٔ انتشار وب یک ثبت تازه از درخت b15f2c8 بسازید. برای بازگشت به وضعیت پیش از اولین انتشار، می‌توان Pages را از تنظیمات مخزن غیرفعال کرد.

## آزمایش پنج دقیقه‌ای

۱. زبان صفحه، مرورگر و عرض پنجره را ثبت کنید. در دموی سفارش‌ها با صفحه‌کلید INV-27 را جست‌وجو کنید.

۲. مبلغ دو نتیجه را مقایسه کنید. جزئیات سفارش گران‌تر را باز کنید و با Escape ببندید. زبان دمو را تغییر دهید. ثبت کنید کدام بخش نیازمند حدس یا پیمایش اضافه بود.

۳. اگر اسکیل را در محیط جداگانه نصب کرده‌اید، در نشست تازه درخواست زیر را هم اجرا کنید. نتیجهٔ اجرای اسکیل را مستقل از دموی سایت گزارش کنید.

> $rtl-vibe-ui یک صف فارسی با سفارش‌های فرضی INV-27/A و INV-27/B بساز. در عرض ۳۲۰ پیکسل امکان مقایسهٔ شناسه و مبلغ را فراهم کن. هنگام بستن جزئیات جست‌وجو را حفظ کن و فوکوس را به همان سطر برگردان.

## Five-minute test

Record page language, browser and viewport. Search the demo for INV-27 using the keyboard. Compare both totals and open the more expensive order. Press Escape, then switch the demo language. Note any extra scrolling or guesswork.

If you installed the preview in a separate environment, try this in a fresh session. Report it separately from the website demo.

> $rtl-vibe-ui Build a Persian queue with fictional orders INV-27/A and INV-27/B. Keep IDs and totals comparable at 320px. Preserve search and restore focus to the same row after closing details.

[ثبت نتیجه در GitHub · Share a public result](https://github.com/alinanakar-click2all/rtl-vibe-ui/issues/new?title=%5B1.3.0-rc.1%5D%20Feedback)

فقط از دادهٔ ساختگی استفاده کنید. اطلاعات شخصی، کد خصوصی یا گزارش امنیتی در درخواست عمومی درج نشود.

## معیار پذیرش و تحلیل

در دمو دو نتیجه باید باقی بمانند. INV-27/B با ۱٬۳۸۰٬۰۰۰ تومان از INV-27/A با ۱٬۲۴۵٬۰۰۰ تومان گران‌تر است. بلافاصله پس از Escape فوکوس باید روی دکمهٔ همان سطر باشد. پس از تغییر زبان، مقدار جست‌وجو و دو شناسه ثابت می‌مانند. برای خروجی تولیدی، داده‌ها ممکن است متفاوت باشند.

هدف دور نخست ۱۰ آزمون مستقل است. شرکت هر فرد در هر مسیر فقط یک بار شمارش می‌شود. نصب موفق نیاز به اجرای اسکیل در نشست جدید دارد. گزارش ناقص از مخرج نرخ تکمیل کنار گذاشته و جدا شمارش شود. شکست تکرارپذیر در خواندن مبلغ، از دست رفتن ورودی یا بن‌بست صفحه‌کلید پیش از تصمیم برای نسخهٔ پایدار بررسی شود. داوری کور باید با افراد دیگری انجام شود.
