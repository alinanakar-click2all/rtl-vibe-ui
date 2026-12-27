# RTL Audit 0.1.0-alpha.3

گزارش تجاری یک خلاصهٔ مدیریتی و جدول سهم هر قاعده دارد. پیوست فنی محل، اثر محتمل، اقدام و معیار پذیرش را به ترتیب اولویت نمایش می‌دهد. پیش از تحویل، شواهد و اولویت را با مالک مسیر تأیید کنید. برای مقایسهٔ قابل استناد از یک نسخهٔ ابزار، مجموعه فایل و سناریوی ثابت استفاده کنید.

## مقایسه و گزارش چاپی

پس از بررسی اول «ثبت مبنا» را بزنید. ورودی را اصلاح و دوباره بررسی کنید یا «نمونهٔ اصلاح‌شده» را بزنید. جدول، تغییر تعداد هر قاعده را نشان می‌دهد. اعداد منفی جدول به معنای کاهش تعدادند. «حذف مبنا» مقایسه را متوقف می‌کند. «پاک کردن» ورودی و مبنا را با هم پاک می‌کند. بارگذاری مجدد هم مبنا را از بین می‌برد.

امتیاز آزمایشی impact-v2 از ۱۰۰ آغاز می‌شود. وزن قاعده‌های P1 برای جهت سند، تغییر اجباری جهت و ترتیب فوکوس ۱۶، P2 برای زبان، ورودی و سرستون ۸ و P3 برای CSS و Tailwind برابر ۴ است. برای هر قاعده، رخداد اول وزن کامل و دو رخداد بعدی هرکدام نصف وزن کم می‌کنند. کف صفر است. وزن‌ها فرض طراحی‌اند. سندهای بزرگ‌تر ممکن است صرفاً به دلیل تعداد عناصر امتیاز کمتری بگیرند. فقط همان ورودی را قبل و بعد بسنجید. ابزار برابری نوع و تعداد فایل‌ها را می‌سنجد و هویت پروژه را تشخیص نمی‌دهد. گزارش دارای file-too-large بدون امتیاز است.

«چاپ / PDF» پنجرهٔ چاپ مرورگر را باز می‌کند. ذخیرهٔ PDF را انتخاب و سربرگ و پابرگ مرورگر را غیرفعال کنید تا مسیر فایل شخصی چاپ نشود. گزارش همهٔ یافته‌ها و در صورت ثبت مبنا، جدول تغییرات را دارد. خروجی JSON هم شامل summary و comparison است.

Select **Set baseline**, edit the same input, then run again. Compare counts by rule. A lower count does not prove which issue was fixed. Under impact-v2, each P1/P2/P3 rule deducts 16/8/4 points on its first occurrence and half that on its next two. The score starts at 100 and floors at zero. Priorities are provisional. Compare like-for-like inputs only. The baseline stays in memory until cleared or reloaded. Choose **Print / PDF** and save as PDF with browser headers and footers disabled.

[اجرای ابزار](index.html) · [آزمون داوطلبانه](pilot.md)

فایل ZIP را کامل استخراج و index.html را باز کنید. دکمهٔ English زبان رابط را عوض می‌کند. ابتدا نمونهٔ آماده را امتحان کنید. کد ورودی و گزارش‌ها به سروری ارسال نمی‌شوند. پیوند بازخورد با انتخاب کاربر فرم عمومی GitHub را باز می‌کند.

- HTML کامل با زبان و جهت سند وارد کنید. گزارش شمارهٔ ترتیبی عنصر هم‌نام را نشان می‌دهد. برای tabindex، شماره بر اساس عناصر دارای این ویژگی و برای text بر اساس گره‌های متنی غیرخالی بدنه به‌جز script و style و noscript است.
- برای تحلیل پروژه، از ریشهٔ مخزن دستور زیر را اجرا کنید. example را با پوشهٔ مجاز جایگزین کنید. گزارش خام ممکن است شامل مسیر و اطلاعات پروژه باشد. آن را خارج از مخزن و به صورت خصوصی نگه دارید.

```sh
node scripts/audit-rtl.mjs ./example --check --json > report.json
```

کد خروج ۱ یعنی یافتهٔ مسدودکننده طبق تنظیمات ممیز. کد ۲ نشان‌دهندهٔ شکست اجراست. تنها JSON معتبر ممیز را با UTF-8 وارد کنید. در نسخهٔ مرورگر، فایل‌ها براساس ترتیب نخستین یافته شماره می‌گیرند. برای تطبیق سطر و ستون، گزارش اصلی را نزد خود نگه دارید. گزارش خلاصهٔ دانلودی ورودی مجدد ممیز نیست.

حد ورودی ۲۵۶ کیبی‌بایت و حداکثر ۵۰۰۰ عنصر HTML است. فقط ۱۰۰ مورد نخست روی صفحه دیده می‌شود. دانلود همهٔ یافته‌ها را نگه می‌دارد. کنترل جهت ورودی محدود به email و tel و url در زمینهٔ راست‌به‌چپ است. نبود th در جدول داده، tabindex مثبت و نویسه‌های U+202D و U+202E بازبینی می‌شوند. ویژگی‌های CSS، پوشش کامل نویسه‌های دوجهته، کد پویا، ترتیب واقعی Tab، بزرگ‌نمایی و سازگاری با صفحه‌خوان با این تحلیل HTML اثبات نمی‌شوند. اسکریپت‌های سند ورودی اجرا نمی‌شوند. از دادهٔ ساختگی استفاده کنید.

## Quick start

Extract the complete folder, open index.html and select English. Compare the original and corrected examples. Paste a complete static HTML document or import a UTF-8 CLI report using the command above from the project repository. The CLI report may contain private paths. Keep it local. File numbers refer to first appearance in the CLI findings. The summary download omits names, paths, input text and CLI messages. It cannot be reimported. Maximum input is 256 KiB or 5,000 HTML elements. Only the first 100 findings appear on screen. The download includes all findings. Verify warnings manually. This is a static preview, not a compliance certificate.
