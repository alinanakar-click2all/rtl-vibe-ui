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
function render(){
 id('items').replaceChildren();
 id('items').scrollTop=0;
 id('error').textContent=failure?t(...errors[failure]):'';
 id('save').disabled=!report;
 if(!report){
  id('status').textContent=t('پس از بررسی، محل و روش بازآزمایی هر مورد اینجا نمایش داده می‌شود.','Run a check to see locations and retest steps.');
  return;
 }
 const list=report.findings;
 const count=list.filter(item=>item.severity==='error').length;
 const summary=en?report.scanned+' file(s) · '+count+' errors · '+(list.length-count)+' to review':report.scanned+' فایل · '+count+' خطا · '+(list.length-count)+' نیازمند بررسی';
 id('status').textContent=summary+(list.length>100?t(' · نمایش ۱۰۰ مورد اول، گزارش کامل در JSON',' · Showing first 100. Download JSON for all.'):'');
 if(!list.length)id('items').append(node('p',t('در قواعد بررسی‌شده موردی یافت نشد. مسیر کار را دستی امتحان کنید.','No matches in the selected checks. Test the task manually.')));
 for(const item of list.slice(0,100)){
  const card=document.createElement('article');
  const copy=rtlRules.guide[item.rule];
  const where=report.mode==='cli'?'File '+item.file+' · '+item.line+':'+item.column:item.element+' #'+item.index;
  card.className=item.severity;
  card.append(node('small',item.severity==='error'?t('خطا','Error'):t('بازبینی','Review')),node('h3',copy[en?2:0]),node('bdi',where+' · '+item.rule),node('p',copy[en?3:1]));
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
 url.searchParams.set('body',body);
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
id('clear').onclick=()=>{source.value='';reset();source.focus()};
id('sample').onclick=()=>{source.value=sample;run()};
id('fixed').onclick=()=>{source.value=corrected;run()};
id('run').onclick=run;
source.oninput=()=>reset();
id('save').onclick=()=>{
 if(!report)return;
 const link=document.createElement('a');
 link.download='rtl-audit-summary.json';
 link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
source.value=sample;
language();
run();
