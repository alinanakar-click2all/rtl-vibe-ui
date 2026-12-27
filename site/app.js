'use strict';
const byId=id=>document.getElementById(id);
const orders=[
  ['INV-27/A','سارا احمدی','Sara Ahmadi',1245000,0],
  ['INV-27/B','علی مرادی','Ali Moradi',1380000,1],
  ['INV-28/A','نیلوفر راد','Niloufar Rad',945000,2],
  ['INV-29/C','امیر کیانی','Amir Kiani',2150000,0]
];
const words={
  fa:{head:'سفارش‌ها',search:'جست‌وجوی شناسه یا نام',columns:['سفارش','مبلغ (تومان)','وضعیت','جزئیات'],
    states:['پرداخت شده','در انتظار','ارسال شده'],item:'سفارش',empty:'سفارشی با این مشخصات پیدا نشد.',clear:'پاک کردن جست‌وجو',close:'بستن',customer:'نام مشتری'},
  en:{head:'Orders',search:'Search by ID or name',columns:['Order','Total (toman)','Status','Details'],
    states:['Paid','Pending','Shipped'],item:'orders',empty:'No matching orders.',clear:'Clear search',close:'Close',customer:'Customer'}
};
const query=byId('query');
let lang='fa';
const number=n=>n.toLocaleString(lang==='fa'?'fa-IR':'en-US');
const element=(tag,text)=>{
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
};
function openOrder(row){
  const t=words[lang];
  const [id,fa,en,price,status]=row;
  byId('detailTitle').replaceChildren(t.columns[3]+' ',element('bdi',id));
  const fields=[[t.customer,lang==='fa'?fa:en],[t.columns[1],number(price)],[t.columns[2],t.states[status]]];
  byId('facts').replaceChildren(...fields.flatMap(([label,value])=>[element('dt',label),element('dd',value)]));
  byId('detail').showModal();
}
function render(){
  const t=words[lang];
  const q=query.value.trim().toLowerCase().replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776));
  const list=orders.filter(row=>row.slice(0,3).some(s=>s.toLowerCase().includes(q)));
  byId('empty').hidden=list.length>0;
  document.querySelector('#orders table').hidden=!list.length;
  byId('counter').textContent=number(list.length)+' '+t.item;
  byId('notice').textContent=list.length?byId('counter').textContent:t.empty;
  byId('rows').replaceChildren(...list.map(row=>{
    const [id,fa,en,price,status]=row;
    const tr=document.createElement('tr');
    const [record,amount,state,action]=Array.from({length:4},()=>tr.insertCell());
    record.append(element('bdi',id),element('small',lang==='fa'?fa:en));
    amount.append(element('bdi',number(price)));
    const badge=element('span',t.states[status]);
    badge.className=['tag','tag pending','tag sent'][status];
    state.append(badge);
    const button=element('button','');
    button.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5 7 10l5 5"/></svg>';
    if(lang==='en')button.firstElementChild.style.transform='rotate(180deg)';
    button.dir='ltr';
    button.setAttribute('aria-label',t.columns[3]+' '+id);
    button.addEventListener('click',()=>openOrder(row));
    action.append(button);
    return tr;
  }));
}
function switchLanguage(next){
  lang=next;
  const t=words[lang];
  const pane=byId('orders');
  pane.lang=lang;
  pane.dir=lang==='fa'?'rtl':'ltr';
  for(const key of Object.keys(words))byId(key).setAttribute('aria-pressed',String(key===lang));
  byId('listTitle').textContent=t.head;
  query.placeholder=t.search;
  query.setAttribute('aria-label',t.search);
  pane.querySelectorAll('th').forEach((el,i)=>(el.firstElementChild||el).textContent=t.columns[i]);
  byId('none').textContent=t.empty;
  byId('clear').textContent=t.clear;
  byId('close').textContent=t.close;
  render();
}
for(const key of Object.keys(words))byId(key).onclick=()=>switchLanguage(key);
query.oninput=render;
byId('clear').onclick=()=>{query.value='';render();query.focus()};
const english=document.documentElement.lang==='en';
switchLanguage(english?'en':'fa');
const examples=english?[
  'Design a Persian orders queue. At 320px, make it possible to compare two order IDs and totals. Restore focus to the same order after closing details and preserve search.',
  'Review an Arabic tracking form without editing it. Check keyboard navigation, email direction and error recovery. Give the location, impact and retest steps for each issue.',
  'Fix only the display direction of INV-27/A in a Persian confirmation. Preserve the copied value and existing styles.'
]:[
  'صف سفارش‌های فارسی بساز. در عرض ۳۲۰ پیکسل شناسه و مبلغ دو سفارش را بتوان مقایسه کرد. بعد از بستن جزئیات، فوکوس به همان سفارش برگردد و جست‌وجو حفظ شود.',
  'فرم عربی پیگیری درخواست را فقط بازبینی کن. دسترسی با صفحه‌کلید، جهت ایمیل و بازگشت از خطا را بررسی کن. برای هر مشکل محل، اثر و روش بازآزمایی را بنویس.',
  'در پاراگراف فارسی «سفارش INV-27/A ثبت شد» فقط جهت نمایش شناسه را اصلاح کن. مقدار قابل کپی و سبک فعلی صفحه را حفظ کن.'
];
const choices=document.querySelectorAll('[data-case]');
function selectExample(button){
  choices.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  byId('request').replaceChildren(element('bdi','$rtl-vibe-ui'),' '+examples[Number(button.dataset.case)]);
  byId('copied').textContent='';
}
choices.forEach(el=>el.onclick=()=>selectExample(el));
selectExample(choices[0]);
byId('copy').onclick=async()=>{
  const text=byId('request');
  try{
    await navigator.clipboard.writeText(text.textContent);
    byId('copied').textContent=english?'Prompt copied.':'درخواست کپی شد.';
  }catch{
    text.focus();
    const range=document.createRange();
    range.selectNodeContents(text);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    byId('copied').textContent=english?'Text selected. Use your device’s copy command.':'متن انتخاب شد. از فرمان کپی دستگاه استفاده کنید.';
  }
};

