'use strict';
const $=id=>document.getElementById(id);
const fields=['name','stage','amount','next','due'];
const stages=Object.fromEntries([...$('stage').options].map(o=>[o.value,o.text]));
let records=[],historyRows=[],active=null,timer;
function lock(){
 clearTimeout(timer);active=null;records=[];historyRows=[];
 $('work').hidden=$('logout').hidden=true;$('login').hidden=false;
 $('rows').replaceChildren();$('history').textContent=$('stats').textContent=$('query').value='';
 $('edit').reset();$('login').reset();
}
async function request(path,data){
 const r=await fetch(path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});
 if(r.status===401)lock();
 if(!r.ok)throw Error(({401:'رمز نادرست است یا نشست پایان یافته است.',429:'تلاش‌ها زیاد است. پنج دقیقه بعد دوباره امتحان کنید.',409:'پرونده تغییر کرده است. پیش از ویرایش صفحه را تازه کنید.'})[r.status]||'عملیات انجام نشد.');
 clearTimeout(timer);timer=setTimeout(lock,900000);
 return r.json();
}
function edit(r){
 active=r;$('edit').reset();
 if(r)for(const k of fields)$(k).value=r[k];
 $('history').textContent=historyRows.filter(h=>h.lead===r?.id).map(h=>new Date(h.at).toLocaleString('fa')+' · '+stages[h.stage]+' · '+h.note).join('\n');
}
function render(){
 const d=new Date();const day=new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
 const due=r=>r.due&&r.due<=day&&!['won','closed'].includes(r.stage);
 $('stats').textContent=records.length+' پرونده · '+records.filter(due).length+' پیگیری سررسیده';
 $('rows').replaceChildren();
 for(const r of records){
  if($('today').checked&&!due(r)||!(r.name+' '+r.next).includes($('query').value.trim()))continue;
  const row=document.createElement('article'),button=document.createElement('button');
  row.textContent=r.name+' · '+stages[r.stage]+'\n'+(r.due||'بدون موعد')+' · '+r.next;
  button.textContent='پیگیری';button.onclick=()=>{edit(r);$('name').focus()};
  row.append(button);$('rows').append(row);
 }
}
async function refresh(){
 const data=await request('/leads');
 records=data.items;historyRows=data.history;
 $('work').hidden=$('logout').hidden=false;$('login').hidden=true;
 edit(null);render();
}
function run(action){
 return async e=>{
  e.preventDefault();$('status').textContent='';
  const b=e.submitter||e.currentTarget;b.disabled=true;
  try{await action()}catch(error){$('status').textContent=error.message}
  finally{b.disabled=false}
 };
}
$('login').onsubmit=run(async()=>{
 const password=$('password').value;$('password').value='';
 await request('/login',{password});await refresh();
});
$('logout').onclick=run(async()=>{try{await request('/logout',{})}finally{lock()}});
$('edit').onsubmit=run(async()=>{
 const body=Object.fromEntries(fields.map(k=>[k,$(k).value]));
 await request('/save',{...body,amount:Number(body.amount),note:$('note').value,id:active?.id,version:active?.version});
 await refresh();$('status').textContent='پرونده ذخیره شد.';
});
$('new').onclick=()=>edit(null);
$('today').onchange=$('query').oninput=render;
window.addEventListener('pagehide',lock);
refresh().catch(lock);
