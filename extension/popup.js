'use strict';
const byId=id=>document.getElementById(id);
let en=false,summary=null,busy=false,failed=false;
const t=(fa,english)=>en?english:fa;
let target=null;
async function locate(rule,index){
 const current=target;
 if(!current)return;
 let status='stale';
 try{
  const [entry]=await chrome.scripting.executeScript({
   target:current,args:[rule,index],
   func:(rule,index)=>globalThis.__rtlAuditLocationV1?.show(rule,index)??'stale'
  });
  status=entry?.result??'stale';
 }catch{status='stale'}
 if(target!==current)return;
 const messages={
  stale:t('صفحه تغییر کرده یا زمان بررسی گذشته است. دوباره بررسی کنید.','Page changed or scan expired. Scan again.'),
  hidden:t('عنصر در حال حاضر دیده نمی‌شود.','Element is not currently visible.'),
  cleared:'',shown:t('محل برای ۶ ثانیه مشخص شد.','Highlighted for 6 seconds.'),
  document:t('این مورد به کل سند مربوط است.','This finding applies to the whole document.')
 };
 byId('location').textContent=messages[status];
 byId('dismiss').hidden=!['shown','document'].includes(status);
}
byId('dismiss').onclick=()=>locate('',0);
function render(){
 document.documentElement.lang=en?'en':'fa';
 document.documentElement.dir=en?'ltr':'rtl';
 byId('lang').textContent=t('English','فارسی');
 byId('dismiss').textContent=t('برداشتن نشان','Remove highlight');
 byId('lang').lang=en?'fa':'en';
 byId('intro').textContent=t('فقط صفحهٔ مجاز فعلی را در همین مرورگر بررسی کنید.','Check only an authorized page in this browser.');
 byId('note').textContent=t('فقط سند اصلی تا ۵۰۰۰ عنصر. بازبینی انسانی لازم است.','Main document only, up to 5,000 elements. Manual review required.');
 byId('run').disabled=busy;
 byId('run').textContent=t('بررسی زبانهٔ فعلی','Check current tab');
 const state=byId('state');
 byId('groups').replaceChildren();
 if(!summary){
  state.textContent=busy?t('در حال بررسی…','Checking…'):failed?t('صفحه قابل بررسی نیست. مجوز، نوع صفحه یا اندازه را بررسی کنید.','Cannot scan. Check page permissions, type or size.'):'';
  return;
 }
 state.textContent=t('امتیاز ایستا ','Static score ')+summary.score+' / 100 · '+(summary.errors+summary.warnings)+t(' یافته',' findings');
 for(const item of summary.groups){
  const copy=rtlRules.guide[item.rule];
  const li=document.createElement('li');
  li.textContent=item.priority+' · '+copy[en?2:0]+' × '+item.count;
  const tip=document.createElement('small');
  tip.textContent=copy[en?3:1];
  li.append(tip);
  const button=document.createElement('button');
  let index=0;
  const label=()=>{
   button.textContent=t('نمایش محل','Locate')+' · '+(index+1)+' / '+item.count;
   button.setAttribute('aria-label',button.textContent+' · '+copy[en?2:0]);
  };
  button.dataset.rule=item.rule;
  label();
  button.onclick=async()=>{
   await locate(item.rule,index);
   index=(index+1)%item.count;
   label();
  };
  li.append(button);
  byId('groups').append(li);
 }
}
byId('lang').onclick=()=>{en=!en;render()};
byId('run').onclick=async()=>{
 target=null;
 byId('location').textContent='';
 byId('dismiss').hidden=true;
 busy=true;summary=null;failed=false;render();
 try{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!tab?.id||!/^https?:/.test(tab.url||''))throw Error('Unsupported page');
  const [entry]=await chrome.scripting.executeScript({target:{tabId:tab.id},files:['scan.js']});
  if(!entry?.result?.complete||entry.frameId!==0||!entry.documentId)throw Error('Unavailable');
  target={tabId:tab.id,documentIds:[entry.documentId]};
  summary=entry.result;
 }catch{failed=true}
 finally{busy=false;render()}
};
render();
