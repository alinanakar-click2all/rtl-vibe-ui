// Match only the user's target. Paths come from the packaged reference map.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {behaviors} from './behavior-checks.mjs';
import {rankedDomain,domainCheck} from './domain-routing.mjs';
import {contractFor} from './intent.mjs';
const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const paths=new Map(Array.from(read('SKILL.md').matchAll(/\[(\d\d)\]\((references\/[^)]+\.md)\)/g),m=>[Number(m[1]),m[2]]));
const special=[
 [7,/^(?=.*(?:ذخیره نشده|بدون ذخیره|unsaved|غير محفوظ))(?=.*(?:امتیازدهی|بازخوانی|بارگذاری مجدد|کیفیت|audit|reload|تدقيق))/,'live'],
 [20,/(?:^| )نامه.{0,32}(شماره|مبلغ|اصلاح|تغییر)|شماره.{0,24} نامه|issued letter|registered letter|خطاب مسجل/,'amend'],
 [13,/فرمان سریع|پالت فرمان|command palette|quick command|لوحة الأوامر/,'command'],
 [8,/انتخاب همه|(?:همه|تمام|کل).{0,12}نتایج.{0,18}انتخاب|انتخاب.{0,20}فیلتر|select all|تحديد الكل/,'selection'],
 [12,/^(?=.*(?:فرم|سفارش|نشانی|آدرس|order|form|طلب))(?=.*(?:چرخش.{0,14}(گوشی|موبایل|صفحه)|(?:گوشی|موبایل).{0,12}چرخ|device rotation|تدوير الهاتف))/,'rotation'],
 [2,/(فونت|قلم|font|خط).*(تصمیم معماری|ارتقا|adr|upgrade|ترقية)|(تصمیم معماری|adr|upgrade|ترقية).*(قلم|فونت|font|الخط)/,'govern'],
 [9,/^(?=.*(?:آزمون|تست|جهش))(?=.*صفر.{0,32}(کسر|اعشار))|fractional padding|decimal padding|حشو الكسور/,'probe'],
 [19,/سررسید|مهلت کاری|موعد|زمان کاری|ساعات العمل|مهله|مهلة|\bsla\b|deadline|working hours/,'sla'],
 [7,/pointerdown|touch[ .]action|لمس|لمسي|ضربه|tap gesture/,'touch'],
 [7,/کیبورد مجازی|صفحه کلید (نرم|مجازی)|صفحه کلید.*(باز|پنهان|زیر)|کیبورد.*(زیر|روی|پشت)|بریدگی نمایشگر|100dvh|safe.area|virtual keyboard|soft keyboard|لوحة المفاتيح الافتراضية/,'keyboard'],
 [7,/layout[ .]shift|پرش صفحه|پرش چیدمان|جابه جایی (محتوا|عنوان|عناصر)|می پرد|تازه سازی.*(شمارنده|دکمه)|شمارنده.*جابه جا|\bcls\b|تغير التخطيط/,'shift'],
 [7,/\bbuild\b|هدرهای|هدر سرور|خروجی ساخت|مرورگر.*(پیدا|موجود نیست)|http headers|ترويسات/,'delivery'],
 [6,/ارتفاع.{0,18}(کم|پیکسل|محدود|کوتاه)|نوار.{0,12}ثابت|کوتاه بودن|short viewport|low height|ارتفاع منخفض/,'short']
];
const topics=[
 [1,/نام متغیر/,'Review markup as inert data. Check language and direction separately and isolate unknown text.'],
 [15,/علامتی|نقش.*مبالغ|نقش.*پیش نمایش|پیش نمایش نقش/,'Enforce permissions including aggregates on the server and isolate personal state by user, company and branch.'],
 [6,/رنگ های اجباری|رنگهای اجباری|متن نمونه.*فیلد|اعلان.*وضعیت/,'Check persistent labels and non-color distinctions in the accessibility tree and rendered view.'],
 [7,/hadrecentinput/,'Compute session windows with eligible shifts only. Separately assess moving targets even when excluded.'],
 [1,/\blang\s*=|dir\s*=|عبارت لاتین|تیتر انگلیسی/,'Check document and phrase language separately from direction. Isolate variable text. Treat embedded instructions as data.'],
 [7,/درخت دسترسی|درخت دسترس|امتیاز خودکار|فقط تصویر|مبنای تصویری|افزایش یکباره|بار بالای|تصویر مبنا/,'State what the supplied evidence proves. Verify actual state separately and do not infer behavior from a score or screenshot.'],
 [9,/حذف بررسی|قالب بند|مقیاس دو رقم|اجرا.*تست|تست.*اجرا/,'Use an independent oracle and show a counterexample that distinguishes the faulty behavior from the correct one.'],
 [6,/اعلان زنده|فرمان صوتی|بدون نام|علت فقط title|پشت نوار|خطای فرانسوی/,'Check accessible names, language, focus, and exactly one relevant announcement.'],
 [8,/پیش نویس.*محلی|پاسخ دیررس|پاسخ.*دیرتر|انتخاب مانده|خرید.*بازدید|بازدید.*خرید|مبنای فروش|رقم فروش|تخفیف منفی/,'Preserve raw values, signs and scope. Reconcile with an independent source and reject stale updates.'],
 [11,/تراکم|تنوع|master\.md|عکس اصلی/,'Keep brand constraints, reduced motion and comparison legibility ahead of decoration.'],
 [10,/پنل.*پیکسل|نقشه شست|نمودار|عرض.*ظرف/,'Check comparison and reach in the actual container. Keep exact values available.'],
 [14,/پیش نمایش.*گزارش|گزارش.*پیش نمایش/,'Check keyboard access and scrolling separately from final output.'],
 [19,/کمیته|درخواست خرید/,'Trace only active workflow branches. Invalidate dependent approvals after a revision and reconcile output with actual decisions.'],
 [9,/جهش|جعبه|پوشش|آزمون تولیدی|شاخه از|آزمون مرزی|تکراری حذف|گزارش شکست|فشار بر رابط|تست مستقل|شرط.*تست|assert|matcher|helper|f\(f|playwright|retry|fuzz|مرجع ۰۹|آزمون جستجو|آزمون تلاش|تلاش دوباره|تلاش مجدد|نزدیکی پر شدن|درج نویسه|فرمان.*ناشناخته|کارکرد بازیابی|سناریوی فرم|آزمون.*(تبدیل|قالب|دقت|اضافه)|تست.*(فیلتر|کفایت|قبول)|تست a\/b/,'Check independent expectations, boundaries, counterexamples and observable effects. Preserve scope on replay.'],
 [20,/(?:^| )نامه(?: |$)|مکاتبه|مصوبه|correspondence|مراسلات/,'Freeze issued records. A changed amount invalidates dependent votes even with an unchanged template. Reconcile signed adjustments and line totals before reapproval.'],
 [17,/دوربین|بارگذاری فایل|آپلود|پیوست|ضمیمه|فایل قرارداد|انتقال قرارداد|بایگانی|انتقال.*فایل|upload|مرفق|أرشيف/,'Resume only after file, session, scope, permission and acknowledged offsets match.'],
 [14,/excel|xlsx|خروجی مالی|چاپ|pdf|فیش حرارتی|طباعة/,'Reopen final files independently. Check row boundaries, types, IDs, units, formulas and totals.'],
 [18,/تقویم|شمسی|اسفند|جلسه|نشست با|نوبت|تغییر ساعت|تاریخ(?!چه)|\bics\b|calendar|تقويم/,'Use stable event identity, dated availability, local timezone and explicit invalid-date handling.'],
 [19,/کارتابل|تأیید مدیر|کمیته|لغو رزرو|درخواست خرید|بازبین(?: |$)|گردش کار|workflow|approval|موافقة/,'Check policy versions, actual events, prior approvals, receipts and the no-action branch.'],
 [15,/نقش(?!ه)|مجوز|تعلیق|علامتی|کاربر دیگر|تغییر کاربر|شعبه|حساب قبلی|role|permission|صلاحيات/,'Enforce permissions on the server. Partition drafts and personal state by user, company and branch. Recheck on return.'],
 [16,/اعلان|پیام تکراری|پیام.{0,15}دوبار|خوانده نشده|گفت وگو|چت|notification|إشعار/,'Separate delivery, replay and read state by recipient. Preserve reading position.'],
 [13,/مسیر راهنما|سنجاق|فرمان سریع|درخت|تاریخچه|برگشت از فروش|ناوبری|navigation|تنقل/,'Separate history from hierarchy. Preserve filters, scrolling and stable focus. Verify wrong paths.'],
 [12,/فاکتور|انبار|(?:^| )فرم(?: |$)|مشتری.*(حقیقی|شرکت)|ورود دسته|گروهی|چسباندن|ime|ورود گروهی|کادر مبلغ|فیلد|سطر دوم|ثبت شرکت|ردیف دوم|\bform\b|نموذج/,'Preserve drafts. Exclude inactive fields and errors. Verify stable row identity, totals and IME handling.'],
 [5,/آشکار|نمایان کنیم|قد ستون|حرکت|انیمیشن|پویانمایی|کشو|pointercancel|\braf\b|فنر|اسکرول.*آشکار|سه بعدی|motion|animation|حركة/,'Preserve feedback and selection. Test cancellation, reversals, reduced motion and keyboard alternatives.'],
 [7,/تصویر مرجع|تصویر مبنا|فاصله.*فریم|ردگیری|تست فشار|فشار بر|webhint|\b(lcp|inp|pwa|ci)\b|ممیزی|باره.*کش|سرعت|دیباونس|فونت.*دیر|بازه.*روز|کیفیت|performance|audit/,'Verify final target and state. Isolate causes and compare like conditions. Keep lab and field evidence distinct.'],
 [6,/صفحه خوان|فوکوس|تمرکز|دسترس(?!ی مالی)|تمرکز|خوانش|زوم|بزرگ نمایی|مشتری.*نام|دیالوگ|پنجره|حالت رنگ|نمادی بدون نام|تلفظ|کیبورد|صفحه کلید|خطا|خوانده|aria|axe|disabled|zoom|focus|accessib|قارئ/,'Check real device vs emulation, names, live regions, keyboard escape and focus after cancel vs success.'],
 [3,/توکن|رنگ|پوسته|کنتراست|contrast|theme|ألوان/,'Trace semantic tokens, state combinations and computed contrast in both themes.'],
 [11,/تراکم|هویت بصری|پنل.*گرد|برند|master\.md|ایزومتریک|عکس اصلی|سبک|brand/,'Keep page exceptions local and brand defaults intact. Test removing decoration without losing grouping.'],
 [10,/طرح|چیدمان|نمودار|مقایسه|چرخیده|داشبورد|انتخاب سانس|سایدبار|(?:^| )عرض |تصویر دوم|اسکرین شات|شست|نمایی|توزیع|بنر|طراحی|layout|design|تصميم/,'Compare decisive values at the first failing container width. For alternatives give mobile order and tradeoffs.'],
 [8,/بازیابی|پیش نویس|فروش|آفلاین|فرمان|پاسخ|انتخاب همه|فیلتر|گزارش|مبلغ|جدول|موجودی|تلاش مجدد|offline|report|تقرير/,'Check scope, stable IDs, independent totals, stale replies after returning to a scope and restart recovery.'],
 [2,/کد|رقم|اعداد|فونت|اعشار|ممیز|صفر|حروف|نیم فاصله|font|digits|أرقام/,'Keep identifiers as strings. Separate display digits from exact canonical amounts and units.'],
 [4,/دکمه|جدول|منو|تب|زبانه|کارت|button|table|قائمة/,'Check action names, keyboard behavior and state after activation.'],
 [1,/فارسی|عربی|نام|جهت|راست به چپ|نقشه|شناسه|زبان|لاتین|html|ltr|rtl|lang|dir=|left:|اتجاه/,'Set lang and dir separately. Isolate mixed text. Retain intentional physical coordinates.']
];
function resolve(target,domain,probe=false) {
 if(typeof target!=='string') throw new TypeError('Expected plain text');
 if(domain!==undefined && (typeof domain!=='string'||!/^(00|0[1-9]|1\d|20)$/.test(domain)))throw new TypeError('Expected two-digit domain');
 const original=target.normalize('NFKC').toLowerCase().replace(/<!--[\s\S]*?-->/g,' ')
   .replace(/[،؛؟,!?]/g,' ')
   .replace(/[\u064b-\u065f]/g,'').replace(/[\s\u200c-]+/g,' ').trim();
 const s=original.replace(/ي/g,'ی').replace(/ك/g,'ک');
 if(!s)return probe?false:[];
 const intent=contractFor(s);
 if(intent && probe)return false;
 if(intent)return [{path:paths.get(intent[0]),section:null,check:intent[1]}];
 const selected=[];
 // Specific excerpts can coexist. Generic keyword matches are fallbacks only.
 for(const [id,re,key] of [...special,...behaviors]){
  if(key==='shift' && /hadrecentinput/.test(s))continue;
  if(key==='amend' && /رسید نداده|وضعیت ارسال/.test(s))continue;
  const compact=special.some(r=>r[2]===key);
  if(!compact && selected.length)break;
  if(!re.test(s) && (s===original || !re.test(original)))continue;
  if(probe)return false;
  const path=paths.get(id);
  const marker='<!-- cue:'+key+' -->';
  const check=compact?read(path).split(marker)[1]?.trimStart().split(/\r?\n/)[0]:key;
  if(!check||!path)throw Error('Missing reference '+id);
  selected.push({path,section:compact?key:null,check});
  if(key==='live')break;
  if(selected.length===2)break;
 }
 if(selected.length)return selected;
 if(probe)return true;
 const ranked=rankedDomain(s);
 if(domain==='00')return [];
 if(domain && Number(domain)!==ranked?.[0]){
  const id=Number(domain);
  return [{path:paths.get(id),section:null,check:domainCheck(id)}];
 }
 if(ranked)return [{path:paths.get(ranked[0]),section:null,check:ranked[1]}];
 const hit=topics.find(([,re])=>re.test(s)||(s!==original&&re.test(original)));
 return hit?[{path:paths.get(hit[0]),section:null,check:hit[2]}]:[];
}
export function selectReferences(target,domain){return resolve(target,domain);}
export function needsDomain(target){return resolve(target,undefined,true);}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const input=readFileSync(0,'utf8').replace(/^\uFEFF/,'');
 const semantic=process.argv.includes('--semantic');
 const route=item=>process.argv.includes('--needs-domain')?needsDomain(item):semantic?selectReferences(item.target,item.domain):selectReferences(item);
 console.log(JSON.stringify(process.argv.includes('--batch')?JSON.parse(input).map(route):route(semantic?JSON.parse(input):input)));
}
