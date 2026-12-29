# اجرای خصوصی روی Linux

این بسته برای یک مدیر و یک نمونهٔ سرویس روی Linux با systemd، Node.js 24 LTS به‌روز در /usr/bin/node و دیسک محافظت‌شده است. پردازش روی 127.0.0.1:4317 و با TLS 1.3 اجرا می‌شود. هیچ درگاه عمومی برای CRM باز نکنید. دسترسی با تونل SSH شخصی مدیر و کلید از قبل مجاز است. از میزبان جدا از حساب‌های مشترک استفاده کنید.

## آماده‌سازی

۱. محتوا و هش آرشیو را از مسیر مورد اعتماد بررسی کنید. مسیرهای crm و skills را در یک پوشهٔ تازه با حفظ ساختار استخراج کنید. فایل‌ها باید متعلق به root و برای کاربر سرویس فقط خواندنی باشند. در راه‌اندازی اول این مسیر /opt/rtl-crm است. روی نسخهٔ موجود بازنویسی نکنید. برای ارتقا پوشهٔ جدا بسازید و پس از پشتیبان‌گیری در پنجرهٔ نگهداری مسیر نسخه را جابه‌جا کنید.

۲. کاربر سیستمی اختصاصی بدون ورود و گروه هم‌نام ایجاد کنید. این فرمان‌ها برای میزبان تازه‌اند.

```sh
sudo useradd --system --user-group --home-dir /var/lib/rtl-crm --shell /usr/sbin/nologin rtlcrm
sudo install -d -o rtlcrm -g rtlcrm -m 0700 /var/lib/rtl-crm /var/backups/rtl-crm
sudo install -d -o root -g root -m 0700 /etc/rtl-crm
cd /opt/rtl-crm
sudo install -m 0600 crm/deploy/origin.env.example /etc/rtl-crm/origin.env
sudoedit /etc/rtl-crm/origin.env
```

۳. مقدار CRM_ORIGIN را به https://crm.example.com:4317 با نام واقعی اختصاصی تحت کنترل خود، بدون اسلش انتهایی، تغییر دهید. نام باید در رایانهٔ مدیر به 127.0.0.1 اشاره کند. زنجیرهٔ معتبر PEM برای همان نام و کلید PEM متناظر را با دسترسی root و مجوز 0600 در /etc/rtl-crm/crm.crt و /etc/rtl-crm/crm.key قرار دهید. از مرجع مورد اعتماد دستگاه مدیر استفاده کنید. گواهی تست و کلید خصوصی در آرشیو نیستند. تمدید گواهی و هشدار انقضا را با مدیر میزبان هماهنگ کنید. پس از تمدید سرویس را راه‌اندازی مجدد کنید.

۴. راه‌اندازی حساب فقط برای اولین بار در پایانهٔ شخصی بدون ضبط خروجی انجام شود. رمز تولیدشده را در مدیر رمز نگه دارید. برای پایگاه موجود این مرحله را انجام ندهید.

```sh
sudo -u rtlcrm env NODE_ENV=production CRM_DATA=/var/lib/rtl-crm /usr/bin/node crm/server.mjs --init
sudo install -m 0644 crm/deploy/rtl-crm.service crm/deploy/rtl-crm-backup.service crm/deploy/rtl-crm-backup.timer /etc/systemd/system/
sudo systemd-analyze verify /etc/systemd/system/rtl-crm*.service /etc/systemd/system/rtl-crm-backup.timer
sudo systemctl daemon-reload
sudo systemctl enable --now rtl-crm.service rtl-crm-backup.timer
sudo systemctl start rtl-crm-backup.service
sudo systemctl status rtl-crm.service rtl-crm-backup.timer
sudo journalctl -u rtl-crm-backup.service -n 10
ss -ltn 'sport = :4317'
```

۵. خروجی باید فقط 127.0.0.1 را نشان دهد. از رایانهٔ مدیر با نام واقعی میزبان SSH و اثر انگشت قبلاً تأییدشده تونل بسازید. میزبان SSH با نام محلی گواهی فرق دارد.

```sh
ssh -N -o StrictHostKeyChecking=yes -o ExitOnForwardFailure=yes -L 127.0.0.1:4317:127.0.0.1:4317 operator@ssh-host.example.com
```

همان CRM_ORIGIN تنظیم‌شده را در مرورگر باز کنید. اگر گواهی تأیید نشد ادامه ندهید. پیش از ورود، مسیر /leads باید پاسخ 401 بدهد. با دادهٔ آزمایشی ورود، ثبت، بازخوانی، خروج و 401 پس از خروج را کنترل کنید. صفحه و فایل‌های CRM هیچ‌گاه در GitHub Pages قرار نمی‌گیرند.

## پشتیبان، بازیابی و بازگشت

زمان‌بندی روزانه ساعت ۰۲:۱۵ با حداکثر پنج دقیقه تأخیر بر اساس ساعت سرور است. فقط فایل private.sqlite داخل پوشهٔ تاریخ‌دار پس از تأیید سلامت معتبر است. unverified.sqlite خروجی ناقص است. این کپی روی همان میزبان و بدون رمزگذاری در سطح برنامه است. پیش از دادهٔ واقعی، نسخهٔ رمزگذاری‌شدهٔ جدا از میزبان، محدودیت دسترسی، هشدار خطا و کمبود فضا و مدت نگه‌داری را تنظیم کنید. حذف خودکار فعال نیست.

برای بازیابی، سرویس و تایمر را متوقف کنید و منتظر پایان کار پشتیبان بمانید. پوشهٔ کنونی را با نام تاریخ‌دار نگه دارید. پوشهٔ تازه را با مالکیت rtlcrm و 0700 ایجاد و فقط فایل تأییدشده را با نام private.sqlite و مالکیت rtlcrm و مجوز 0600 کپی کنید. فایل‌های journal و WAL قبلی را همراه آن نیاورید. یکپارچگی و شمار پرونده‌ها را بررسی کنید. بازیابی وضعیت رمز را نیز به زمان تهیهٔ نسخه بازمی‌گرداند. با نسخهٔ سازگار برنامه سرویس را اجرا کنید. پس از بررسی ورود و آخرین رکورد تایمر را فعال کنید. در صورت خطا، سرویس را متوقف و نسخهٔ قبلی برنامه و پوشهٔ داده را با هم برگردانید.

## حدود آزمون

آزمون‌های محلی شامل اعتبارسنجی مبدأ، کوکی نشست، محدودیت تلاش، ذخیرهٔ SQLite، نسخهٔ پشتیبان، بازخوانی آن و مذاکرهٔ TLS با گواهی موقت localhost هستند. برای بازآزمایی، node crm/deploy/verify-tls.mjs را با دو مسیر گواهی آزمون localhost و کلید آزمون اجرا کنید. اجرای systemd، تمدید، تونل، پشتیبان خارج از میزبان و بازیابی عملیاتی باید روی میزبان مقصد آزموده شوند. ورود چندعاملی در خود برنامه و بازیابی خودکار رمز وجود ندارد. این نسخه برای دسترسی عمومی طراحی نشده است.

[مستندات HTTPS](https://nodejs.org/api/https.html) · [SQLite](https://nodejs.org/api/sqlite.html) · [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html)
