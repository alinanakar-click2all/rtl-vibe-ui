'use strict';
const id=key=>document.getElementById(key);
const source=id('source');
const sample=`<!doctype html>
<html lang="fa">
<body>
  <input type="email" aria-label="ایمیل">
  <table>
    <tr><td>INV-27/A</td><td>120</td></tr>
  </table>
  <button tabindex="2">ثبت</button>
</body>
</html>`;
const corrected=sample.replace('lang="fa"','lang="fa" dir="rtl"')
 .replace('type="email"','type="email" dir="ltr"')
 .replace('<table>','<table>\n    <tr><th scope="col">شناسه</th><th scope="col">مبلغ</th></tr>')
 .replace(' tabindex="2"','');
let en=new URLSearchParams(location.search).get('lang')==='en',report=null,failure='',revision=0;
const t=(fa,english)=>en?english:fa;
const errors={
 empty:['ابتدا کد یا فایل وارد کنید.','Enter code or choose a file first.'],
 json:['گزارش ممیز معتبر نیست. فایل JSON کامل را انتخاب کنید.','Invalid report. Select a complete CLI JSON file.'],
 format:['سند کامل با تگ html یا گزارش JSON ممیز لازم است.','Use a full document with an html tag or a CLI JSON report.'],
 large:['ورودی بیش از ۲۵۶ کیبی‌بایت یا ۵۰۰۰ عنصر است.','Input exceeds 256 KiB or 5,000 elements.'],
 file:['خواندن فایل UTF-8 ممکن نشد.','Unable to read a UTF-8 file.']
};
const labels=document.querySelectorAll('[data-en]');
labels.forEach(el=>el.dataset.fa=el.textContent);
function node(tag,text){
 const el=document.createElement(tag);
 el.textContent=text;
 return el;
}
let baseline=null;
const number=n=>n.toLocaleString(en?'en-US':'fa-IR');
const quantity=(n,fa,singular)=>number(n)+' '+t(fa,singular+(n===1?'':'s'));
const totals=(files,errors,warnings)=>[quantity(files,'فایل','file'),quantity(errors,'خطا','error'),quantity(warnings,'بازبینی','review')].join(' · ');
const signed=n=>n>0?'+'+number(n):number(n);
const impact={
 'html-missing-dir':['ممکن است ترتیب خواندن متن و عدد در کل سند به‌هم بخورد.','Mixed text and numbers may read in the wrong order across the document.','شناسه و مبلغ را روی موبایل با مقدار اصلی تطبیق دهید.','Match the displayed ID and amount to the source on mobile.'],
 'html-direction-review':['جهت پایه ممکن است با زبان مسیر هماهنگ نباشد.','Page direction may conflict with the task language.','با تغییر زبان، چینش و متن ترکیبی را بررسی کنید.','Switch languages and check layout and mixed text.'],
 'positive-tabindex':['کاربر صفحه‌کلید ممکن است از یک مرحله بپرد.','Keyboard users may skip a step.','با Tab و Shift+Tab مسیر را در هر دو جهت کامل کنید.','Finish the task using Tab and Shift+Tab in both directions.'],
 'bidi-override':['شناسهٔ قابل مشاهده ممکن است با مقدار کپی‌شده فرق کند.','A visible identifier may differ from its copied value.','حروف و جداکننده‌ها را پس از کپی با منبع تطبیق دهید.','Check characters and separators after copying.'],
 'input-direction-review':['خواندن یا ویرایش نشانی ممکن است دشوار شود.','Contact details may be difficult to read or edit.','مقدار آزمایشی را تایپ، ویرایش و بدون جابه‌جایی کپی کنید.','Type, edit and copy a sample value without reordering.'],
 'table-headers':['ممکن است مبلغ به سفارش اشتباه نسبت داده شود.','A value could be attributed to the wrong record.','اعلام عنوان مربوط به هر سلول را با صفحه‌خوان تأیید کنید.','Verify each cell is announced with its header.'],
 'html-missing-lang':['صفحه‌خوان ممکن است زبان اشتباه را انتخاب کند.','A screen reader may choose the wrong language.','زبان صفحه و تلفظ جملهٔ اول را کنترل کنید.','Check page language and the opening sentence with speech enabled.'],
 'file-too-large':['بخشی از دامنه بررسی نشده است.','Part of the scope was skipped.','فایل را جدا بررسی و ممیزی را تکرار کنید.','Check the omitted file and repeat the audit.']
};
const styleImpact=['چینش ممکن است در جهت دیگر ثابت بماند.','Alignment may stay fixed when direction changes.','در هر دو جهت در عرض ۳۲۰ پیکسل کنترل کنید.','Check both directions at 320 CSS pixels.'];
const method=()=>t('وزن اولویت‌های ۱، ۲ و ۳ به‌ترتیب ۱۶، ۸ و ۴ است. از ۱۰۰ برای هر قاعده بار اول وزن کامل و بار دوم و سوم نصف آن کم می‌شود. کف امتیاز صفر است.','Start at 100. P1, P2 and P3 weigh 16, 8 and 4 points. Each rule costs full weight once and half on its second and third occurrence. Minimum zero.');
function overview(s){
 const block=node('div','');
 block.className='overview';
 const top=s.groups[0];
 const lead=!s.complete?t('ابتدا پوشش ناقص را تکمیل کنید. امتیازی صادر نشد.','Complete the missing coverage before scoring.'):
 top?t('اولین اولویت بازبینی کارشناس','First review priority')+' — '+rtlRules.guide[top.rule][en?2:0]:
 t('در دامنهٔ بررسی‌شده یافته‌ای ثبت نشد.','No findings within the tested scope.');
 block.append(node('h2',t('خلاصهٔ مدیریتی','Executive summary')),node('p',lead));
 if(top&&s.complete)block.append(node('p',(impact[top.rule]||styleImpact)[en?1:0]));
 if(s.groups.length){
  const table=node('table','');
  table.className='breakdown';
  table.append(node('caption',t('اولویت پیشنهادی و سهم هر قاعده','Review priorities and deductions')));
  const head=table.createTHead().insertRow();
  for(const name of (en?['Rule','Priority','Count','Points off']:['قاعده','اولویت','تعداد','کسر امتیاز'])){
   const th=node('th',name);th.scope='col';head.append(th);
  }
  const body=table.createTBody();
  for(const g of s.groups){
   const tr=body.insertRow(),th=node('th',rtlRules.guide[g.rule][en?2:0]);
   th.scope='row';tr.append(th);
   for(const v of [g.priority,number(g.count),s.complete?number(g.deduction):'—'])tr.insertCell().append(node('bdi',v));
  }
  block.append(table);
 }
 block.append(node('p',t('اولویت‌ها تخمینی‌اند. پیش از تصمیم انتشار، مسیر واقعی را با صفحه‌کلید و صفحه‌خوان بازآزمایی کنید. این امتیاز درصد انطباق نیست.','Priorities are estimates. Retest the task with a keyboard and screen reader before release. This score is not a compliance percentage.')));
 return block;
}
const locationLabel=item=>item.file?'File '+item.file+' · '+item.line+':'+item.column:item.element+' #'+item.index;
function metrics(summary,diff){
 const box=node('div','');
 box.className='scorebox';
 const title=summary.score===null?t('پوشش ناقص، بدون امتیاز','Incomplete coverage, unscored'):t('امتیاز ایستا','Static score');
 const line=node('div','');
 line.className='row';
 line.append(node('b',title));
 if(summary.score!==null)line.append(node('bdi',number(summary.score)+' / '+number(100)));
 box.append(line);
 if(diff&&!diff.unavailable){
  const badge=node('p','');
  badge.append(t('مبنا ','Baseline '),node('bdi',number(diff.beforeScore)),t(' · تغییر امتیاز ',' · Score change '),node('bdi',signed(diff.delta)));
  box.append(badge);
 }
 box.append(node('p',method()));
 return box;
}
function comparison(diff){
 const box=node('div','');
 if(!diff)return box;
 if(diff.unavailable){
  box.append(node('p',diff.unavailable==='scope'?t('نوع ورودی یا تعداد فایل‌ها متفاوت است. مقایسه انجام نشد.','Different input type or file count. Comparison unavailable.'):t('با پوشش ناقص مقایسه ممکن نیست.','Incomplete coverage prevents comparison.')));
  return box;
 }
 const table=node('table','');
 table.append(node('caption',t('تعداد یافته‌ها به تفکیک قاعده','Findings by rule')));
 const head=table.createTHead().insertRow();
 for(const label of (en?['Rule','Before','After','Change']:['قاعده','قبل','بعد','تغییر'])){
  const th=node('th',label);th.scope='col';head.append(th);
 }
 const body=table.createTBody();
 for(const row of diff.rows){
  const tr=body.insertRow();
  const th=node('th',rtlRules.guide[row.rule][en?2:0]);th.scope='row';
  th.append(node('small',row.severity==='error'?t('خطا','Error'):t('بازبینی','Review')));
  tr.append(th);
  for(const v of [number(row.before),number(row.after),signed(row.delta)])tr.insertCell().append(node('bdi',v));
 }
 if(diff.rows.length)box.append(table);
 else box.append(node('p',t('هیچ‌یک از دو بررسی یافته‌ای نداشت.','Neither run returned findings.')));
 box.append(node('p',t('فقط ورودی‌های هم‌دامنه را مقایسه کنید. کاهش تعداد، رفع یک ایراد مشخص را اثبات نمی‌کند.','Use the same scope. Fewer findings do not prove a specific issue was fixed.')));
 return box;
}
function exportData(){
 const summary=rtlReport.summarize(report);
 return {...report,findings:report.findings.slice().sort(rtlReport.order).map(f=>({...f,priority:rtlReport.priority(f.rule)})),summary,comparison:rtlReport.compare(baseline,summary)};
}
function updateReport(){
 const data=report?exportData():null;
 id('paper').replaceChildren();
 id('pdf').disabled=!data;
 id('pin').disabled=!data||data.summary.score===null||!!baseline;
 id('unpin').disabled=!baseline;
 id('metrics').replaceChildren();
 id('changes').replaceChildren();
 if(!data){
  if(baseline)id('changes').append(node('p',t('مبنا در حافظه است. ورودی بعدی را بررسی کنید.','Baseline retained. Run the next check.')));
  return;
 }
 id('metrics').append(metrics(data.summary,data.comparison),overview(data.summary));
 id('changes').append(comparison(data.comparison));
}
function printReport(){
 const paper=id('paper');
 paper.replaceChildren();
 if(!report)return;
 const data=exportData();
 const meta=node('div','');
 meta.className='row';
 meta.append(node('bdi','RTL AUDIT   /   '+data.version),node('bdi',new Date().toISOString().slice(0,10)+' UTC'));
 paper.append(meta,node('h1',t('گزارش بررسی راست‌به‌چپ','Right-to-left audit report')));
 const s=data.summary;
 paper.append(node('p',data.mode.toUpperCase()+' · '+totals(s.scanned,s.errors,s.warnings)));
 paper.append(metrics(s,data.comparison),overview(s),comparison(data.comparison));
 paper.append(node('p',t('دامنهٔ فنی','Scope')+' · '+s.policy+' · '+(s.mode==='html'?t('ساختار HTML ثابت، بدون اجرای کد','Static HTML structure, no code execution'):t('یافته‌های ممیز خط فرمان','Imported CLI findings'))));
 if(data.findings.length){
  const divider=node('div','RTL AUDIT   /   '+data.version+'   /   '+s.policy);
  divider.className='appendix';
  paper.append(divider);
 }
 paper.append(node('h2',t('یافته‌های فعلی','Current findings')));
 if(!data.findings.length)paper.append(node('p',t('در قواعد بررسی‌شده موردی یافت نشد. رفتار رابط را دستی بازآزمایی کنید.','No matches in the selected checks. Retest behavior manually.')));
 for(const item of data.findings){
  const group=node('article','');
  const copy=rtlRules.guide[item.rule];
  const severity=item.severity==='error'?t('خطا','Error'):t('بازبینی','Review');
  const text=impact[item.rule]||styleImpact;
  group.append(node('h3',item.priority+' · '+severity+' · '+copy[en?2:0]),node('bdi',locationLabel(item)+' · '+item.rule));
  for(const [label,value] of [[t('اثر محتمل','Potential impact'),text[en?1:0]],[t('اقدام','Action'),copy[en?3:1]],[t('پذیرش','Acceptance'),text[en?3:2]]]){
   const line=node('p','');
   line.append(node('b',label+' · '),value);
   group.append(line);
  }
  paper.append(group);
 }
 paper.append(node('p',t('ترتیب فوکوس، چیدمان و خوانش صفحه‌خوان نیاز به بررسی انسانی دارند.','Check focus order, layout and screen reader behavior manually.')));
}
id('pin').onclick=()=>{baseline=rtlReport.summarize(report);updateReport();id('unpin').focus()};
id('unpin').onclick=()=>{baseline=null;updateReport();(id('pin').disabled?source:id('pin')).focus()};
id('pdf').onclick=()=>window.print();
window.addEventListener('beforeprint',printReport);
window.addEventListener('afterprint',()=>id('paper').replaceChildren());
function render(){
 updateReport();
 id('items').replaceChildren();
 id('items').scrollTop=0;
 id('error').textContent=failure?t(...errors[failure]):'';
 id('save').disabled=!report;
 if(!report){
  id('status').textContent=t('پس از بررسی، محل و روش بازآزمایی هر مورد اینجا نمایش داده می‌شود.','Run a check to see locations and retest steps.');
  return;
 }
 const list=report.findings.slice().sort(rtlReport.order);
 const count=list.filter(item=>item.severity==='error').length;
 const summary=totals(report.scanned,count,list.length-count);
 id('status').textContent=summary+(list.length>100?t(' · نمایش ۱۰۰ مورد اول، گزارش کامل در JSON',' · Showing first 100. Download JSON for all.'):'');
 if(!list.length)id('items').append(node('p',t('در قواعد بررسی‌شده موردی یافت نشد. مسیر کار را دستی امتحان کنید.','No matches in the selected checks. Test the task manually.')));
 for(const item of list.slice(0,100)){
  const card=document.createElement('article');
  const copy=rtlRules.guide[item.rule];
  const where=locationLabel(item);
  card.className=item.severity;
  card.append(node('small',rtlReport.priority(item.rule)+' · '+(item.severity==='error'?t('خطا','Error'):t('بازبینی','Review'))),node('h3',copy[en?2:0]),node('bdi',where+' · '+item.rule),node('p',copy[en?3:1]));
  id('items').append(card);
 }
}
function reset(reason=''){
 revision++;
 report=null;
 failure=reason;
 render();
}
function run(){
 reset();
 try{report=rtlRules.check(source.value)}
 catch(error){failure=Object.hasOwn(errors,error.message)?error.message:'format'}
 render();
}
function language(){
 id('home').href='https://alinanakar-click2all.github.io/rtl-vibe-ui/'+(en?'en.html':'');
 document.documentElement.lang=en?'en':'fa';
 document.documentElement.dir=en?'ltr':'rtl';
 document.title='RTL Audit | '+t('آزمایش محلی','Local preview');
 labels.forEach(el=>el.textContent=el.dataset[en?'en':'fa']);
 id('language').lang=en?'fa':'en';
 id('language').textContent=t('English','فارسی');
 const body=t('مرورگر و زبان •\nتعداد یافته‌های نمونه •\nیک مورد مفید یا اشتباه •\nبازآزمایی پس از اصلاح •\nفقط دادهٔ ساختگی. کد، فایل یا اطلاعات تماس وارد نکنید.','Browser and locale •\nExample findings count •\nOne useful or misleading finding •\nRetest after correction •\nFictional data only. No code, files or contact details.');
 const url=new URL(id('feedback').href);
 url.searchParams.set('body','RTL Audit 0.1.0-alpha.3 · impact-v2\n'+body);
 id('feedback').href=url.href;
 render();
}
id('language').onclick=()=>{en=!en;language()};
id('file').onchange=async event=>{
 const file=event.target.files[0];
 if(!file)return;
 event.target.value='';
 reset();
 const ticket=revision;
 if(file.size>rtlRules.maxBytes){reset('large');return}
 try{
  const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
  if(ticket!==revision)return;
  source.value=text;
  run();
 }catch{if(ticket===revision)reset('file')}
};
id('clear').onclick=()=>{baseline=null;source.value='';reset();source.focus()};
id('sample').onclick=()=>{source.value=sample;run()};
id('fixed').onclick=()=>{source.value=corrected;run()};
id('run').onclick=run;
source.oninput=()=>reset();
id('save').onclick=()=>{
 if(!report)return;
 const link=document.createElement('a');
 link.download='rtl-audit-summary.json';
 link.href=URL.createObjectURL(new Blob([JSON.stringify(exportData(),null,2)],{type:'application/json'}));
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
source.value=sample;
language();
run();
