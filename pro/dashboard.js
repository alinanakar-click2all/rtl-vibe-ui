'use strict';
const $=id=>document.getElementById(id);
const labels={new:'تازه',same:'باقی‌مانده',fixed:'رفع‌شده'};
const guide={...rtlRules.guide,...rtlVisual.guide};
const num=(n,max=1000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
let data,width=320;
function validate(input){
 if(input?.format!=='rtl-pro-1'||!Array.isArray(input.rows)||input.rows.length!==3)throw Error();
 input.rows.forEach((r,i)=>{
  if(r.width!==[320,768,1440][i]||!Array.isArray(r.changes)||r.changes.length>30)throw Error();
  if(!Number.isFinite(r.pixelChange)||r.pixelChange<0||r.pixelChange>100)throw Error();
  for(const s of [r.before,r.after]){
   if(!num(s.score,100)||!num(s.excess,50000000)||!num(s.skipped))throw Error();
   if(s.image!==undefined&&(!/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(s.image)||s.image.length>3000000))throw Error();
  }
  if(new Set(r.changes.map(c=>c.rule)).size!==r.changes.length)throw Error();
  for(const c of r.changes)if(!Object.hasOwn(guide,c.rule)||!Object.keys(labels).every(k=>num(c[k])))throw Error();
 });
 return input;
}
function el(tag,text,cls){
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 if(cls)node.className=cls;
 return node;
}
function render(print=false){
 const rows=print?data.rows:data.rows.filter(r=>r.width===width);
 const filter=print?'all':$('filter').value;
 $('metrics').replaceChildren();$('matrix').replaceChildren();$('findings').replaceChildren();$('photos').replaceChildren();
 for(const [key,label] of Object.entries(labels)){
  const card=el('div',label+(print?' در سه عرض':''),'metric');
  card.append(el('b',rows.flatMap(r=>r.changes).reduce((n,c)=>n+c[key],0)));
  $('metrics').append(card);
 }
 $('chart').replaceChildren();
 for(const r of data.rows){
  const line=el('div'),track=el('div'),fill=el('div');
  fill.style.width=r.pixelChange+'%';track.append(fill);
  line.dir='ltr';line.append(el('span',r.width+' px'),track,el('b',r.pixelChange+'%'));
  $('chart').append(line);
  const tr=el('tr');
  tr.append(el('td',r.width+' px'));
  for(const key of ['score','excess','skipped']){
   const cell=el('td',r.before[key]+' → '+r.after[key]);
   if(key==='score'){
    const meter=el('meter');meter.max=100;meter.value=r.after.score;
    meter.setAttribute('aria-label','امتیاز جدید در عرض '+r.width);cell.append(meter);
   }
   tr.append(cell);
  }
  $('matrix').append(tr);
 }
 const grouped=new Map();
 for(const row of rows){
  for(const c of row.changes){
   if(!grouped.has(c.rule))grouped.set(c.rule,[]);
   const parts=Object.keys(labels).filter(k=>c[k]&&(filter==='all'||filter===k)).map(k=>labels[k]+' '+c[k]);
   if(parts.length)grouped.get(c.rule).push((print?row.width+' پیکسل · ':'')+parts.join('، '));
  }
  if(row.before.image&&row.after.image){
   const pair=el('article');
   for(const side of ['before','after']){
    const fig=el('figure'),img=el('img');
    img.src=row[side].image;img.alt=side==='before'?'قبل':'بعد';
    fig.append(el('figcaption',img.alt+' · '+row.width+' px'),img);pair.append(fig);
   }
   if(!$('photos').childElementCount)$('photos').append(el('h2','شواهد تصویری  /  '+$('customer').textContent));
   $('photos').append(pair);
  }
 }
 for(const [rule,details] of grouped){
  if(!details.length)continue;
  const item=el('div',undefined,'item');
  item.append(el('b',guide[rule][0]),el('span',details.join(' / ')),el('p',guide[rule][1]));
  $('findings').append(item);
 }
 if(!$('findings').childElementCount)$('findings').textContent='در این انتخاب یافته‌ای ثبت نشده است.';
 for(const b of $('widths').children)b.setAttribute('aria-pressed',String(+b.value===width));
}
function change(input,sample){
 data=validate(input);
 document.querySelector('.layout').hidden=false;
 $('snapshot').hidden=true;
 document.querySelector('h1').textContent='مقایسهٔ دو نسخه';
 $('print').disabled=false;
 document.dispatchEvent(new Event('comparison'));
 $('source').textContent=(sample?'نمونهٔ تمرینی':'گزارش واردشده')+' · سه عرض · '+new Date().toLocaleDateString('fa');
 $('error').textContent='';$('filter').value='all';width=320;render();
}
for(const n of [320,768,1440]){
 const b=el('button',n+' px');b.dir='ltr';b.value=n;
 b.onclick=()=>{width=n;render()};$('widths').append(b);
}
$('filter').onchange=()=>render();
$('reset').onclick=()=>change(window.proDemo,true);
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>20000000)throw Error();
  change(JSON.parse(await file.text()),false);
 }catch{$('error').textContent='فایل نامعتبر یا بیش از ۲۰ مگابایت است. گزارش قبلی حفظ شد.'}
 e.target.value='';
};
function brand(){
 $('customer').textContent=$('name').value.trim()||'گزارش کیفیت رابط';
 $('project').textContent=$('title').value.trim()||'بازآزمایی تجربهٔ راست‌به‌چپ';
 document.body.style.setProperty('--accent',$('color').value);
}
for(const id of ['name','title','color'])$(id).oninput=brand;
$('remove').onclick=()=>{$('logo').hidden=true;$('logo').removeAttribute('src');$('upload').value=''};
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(!['image/png','image/jpeg'].includes(file.type)||file.size>1048576)throw Error();
  const bitmap=await createImageBitmap(file);
  const c=el('canvas'),scale=Math.min(1,480/Math.max(bitmap.width,bitmap.height));
  c.width=Math.max(1,bitmap.width*scale);c.height=Math.max(1,bitmap.height*scale);
  c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();
  $('logo').src=c.toDataURL();$('logo').hidden=false;$('error').textContent='';
 }catch{$('error').textContent='نشان معتبر PNG یا JPEG تا یک مگابایت انتخاب کنید.'}
};
let prepared=false;
window.onbeforeprint=()=>{if(!prepared)render(true)};
window.onafterprint=()=>render();
$('print').onclick=async()=>{
 render(true);prepared=true;
 await Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>{})));
 window.print();prepared=false;
};
brand();change(window.proDemo,true);
