'use strict';
const rtlRules=(()=>{
 const version='0.1.0-alpha.3';
 const maxBytes=256*1024;
 const guide={
  'html-missing-dir':['جهت سند','برای سند فارسی یا عربی dir="rtl" را بررسی کنید.','Document direction','Check dir="rtl" on the Persian or Arabic document.'],
  'html-missing-lang':['زبان سند','زبان واقعی صفحه را با lang مشخص کنید.','Document language','Declare the actual page language with lang.'],
  'html-direction-review':['ناسازگاری جهت','اگر زبان اصلی فارسی یا عربی است، جهت سند را بررسی کنید.','Direction mismatch','Review the base direction for Persian or Arabic content.'],
  'input-direction-review':['جهت ورودی','نمایش و کپی ایمیل، نشانی یا تلفن را با dir="ltr" امتحان کنید.','Contact field','Try dir="ltr" and verify typing and copying.'],
  'table-headers':['عنوان جدول','برای دادهٔ جدولی سرستون یا عنوان سطر با th و scope مناسب تعریف کنید.','Table headers','For tabular data use th and appropriate scope.'],
  'positive-tabindex':['ترتیب فوکوس','ترتیب سند را با مسیر کار هماهنگ کنید و بدون tabindex مثبت با Tab بازآزمایی کنید.','Focus order','Align DOM and task order. Retest without positive tabindex.'],
  'bidi-override':['تغییر اجباری جهت','کاربرد نویسهٔ تغییر جهت را بازبینی کنید. نمایش و کپی شناسه را مقایسه کنید.','Bidi override','Review the override and compare the displayed and copied identifier.'],
  'css-physical-property':['ویژگی فیزیکی CSS','وابستگی به سمت فیزیکی را بررسی و در صورت نیاز از ویژگی منطقی استفاده کنید.','Physical CSS property','Review the physical edge and consider a logical property.'],
  'css-physical-value':['جهت ثابت CSS','در صورت وابستگی به جهت خواندن، start یا end را امتحان کنید.','Physical CSS value','Try start or end if alignment follows reading direction.'],
  'tailwind-physical-class':['کلاس جهت‌دار','اگر فاصله تابع جهت متن است، ابزار منطقی Tailwind را بررسی کنید.','Directional Tailwind utility','Consider a logical utility when spacing follows reading direction.'],
  'file-too-large':['فایل بررسی نشده','فایل را جداگانه بررسی کنید. نتیجه ناقص است.','Unscanned file','Review this file separately. Coverage is incomplete.']
 };
 const imported=new Set(['html-missing-dir','html-missing-lang','input-direction-review','css-physical-property','css-physical-value','tailwind-physical-class','file-too-large']);
 const positive=n=>Number.isSafeInteger(n)&&n>0;
 function fromCli(data){
  if(!data||!positive(data.scanned)||!Array.isArray(data.findings)||!Number.isSafeInteger(data.changedFiles)||data.changedFiles<0||data.changedFiles>data.scanned)throw Error('json');
  const files=new Map();
  const findings=data.findings.map(item=>{
   const {file,line,column,rule,severity}=item||{};
   if(!file||typeof file!=='string'||!positive(line)||!positive(column)||!imported.has(rule)||!['error','warning'].includes(severity))throw Error('json');
   if((severity==='error')!==['html-missing-dir','file-too-large'].includes(rule))throw Error('json');
   if(!files.has(file))files.set(file,files.size+1);
   return {rule,severity,file:files.get(file),line,column};
  });
  const errors=findings.filter(f=>f.severity==='error').length;
  if(files.size>data.scanned||errors!==data.errors||findings.length-errors!==data.warnings)throw Error('json');
  return {version,mode:'cli',scanned:data.scanned,findings};
 }
 function fromDocument(doc,onMatch){
  const findings=[];
  const root=doc.documentElement;
  const rtl=/^(fa|ar)(-|$)/i.test(root.lang.trim());
  const add=(rule,element,index,severity='warning',target=root)=>{
   findings.push({rule,severity,element,index});
   onMatch?.(rule,target);
  };
  if(!root.lang.trim())add('html-missing-lang','html',1);
  if(rtl&&root.dir!=='rtl')add(root.hasAttribute('dir')?'html-direction-review':'html-missing-dir','html',1,root.hasAttribute('dir')?'warning':'error');
  const counts=new Map();
  let tabIndex=0;
  const elements=doc.querySelectorAll('*');
  if(elements.length>5000)throw Error('large');
  for(const el of elements){
   const tag=el.localName;
   const index=(counts.get(tag)||0)+1;
   counts.set(tag,index);
   if(el.hasAttribute('tabindex'))tabIndex++;
   if(el.hasAttribute('tabindex')&&el.tabIndex>0)add('positive-tabindex','[tabindex]',tabIndex,'warning',el);
   if(tag==='input'&&['email','url','tel'].includes(el.type)&&!el.dir){
    const parent=el.parentElement?.closest('[dir]');
    if(parent?parent.dir==='rtl':rtl)add('input-direction-review','input',index,'warning',el);
   }
   if(tag==='table'&&!['none','presentation'].includes(el.getAttribute('role'))){
    const cells=Array.from(el.querySelectorAll('th,td')).filter(c=>c.closest('table')===el);
    if(cells.length&&!cells.some(c=>c.localName==='th'))add('table-headers','table',index,'warning',el);
   }
  }
  const walker=doc.createTreeWalker(doc.body,4);
  let textIndex=0;
  while(walker.nextNode()){
   if(walker.currentNode.parentElement.closest('style,script,noscript'))continue;
   if(!walker.currentNode.data.trim())continue;
   textIndex++;
   if(/[\u202d\u202e]/u.test(walker.currentNode.data))add('bidi-override','text',textIndex,'warning',walker.currentNode);
  }
  return {version,mode:'html',scanned:1,findings};
 }
 function check(text){
  if(new TextEncoder().encode(text).length>maxBytes)throw Error('large');
  text=text.trim();
  if(!text)throw Error('empty');
  if(text.startsWith('{')){
   let data;
   try{data=JSON.parse(text)}catch{throw Error('json')}
   return fromCli(data);
  }
  if(!/^(?:<!doctype\s+html\s*>\s*)?<html(?:\s|>)/i.test(text.replace(/<!--[^]*?-->/g,'').trim()))throw Error('format');
  return fromDocument(new DOMParser().parseFromString(text,'text/html'));
 }
 return {guide,check,maxBytes,fromDocument};
})();
if(typeof module!=='undefined')module.exports=rtlRules;