const hints=english?[
  'Compare the space used by IDs, totals and order status.',
  'Look at the reading order of Arabic labels and Latin input.',
  'Check the headline wrap and the position of text size controls.',
  'Find the unavailable size and the X-12 model code.'
]:[
  'فضای شناسه، مبلغ و وضعیت هر سفارش را مقایسه کنید.',
  'ترتیب خواندن برچسب‌های عربی و ورودی لاتین را ببینید.',
  'شکست تیتر و جای کنترل اندازهٔ نوشته را بررسی کنید.',
  'اندازهٔ ناموجود و شناسهٔ مدل X-12 را پیدا کنید.'
];
const shots=document.querySelectorAll('.shot');
function updateGallery(){
  const scene=document.querySelector('[data-scene][aria-pressed=true]');
  const size=document.querySelector('[data-size][aria-pressed=true]').dataset.size;
  byId('compare').textContent=scene.textContent+' · '+size+'px — '+hints[scene.dataset.scene-1];
  for(const shot of shots){
    const img=shot.querySelector('img');
    img.src='media/v'+scene.dataset.scene+'-'+shot.dataset.build+'-'+size+'.png';
    img.alt=scene.textContent+' · '+size+'px';
  }
}
for(const button of document.querySelectorAll('.segments button')){
  button.onclick=()=>{
    for(const option of button.parentElement.children)option.setAttribute('aria-pressed',String(option===button));
    updateGallery();
  };
}
for(const shot of shots){
  shot.onclick=()=>{
    const img=shot.querySelector('img');
    byId('large').src=img.src;
    byId('zoomTitle').textContent=img.alt+' · '+shot.querySelector('bdi').textContent;
    byId('zoom').showModal();
    byId('large').parentElement.scrollTo(0,0);
  };
}
updateGallery();
