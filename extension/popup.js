'use strict';
const byId=id=>document.getElementById(id);
let en=false,summary=null,busy=false,failed=false;
const t=(fa,english)=>en?english:fa;
function render(){
 document.documentElement.lang=en?'en':'fa';
 document.documentElement.dir=en?'ltr':'rtl';
 byId('lang').textContent=t('English','فارسی');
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
  byId('groups').append(li);
 }
}
byId('lang').onclick=()=>{en=!en;render()};
byId('run').onclick=async()=>{
 busy=true;summary=null;failed=false;render();
 try{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!tab?.id||!/^https?:/.test(tab.url||''))throw Error('Unsupported page');
  const [entry]=await chrome.scripting.executeScript({target:{tabId:tab.id},files:['scan.js']});
  if(!entry?.result?.complete||entry.frameId!==0)throw Error('Unavailable');
  summary=entry.result;
 }catch{failed=true}
 finally{busy=false;render()}
};
render();
