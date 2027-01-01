// Weight distinct signals, not occurrence counts. A lone incidental noun is insufficient.
// Each domain has diagnostic terms, contextual terms and an optional supporting signal.
const domains = [
 [1,/writing mode|نوشتار عمودی|پرانتز|shadow dom|bidi|شکست سطر|اتجاه النص|inline start|unicode isolate/,/عبارت|چپ چین|محور|جهت|direction/,/متن|سطر|span|مارجین/,'Test logical axes and isolation with mixed punctuation, wrapping and actual text order.'],
 [2,/اعراب|line height|فونت متغیر|اعداد بزرگ|دقت عدد|مانده حساب|شکل دهی|tabular nums|kerning|تشكيل/,/قلم|فونت|عدد|اعشار|رقم/,/واحد|کم می شود|بریده|حرف/,'Check shaping and clipping at zoom. For large numbers verify exact precision before formatting.'],
 [3,/گرادیان|انتخاب تم|تم سیستم|پوسته|کنتراست|contrast|color scheme|تباين/,/رنگ|تم |توکن/,/خطا|انتخاب|تیره|روشن|تک رنگ/,'Test system versus explicit preferences. Check contrast and non-color signals in combined states.'],
 [4,/چندانتخابی|منوی تنظیمات|آکاردئون|combobox|listbox|popover|مربع حوار/,/منو|فلش|پیشنهادها|انتخاب/,/لبه|کلید|باز|فهرست/,'Separate focus from selection. Verify opening, placement, keyboard operation and dismissal.'],
 [5,/transitionend|reduced motion|حرکت خودکار|انیمیشن|پویانمایی|keyframes|animation|حركة تلقائية/,/حرکت|انتقال|انیمیت/,/مدت|توقف|بازگشت|عقب/,'Handle live motion preferences, cancellation and zero duration. Replace movement with immediate static feedback.'],
 [6,/لینک پرش|زیرنویس|کاربر سوئیچ|کندخوان|صفحه خوان|کنتراست متن|skip link|screen reader|قارئ الشاشة|روش جایگزین کشیدن/,/تمرکز|فوکوس|کشیدن|هشدار/,/اصلی|کیبورد|کاربر|نام/,'Verify accessible alternatives, actual focus, keyboard and assistive-technology behavior.'],
 [7,/preload|نشت|تست تصویری|امتیازهای سرعت|ردگیری کلیک|listener|performance|بار اول شبکه|بارگذاری کند|lighthouse/,/مرورگر|حافظه|رسم|فونت/,/زمان|سرعت|مقایسه|کند/,'Compare identical conditions and record discovery, request, download and render timing. Separate cold and warm runs.'],
 [8,/همگام سازی|صندوقدار|درهم|تعارض|پرداخت.*قطعی|اپ آفلاین|sync conflict|offline queue|چند ارزی|مزامنة/,/هم زمان|سرور|صف |نرخ|ارز/,/سفارش|موجود|فروش|مشتری/,'Reconcile concurrent actions with authoritative state. Preserve original values and currencies. Test stale or repeated events.'],
 [9,/تست مرتب سازی|آزمون مهاجرت|تست صفحه بندی|تست فشار|پوشش شاخه|assert|آزمون.*سبز|property based/,/تست|آزمون|معیار قبولی/,/شرط|انتظار|شکست|نمونه/,'Specify the contract before predicting outcomes. Use independent expected values and a discriminating failure case.'],
 [10,/رهگیری|کاربر تازه|مقایسه اشتراک|پایانه|چیدمان|جایگاه|information hierarchy|task flow/,/جایگاه|اولویت|نمایش|مقایسه/,/موبایل|کاربر|انتخاب|اصلی/,'Prioritize the user decision. Test unaided comprehension and time to find the required information.'],
 [11,/تصویرسازی|بافت|پرسپکتیو|جهت بصری|سبک بصری|زبان بصری|کمپین|art direction|illustration|icon set/,/سایه|آیکون|تصاویر|طراح/,/برند|سبک|تفاوت|مخاطب/,'Define visual rules for the audience. Give a concrete alternative and test recognition or comprehension.'],
 [12,/ویرایش سطر|درصد.*مبلغ ثابت|کدپستی|سبد خرید|فرم فاکتور|editable row|line item/,/فرم|ورود اطلاعات|تغییر واحد|مقدار/,/سطر|کاربر|قیمت|مبلغ/,'Use stable row identity. Validate active constraints on client and server and preserve edits and focus.'],
 [13,/تاریخچه مرورگر|جستجوی سراسری|لینک مستقیم|ناوبری|منوی اصلی|breadcrumbs|deep link|navigation|مسیر جاری/,/مقصد|مسیر|تاریخچه|url/,/بازگشت|قبلی|فهرست|والد/,'Distinguish expanded parent from current destination. Test direct entry, Back and state restoration.'],
 [14,/\b(csv|xlsx|pdf|excel)\b|برگه اول|خروجی گزارش|پیش نمایش صفحه|چاپ جدول|spreadsheet|طباعة/,/چاپ|خروجی|دانلود/,/گزارش|فایل|صفحه/,'Reopen final output independently. Compare source row count, values, units, scope and totals.'],
 [15,/دعوت نامه عضویت|کیوسک|نقش موقت|درخواست دسترسی|احراز هویت|sign out|role change|صلاحيات/,/حساب|کاربر دیگر|نقش|مجوز/,/ورود|خروج|شرکت|شعبه/,'Show current identity and target scope. Verify authorization on server. Isolate drafts and recover only on authorized return.'],
 [16,/پیام رسان|گفتگوی گروهی|رسید خواندن|اعلان|بی صدا|notification|message thread|إشعار/,/گفتگو|پیام|مخاطب/,/خواندن|گیرنده|پاسخ|صدا/,'Track per-recipient state and stable ordering, including ties. Test updates and links back to the original message.'],
 [17,/بایگانی|بندانگشتی|پیوست|سطل بازیافت|بارگذاری فایل|upload|attachment|archive|مرفق/,/اسناد|فایل|پوشه/,/نسخه|لغو|مقصد/,'Bind file, version, scope and operation identity. Reconcile with the server and test late success after cancellation.'],
 [18,/تقویم|رزرو کلاس|اتاق جلسه|تاریخ شمسی|هم پوشانی|recurrence|calendar|موعد متكرر/,/تاریخ|نوبت|جلسه/,/روز|ساعت|ماه|بازه/,'Show both range endpoints. Verify calendar boundaries, recurrence scope and actual resource availability.'],
 [19,/کارتابل|جانشین|فرایند موازی|گردش تایید|رأی گیری|حد نصاب|workflow|approval|تفويض/,/مدیر|بازبین|امضا|درخواست/,/تصویب|مرحله|رد |اصلاح/,'Derive transitions from policy and actual events. Preserve the full history of each revision and correction.'],
 [20,/دبیرخانه|صادره|وارده|رونوشت|نامه رسمی|مکاتبه|correspondence|مراسلات/,/ثبت نامه|پیرو|رسید/,/فرستنده|گیرنده|ارسال/,'Distinguish registration, dispatch and receipt. Preserve original records and reconcile acknowledgements.']
];
export function domainCheck(id){
  return domains.find(row=>row[0]===id)[4];
}
export function rankedDomain(text){
  let best,score=0;
  for(const [id,primary,context,support,check] of domains){
    const value=6*primary.test(text)+2*context.test(text)+support.test(text);
    if(value>=3 && value>score){best=[id,check];score=value;}
  }
  return best;
}
