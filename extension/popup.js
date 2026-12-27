'use strict';
const byId=id=>document.getElementById(id);
let en=false,summary=null,busy=false,failed=false;
const t=(fa,english)=>en?english:fa;
const ltr=value=>en?String(value):'\u2066'+value+'\u2069';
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
const storage=chrome.storage.local;
let records=[],ready=false,problem=false;
function historyView(){
 const active=!byId('past').hidden;
 byId('audit').textContent=t('ممیزی صفحه','Page audit');
 byId('history').textContent=t('تاریخچه','History')+' · '+records.length;
 byId('history').setAttribute('aria-pressed',active);
 byId('audit').setAttribute('aria-pressed',!active);
 byId('opt').textContent=t('ذخیرهٔ محلی خلاصه‌ها','Save summaries locally');
 byId('privacy').textContent=t('۲۰ بررسی آخر بدون نشانی، عنوان یا متن صفحه. خاموش کردن، همهٔ سوابق را پاک می‌کند.','Last 20 scans without page URL, title or text. Switching off deletes all entries.');
 byId('erase').textContent=t('پاک کردن تاریخچه','Clear history');
 byId('erase').disabled=!ready||!records.length;
 byId('save').disabled=!ready;
 byId('error').textContent=problem?t('دسترسی به تاریخچه ممکن نشد. دوباره تلاش کنید.','History unavailable. Please retry.'):'';
 byId('rows').replaceChildren();
 for(const r of records){
  const row=document.createElement('li'),detail=document.createElement('small');
  row.textContent=new Date(r.at).toLocaleString(en?'en':'fa')+' · '+t('امتیاز ','Score ')+r.score;
  detail.textContent=ltr(r.width+' × '+r.height+' px')+' · '+r.staticCount+t(' ایستا · ',' static · ')+r.visualCount+t(' دیداری',' visual');
  row.append(detail);
  byId('rows').append(row);
 }
}
for(const id of ['audit','history'])byId(id).onclick=()=>{
 byId('live').hidden=id==='history';
 byId('past').hidden=id==='audit';
 historyView();
};
async function update(action,entry){
 ready=false;
 historyView();
 try{
  await navigator.locks.request('audit-history',async()=>{
   await storage.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
   const previous=(await storage.get('history')).history;
   const enabled=Array.isArray(previous);
   records=enabled?previous:[];
   byId('save').checked=enabled;
   if(action==='disable')await storage.remove('history');
   if((action==='enable'&&!enabled)||(action==='clear'&&enabled))await storage.set({history:[]});
   if(action==='append'&&enabled)await storage.set({history:[entry,...records].slice(0,20)});
   const current=(await storage.get('history')).history;
   byId('save').checked=Array.isArray(current);
   records=current||[];
  });
  problem=false;
 }catch{problem=true}
 ready=true;
 historyView();
}
byId('save').onchange=()=>update(byId('save').checked?'enable':'disable');
byId('erase').onclick=()=>update('clear');
function render(){
 historyView();
 byId('metrics').hidden=!summary;
 byId('bridge').hidden=!summary;
 byId('openPro').removeAttribute('href');
 byId('intro').hidden=!!summary;
 document.documentElement.lang=en?'en':'fa';
 document.documentElement.dir=en?'ltr':'rtl';
 byId('lang').textContent=t('English','فارسی');
 byId('dismiss').textContent=t('برداشتن نشان','Remove highlight');
 byId('lang').lang=en?'fa':'en';
 byId('intro').textContent=t('جهت متن، کنتراست و چیدمان را در صفحه‌ای که مجوز بررسی آن را دارید بسنجید.','Inspect direction, contrast and layout on an authorized page.');
 byId('note').textContent=t('فقط سند اصلی تا ۵۰۰۰ عنصر. برای مقایسه، عرض پنجره را تغییر دهید و دوباره بررسی کنید.','Main document up to 5,000 elements. Resize and rescan to compare widths.');
 byId('run').disabled=busy;
 byId('run').textContent=t('بررسی زبانهٔ فعلی','Check current tab');
 const state=byId('state');
 byId('groups').replaceChildren();
 if(!summary){
  state.textContent=busy?t('در حال بررسی…','Checking…'):failed?t('صفحه قابل بررسی نیست. مجوز، نوع صفحه یا اندازه را بررسی کنید.','Cannot scan. Check page permissions, type or size.'):'';
  return;
 }
 state.textContent=t('امتیاز ایستا ','Static score ')+ltr(summary.score+' / 100')+' · '+(summary.errors+summary.warnings)+t(' یافتهٔ ایستا',' static findings');
 const v=summary.visual;
 const snapshot={width:v.width,height:v.height,score:summary.score,excess:v.excess,
  groups:[...summary.groups,...v.groups].map(({rule,count})=>[rule,count])};
 byId('openPro').href='https://alinanakar-click2all.github.io/rtl-vibe-ui/pro/index.html#scan='+encodeURIComponent(JSON.stringify(snapshot));
 byId('openPro').textContent=t('باز کردن خلاصه در داشبورد Pro ↗','Open summary in Pro ↗');
 byId('notice').textContent=t('فقط ابعاد، امتیاز، سرریز و شمارش قواعد. نشانی و متن صفحه منتقل نمی‌شود.','Only size, score, overflow and rule counts. No page URL or text.');
 const count=v.groups.reduce((n,g)=>n+g.count,0);
 byId('state').textContent+=' · '+count+t(' دیداری',' visual');
 const score=byId('score');
 score.textContent=summary.score;
 score.style.setProperty('--value',summary.score+'%');
 byId('size').textContent=ltr(v.width+' × '+v.height+' px')+' · '+v.excess+t(' پیکسل سرریز',' px overflow');
 byId('stats').textContent=t('کنتراست · ','Contrast · ')+v.checked+t(' بررسی، ',' checked, ')+v.skipped+t(' نامشخص',' unknown');

 for(const item of [...v.groups,...summary.groups]){
  const copy=rtlRules.guide[item.rule]??rtlVisual.guide[item.rule];
  const li=document.createElement('li');
  const tag=document.createElement('span');
  tag.textContent=item.priority??t('دیداری','Visual');
  li.append(tag,' · '+copy[en?2:0]+' × '+item.count);
  const tip=document.createElement('small');
  tip.textContent=copy[en?3:1];
  li.append(tip);
  const button=document.createElement('button');
  let index=0;
  const label=()=>{
   button.textContent=t('نمایش محل','Locate')+' · '+ltr((index+1)+' / '+item.count);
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
byId('lang').onclick=()=>{en=!en;byId('location').textContent='';render()};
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
  const {width,height,groups}=summary.visual;
  await update('append',{at:Date.now(),width,height,score:summary.score,
   staticCount:summary.errors+summary.warnings,visualCount:groups.reduce((n,g)=>n+g.count,0)});
 }catch{failed=true}
 finally{busy=false;render()}
};
render();
update('load');
