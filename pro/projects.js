'use strict';
(()=>{
 const key='rtl-audit.projects.v1';
 let scan=null;
 const notify=text=>$('status').textContent=text;
 function snapshot(input){
  const {width,height,score,excess,groups}=input;
  if(!num(width)||!width||!num(height)||!height||!num(score,100)||!num(excess,50000000)||
   !Array.isArray(groups)||groups.length>30)throw Error();
  const clean=groups.map(([rule,count])=>{
   if(typeof rule!=='string'||!Object.hasOwn(guide,rule)||!num(count)||!count)throw Error();
   return [rule,count];
  });
  return {width,height,score,excess,groups:clean};
 }
 function compact(input){
  const stats=({score,excess,skipped})=>({score,excess,skipped});
  return {format:'rtl-pro-1',rows:validate(input).rows.map(r=>({
   width:r.width,pixelChange:r.pixelChange,before:stats(r.before),after:stats(r.after),
   changes:r.changes.map(c=>({rule:c.rule,new:c.new,same:c.same,fixed:c.fixed}))
  }))};
 }
 function show(value){
  scan=snapshot(value);
  document.querySelector('.layout').hidden=true;
  $('snapshot').hidden=false;
  $('print').disabled=true;
  $('source').textContent='خلاصهٔ افزونه · یک عرض';
  document.querySelector('h1').textContent='ممیزی زبانه';
  $('viewport').textContent=scan.width+' × '+scan.height+' px';
  $('scanStats').textContent='امتیاز ایستا '+scan.score+' از ۱۰۰ · سرریز '+scan.excess+' پیکسل';
  $('scanRules').replaceChildren();
  if(!scan.groups.length)$('scanRules').textContent='یافته‌ای ثبت نشد.';
  for(const [rule,count] of scan.groups){
   const item=el('div',undefined,'item');
   item.append(el('b',guide[rule][0]+' × '+count),el('p',guide[rule][1]));
   $('scanRules').append(item);
  }
  $('error').textContent='';
 }
 document.addEventListener('comparison',()=>{scan=null;notify('')});
 function read(){
  const records=JSON.parse(localStorage.getItem(key)||'[]');
  if(!Array.isArray(records))throw Error();
  return records;
 }
 function safe(fn){
  try{fn()}catch{notify('دسترسی به پروژه یا ذخیرهٔ آن ممکن نشد. تنظیمات حافظهٔ سایت را بررسی کنید.')}
 }
 function action(label,fn){
  const button=el('button',label);
  button.onclick=()=>safe(fn);return button;
 }
 function save(list){
  if(list.length)localStorage.setItem(key,JSON.stringify(list));
  else localStorage.removeItem(key);
  listProjects();
 }
 function listProjects(){
  const records=read();
  $('records').replaceChildren();
  for(const name of new Set(records.map(r=>r.name))){
   const block=el('details'),items=records.filter(r=>r.name===name);
   block.append(el('summary',name+' · '+items.length+' نتیجه'));
   block.append(action('انتخاب پروژه',()=>{$('alias').value=name;$('alias').focus()}));
   for(const entry of items){
    const row=el('div',undefined,'bar');
    row.append(el('span',new Date(entry.at).toLocaleString('fa')+' · '+(entry.scan?'افزونه':'مقایسه')),
     action('باز کردن',()=>{
      $('name').value='';$('title').value='';$('color').value='#08685a';
      $('remove').click();brand();
      if(entry.scan)show(entry.scan);
      else change(compact(entry.report),false);
      $('alias').value=name;
      $('source').textContent='پروژهٔ محلی · '+new Date(entry.at).toLocaleDateString('fa');
      notify('آمار ذخیره‌شده باز شد. تصاویر و اطلاعات برند در تاریخچه نیستند.');
     }),
     action('حذف نتیجه',()=>{
      if(confirm('این نتیجه از تاریخچهٔ محلی حذف شود؟')){
       save(read().filter(r=>r.id!==entry.id));notify('نتیجه حذف شد.');
      }
     }));
    block.append(row);
   }
   $('records').append(block);
  }
 }
 $('manage').onclick=()=>{
  $('library').hidden=!$('library').hidden;
  $('manage').setAttribute('aria-expanded',!$('library').hidden);
  if(!$('library').hidden)safe(listProjects);
 };
 $('saveProject').onclick=()=>safe(()=>{
  const name=$('alias').value.trim();
  if(!name)return notify('نام مستعار پروژه را وارد کنید.');
  const records=read();
  if(records.length>=50)return notify('حداکثر ۵۰ نتیجه ذخیره می‌شود. برای ثبت جدید یک نتیجه را حذف کنید.');
  records.unshift({id:crypto.randomUUID(),at:Date.now(),name,...(scan?{scan}:{report:compact(data)})});
  save(records);notify('خلاصه در همین مرورگر ذخیره شد.');
 });
 if(location.hash.startsWith('#scan=')){
  const value=location.hash.slice(6);
  history.replaceState(null,'',location.pathname+location.search);
  try{
   if(value.length>6000)throw Error();
   show(JSON.parse(decodeURIComponent(value)));
  }catch{$('error').textContent='خلاصهٔ افزونه معتبر نیست. نمونهٔ تمرینی نمایش داده شده است.'}
 }
})();
