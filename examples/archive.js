'use strict';
// Synthetic local laboratory. No persistent storage or external transport.
const $=id=>document.getElementById(id),fa=n=>n.toLocaleString('fa-IR');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fold=s=>s.toLowerCase().replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)%16).replaceAll('ي','ی').replaceAll('ك','ک').replace(/[‌\s-]/g,'');
const ext=s=>s.split('.').at(-1).toLowerCase();
function nameOf(s){const i=s.lastIndexOf('.');return '<bdi>'+esc(s.slice(0,i))+'</bdi> <bdi dir="ltr">'+esc(s.slice(i))+'</bdi>'}
const names='مدیریت فایل|کتابخانهٔ رسانه|انتخاب فایل|بارگذاری گروهی|مرکز انتقال|پیوست فاکتور|پیوست ردیف|پروندهٔ پرسنلی|پروندهٔ مشتری|نمایشگر سند|اسکن موبایل|بازبینی OCR|مدیریت قرارداد|مقایسهٔ نسخه‌ها|بایگانی اسناد|بایگانی فیزیکی|مجوز و اشتراک|سلامت بایگانی|گردش خرید'.split('|');
const types='فاکتور خرید|فاکتور فروش|پیش‌فاکتور|رسید پرداخت|سند حسابداری|چک و سفته|ضمانت‌نامه|حوالهٔ انبار|رسید انبار|اسناد حمل|قرارداد|الحاقیه|نامهٔ وارده|نامهٔ صادره|صورت‌جلسه|بخشنامه|مجوز|مدارک پرسنلی|مدارک هویتی|بیمه‌نامه'.split('|');
const policy={folders:['مالی','حقوقی','منابع انسانی','رسانه'],max:128*1024*1024,count:500,parallel:3,chunk:1024*1024,allow:'pdf png jpg jpeg webp gif txt csv json xlsx docx'.split(' '),required:['کارت ملی','مدرک تحصیلی','گواهی سلامت'],shareDays:2,managers:[0]};
const b=(id,text,c='')=>'<button id="'+id+'" class="'+c+'">'+text+'</button>';
const act=(op,id,text)=>'<button data-op="'+op+'" data-id="'+id+'">'+text+'</button>';
const go=(i,t=names[i])=>'<button data-go="'+i+'">'+t+'</button>';
const field=(id,label,v='')=>'<label>'+label+' <input id="'+id+'" maxlength="100" value="'+esc(v)+'"></label>';
const pick=(id,label,a,n=0)=>'<label>'+label+' <select id="'+id+'">'+a.map((s,i)=>'<option '+(i===n?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>';
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',box=t=>'<div class="panel">'+t+'</div>';
const scope=()=>[$('org').selectedIndex,$('branch').selectedIndex].join('-');
const dbs=new Map();
const imageTypes=["jpg","jpeg","png","webp","gif"];
let scene=0,current=1,folder=0,q='',limit=40,trash=false,revoked=false,online=true,epoch=0,url='',angle=0,scan=null;
const manager=()=>!revoked&&policy.managers.includes($('role').selectedIndex);
const visible=f=>f&&(!f.private||manager())&&(!f.blocked||manager());
function make(){
 const seed=[['فاکتور خرید ۰۰۱۲۵.pdf',0,0],['قرارداد شرکت ABC-1404-v2.pdf',1,10],['صورت ریز خرید.xlsx',0,4],['رسید تحویل ۰۲۱.png',0,8],['مدارک استخدام.pdf',2,17],['سفال لعاب‌دار.jpg',3,0],['نامه خرید.txt',0,12]];
 return {files:seed.map(([name,dir,type],i)=>({id:i+1,name,dir,type,private:i===4,hold:i===1,code:'00'+(125+i),meta:{},notes:[]})),seq:7,selected:new Set(),jobs:[],log:[],bindings:{},versions:['پرداخت ۳۰ روزه','پرداخت ۴۵ روزه'],docs:['تأیید شد','ناقص','منقضی'],day:0,share:0,location:'اتاق ۲ / قفسه ۳ / زونکن ۱۲',steps:[],amount:'900000',messages:[]};
}
function db(){if(!dbs.has(scope()))dbs.set(scope(),make());return dbs.get(scope())}
const find=id=>db().files.find(f=>f.id===id&&visible(f)),valid=f=>visible(f)&&!f.deleted&&!f.blocked;
function note(t){$('status').textContent=t;db().log.unshift(t)}
function choose(kind){return ({photo:1,large:4,invoice:5,line:6,staff:7,customer:8,camera:10,contract:12,archive:14})[kind]??2}
const personnel=f=>f.private||f.dir===2;
const linkable=f=>valid(f)&&(scene!==8||!personnel(f));
function icon(f){const e=ext(f.name);if(f.thumb&&!f.blocked)return '<img class="thumb" alt="" width="62" height="62" src="'+f.thumb+'">';return '<span class="ext '+(e==='pdf'?'':e==='xlsx'?'xls':'pic')+'">'+esc(e.toUpperCase())+'</span>'}
const searchKeys=new WeakMap();
function searchKey(f){
 if(!searchKeys.has(f))searchKeys.set(f,fold([f.name,f.code,types[f.type],...Object.values(f.meta),f.content||''].join(' ')));
 return searchKeys.get(f);
}
function list(){
 const d=db(),key=fold(q);
 return d.files.filter(f=>visible(f)&&!!f.deleted===trash&&(!folder||f.dir===folder-1)&&(!key||searchKey(f).includes(key)));
}
function feed(){
 const d=db(),arr=list(),f=arr.find(x=>x.id===current)||arr[0];
 current=f?.id||0;
 $('results').innerHTML=arr.slice(0,limit).map(x=>'<article class="file '+(x===f?'active':'')+'"><input type="checkbox" aria-label="انتخاب '+esc(x.name)+'" data-check="'+x.id+'" '+(d.selected.has(x.id)?'checked':'')+'>'+icon(x)+'<div class="grow"><button class="name" data-op="select" data-id="'+x.id+'">'+nameOf(x.name)+'</button><small>'+esc(policy.folders[x.dir])+' • '+esc(x.code)+' • '+types[x.type]+'</small></div><span class="tag">'+(x.blocked?'قرنطینه':x.deleted?'حذف شده':x.hold?'حفظ اصل':'ثبت شده')+'</span></article>').join('')+(arr.length>limit?b('more','نمایش بیشتر'):'')||'موردی پیدا نشد.';
 if(scene===14)$('trail').innerHTML=!f||trash?'':'<ol id="path" aria-label="مسیر سند"><li>'+esc($('org').value)+'</li><li>'+esc(policy.folders[f.dir])+'</li><li aria-current="page">'+nameOf(f.name)+'</li></ol>';
 $('count').textContent=fa(arr.length)+' سند • '+fa(d.selected.size)+' انتخاب';
 $('detail').innerHTML=!f?'':box('<small>برگهٔ سند / '+esc(f.code)+'</small><div class="sheet">'+icon(f)+'<b>'+nameOf(f.name)+'</b>'+esc(policy.folders[f.dir])+' • '+(f.file?fa(f.file.size)+' بایت':'نمونهٔ نمایشی')+'</div>'+
 (trash?(manager()?b('restore','بازیابی'):''):f.blocked?'فایل در دسترس نیست':row(b('preview','مشاهده','primary'),go(16,'مجوز'))+
 (manager()?'<details><summary>ویرایش و جابه‌جایی</summary>'+field('rename','نام',f.name)+row(b('saveName','تغییر نام'),pick('destination','مقصد',policy.folders,f.dir),b('move','انتقال انتخاب‌ها'),b('delete','حذف سند'))+'</details>':'')+
 (scene===14?row(pick('type','نوع سند',types,f.type),field('key','ویژگی','شماره'),field('val','مقدار'),b('meta','ثبت ویژگی'))+Object.entries(f.meta).map(([k,v])=>'<p>'+esc(k)+' • '+esc(v)+'</p>').join(''):'')+
 row(field('note','یادداشت'),b('comment','افزودن'))+f.notes.map(t=>'<p>'+esc(t)+'</p>').join('')));
}
function explorer(){
 return (scene===14?'<details><summary>درخت بایگانی / '+esc($('org').value)+'</summary>'+row(...policy.folders.map((name,i)=>'<details><summary>'+name+'</summary>'+db().files.filter(f=>valid(f)&&f.dir===i).map(f=>act('tree',f.id,nameOf(f.name))).join('')+'</details>'))+'</details>':'')+row('<input id="search" aria-label="جست‌وجو" placeholder="نام، کد یا مشخصات سند" value="'+esc(q)+'">',pick('folder','پوشه',['همه',...policy.folders],folder),b('trash',trash?'بازگشت':'بازیافت'),go(3,'＋ بارگذاری'))+
 '<div id="trail"></div><small id="count"></small><div class="split"><div id="results" class="files"></div><aside id="detail"></aside></div>';
}
const safeName=n=>n.length<=180&&n.lastIndexOf('.')>0&&!/[\u0000-\u001f\u202a-\u202e\u2066-\u2069/\\]/.test(n)&&policy.allow.includes(ext(n));
function queue(files){
 if(!manager())return;
 const d=db();
 const used=new Set([...d.files,...d.jobs.filter(j=>!j.invalid&&!['لغو','قرنطینه'].includes(j.state))].map(x=>fold(x.name)));
 for(const file of files){
  if(d.jobs.length>=policy.count){note('سقف صف پر است');break}
  const reason=!file.size?'فایل خالی':file.size>policy.max?'بیش از حد مجاز':!safeName(file.name)?'نوع یا نام نامعتبر':'';
  const key=fold(file.name),dup=used.has(key);if(!reason)used.add(key);
  d.jobs.push({id:++d.seq,file,name:file.name,offset:0,state:reason|| (dup?'هم‌نام':'آماده'),parts:[],invalid:!!reason});
 }
 draw();
}
function tick(d){
 let slots=policy.parallel;
 if(!online||!manager())return;
 for(const j of d.jobs){
  if(!['صف','انتقال'].includes(j.state))continue;
  if(slots--<=0)break;
  j.state='انتقال';
  const chunk=j.file.slice(j.offset,j.offset+policy.chunk);
  j.parts.push(chunk);j.offset+=chunk.size;
  if(j.offset===j.file.size){j.state='بررسی';j.copy=new File(j.parts,j.name,{type:j.file.type})}
 }
}
function jobs(){
 const all=db().jobs,arr=all.slice(0,db().jobLimit||40);
 const bytes=all.reduce((n,j)=>n+(j.invalid||j.state==='لغو'?0:j.file.size),0);
 const done=all.reduce((n,j)=>n+(j.state==='لغو'?0:j.offset),0);
 if(!all.length)return 'صف خالی است';
 return '<small>'+fa(all.length)+' فایل • '+fa(done)+' از '+fa(bytes)+' بایت</small>'+ (all.length>arr.length?b('moreJobs','نمایش بیشتر'):'')+arr.map(j=>box('<div>'+nameOf(j.name)+' • '+fa(j.file.size)+' بایت • '+j.state+'</div><progress aria-label="انتقال" max="'+Math.max(1,j.file.size)+'" value="'+j.offset+'"></progress>'+
 (j.invalid?'':row(...(['صف','انتقال'].includes(j.state)?[['pause','مکث'],['fail','خطای نمونه']]:j.state==='هم‌نام'?[['unique','ذخیره با نام تازه']]:j.state==='بررسی'?[['approve','تأیید آزمایشی'],['reject','قرنطینه']]:['ثبت شد','لغو','قرنطینه'].includes(j.state)?[]:[['run','ادامه یا شروع']]).map(([a,t])=>act(a,j.id,t)),!['ثبت شد','لغو','قرنطینه'].includes(j.state)?act('cancel',j.id,'لغو'):'')))).join('')||'صف خالی است';
}
function transfer(){
 if(!manager())return 'مجوز بارگذاری ندارید.';
 return '<label class="drop" id="drop">فایل ساختگی را انتخاب یا اینجا رها کنید. انتقال در حافظهٔ همین برگه است.<input id="files" type="file" '+(scene===2?'':'multiple')+'></label>'+
 row(b('sample','نمونهٔ چندقطعه‌ای'),b('start','شروع صف','primary'),b('network',online?'قطع ارتباط':'اتصال مجدد'),go(4))+'<div id="jobs">'+jobs()+'</div>';
}
setInterval(()=>{
 if(!online||!manager()||!db().jobs.some(j=>['صف','انتقال'].includes(j.state)))return;
 tick(db());
 if($('jobs')){const a=document.activeElement;$('jobs').innerHTML=jobs();if(a.dataset.op)$('jobs').querySelector('[data-id="'+a.dataset.id+'"][data-op="'+a.dataset.op+'"]')?.focus()}
},450);
function closePreview(){if(url)URL.revokeObjectURL(url);url='';$('body').replaceChildren()}
$('modal').onclose=()=>{if(!$("modal").open)closePreview()};$('close').onclick=()=>$('modal').close();
async function preview(f){
 if(!valid(f))return;
 closePreview();
 const gen=++epoch,file=f.file,e=ext(f.name);
 $('heading').textContent=f.name;
 let html='این نمونه فقط مشخصات دارد. برای نمایش محتوا، فایل ساختگی را از مرکز انتقال اضافه کنید.';
 if(file){
  url=URL.createObjectURL(file);
  if(['png','jpg','jpeg','webp','gif'].includes(e)&&/^image\/(png|jpeg|webp|gif)$/.test(file.type))html='<img alt="پیش‌نمایش" src="'+url+'">';
  else if(e==='pdf'&&file.type==='application/pdf')html='<iframe title="نمایش PDF" src="'+url+'"></iframe>';
  else if(['txt','json','csv'].includes(e)){const t=await file.slice(0,32000).text();if(gen!==epoch||!valid(f))return;html='<p dir="auto">'+esc(t)+'</p>'}
  else html='پیش‌نمایش برای این قالب فراهم نیست.';
  if(manager())html+='<a download="'+esc(f.name)+'" href="'+url+'">دریافت فایل</a>';
 }
 $('body').innerHTML=html;$('modal').showModal();
}

const steps='ورود کارشناس خرید|انتخاب شرکت و شعبه|باز کردن فاکتور ۰۰۱۲۵|انتخاب تأمین‌کننده|تصویر ساختگی فاکتور|بررسی نوع و حجم|شروع انتقال|ثبت پیشرفت|قطع و ادامه|تأیید امنیتی نمایشی|خواندن نمونهٔ OCR|اصلاح مبلغ|اتصال پیوست|اعلان مدیر مالی|بازبینی سند|ثبت نسخهٔ اصلاحی|تأیید مقایسه|ساخت PDF و Excel|بایگانی خروجی‌ها|به‌روزرسانی داشبورد'.split('|');
function sheet(amount='۹۰۰٬۰۰۰'){
 return '<div class="sheet">آفتاب / خرید ۰۰۱۲۵<hr>شرکت نقش آبی<br>سفال لعاب‌دار • ۲ عدد<hr>مبلغ نهایی<b>'+esc(amount)+' تومان</b></div>';
}
function paint(){
 const c=$('scan'),ctx=c.getContext('2d');
 c.width=640;c.height=640;ctx.fillStyle='#fff';ctx.fillRect(0,0,640,640);ctx.translate(320,320);ctx.rotate(angle*Math.PI/2);
 if(scan){const scale=Math.min(620/scan.width,620/scan.height);ctx.scale(scale,scale);ctx.drawImage(scan,-scan.width/2,-scan.height/2)}
 else{ctx.fillStyle='#143737';ctx.textAlign='center';ctx.font='bold 34px Vazirmatn';ctx.fillText('فاکتور ۰۰۱۲۵',0,-110);ctx.fillText('شرکت نقش آبی',0,0);ctx.fillText('۹۰۰٬۰۰۰ تومان',0,110)}
}
function draw(){
 const d=db(),docs=d.files.filter(valid),v=d.versions;
 $('title').textContent=names[scene];
 $('nav').innerHTML=names.slice(0,18).map((t,i)=>([0,5,10,14].includes(i)?'<small>'+({0:'کتابخانه',5:'پرونده‌ها',10:'پردازش',14:'نگهداری'})[i]+'</small>':'')+'<button data-go="'+i+'" '+(scene===i?'aria-current="page"':'')+'>'+t+'</button>').join('');
 let h='';
 if(!manager()&&[7,10,11,12,13,15,18].includes(scene))h='برای این نما دسترسی ندارید.';
 else switch(scene){
 case 0:case 1:case 14:h=explorer();break;
 case 2:case 3:case 4:h=transfer();break;
 case 5:case 6:case 8:case 9:{
  const keys=scene===6?['ردیف سفال','ردیف گلدان']:[scene===8?'مشتری نقش آبی':'فاکتور ۰۰۱۲۵'];
  h=row(pick('linkFile','سند',docs.filter(linkable).map(f=>f.name)),b('show','مشاهده'),go(3))+(scene===9?'':keys.map((k,i)=>box('<h2>'+k+'</h2>'+ (d.bindings[k]||[]).map(id=>find(id)).filter(linkable).map(f=>nameOf(f.name)).join(' • ')+(manager()?row(act('bind',i,'اتصال سند'),act('unbind',i,'حذف ارتباط')):''))).join(''));
  break;
 }
 case 7:h='<section id="staffFiles"><h2>اسناد پرسنلی</h2>'+(docs.filter(personnel).map(f=>nameOf(f.name)).join(' • ')||'سندی ثبت نشده است')+'</section><h2>تکمیل پرونده • '+fa(d.docs.filter(x=>x==='تأیید شد').length)+' از '+fa(policy.required.length)+'</h2>'+policy.required.map((s,i)=>box(s+' • '+d.docs[i]+row(act('verify',i,'تأیید نمونه'),act('missing',i,'نیاز به اصلاح')))).join('')+'<button id="submit" '+(d.docs.every(x=>x==='تأیید شد')?'':'disabled')+'>ثبت نهایی</button>';break;
 case 10:h=row('<label>تصویر ساختگی <input id="camera" type="file" accept="image/png,image/jpeg" capture="environment"></label>',b('rotate','چرخش'),b('saveScan','افزودن به صف'))+'<canvas id="scan" aria-label="تصویر سند"></canvas>';break;
 case 11:h='<div class="split">'+sheet()+box('بازبینی دادهٔ ساختگی'+row(field('amount','مبلغ • اطمینان پایین',d.ocr||'90000'),b('correct','ثبت اصلاح'))+'مبلغ ثبت‌شده '+esc(d.ocr||'—'))+'</div>';break;
 case 12:h=box('قرارداد • '+(d.day>=10?'منقضی':'اعتبار باقی‌مانده '+fa(10-d.day)+' روز')+row(b('day','یک روز جلو'),b('lock',d.lock?'آزادسازی':'قفل'),go(13))+field('revision','متن نسخهٔ تازه')+b('revise','ثبت نسخه')+v.map((s,i)=>row('نسخهٔ '+fa(i+1)+' • '+esc(s),act('recover',i,'بازیابی به‌عنوان نسخهٔ جدید'))).join(''));break;
 case 13:h=row(pick('left','نسخهٔ قبلی',v.map((_,i)=>fa(i+1)),v.length-2),pick('right','نسخهٔ دوم',v.map((_,i)=>fa(i+1)),v.length-1))+'<div id="diff" class="grid"></div>';break;
 case 15:h=box(field('location','محل اصل قرارداد',d.location)+b('locate','ثبت محل')+row(field('borrower','تحویل‌گیرنده'),b('loan',d.loan?'بازگشت اصل':'امانت'))+esc(d.loan||'موجود در بایگانی'));break;
 case 16:h=box('مجوز نمونه • '+(manager()?'مشاهده، بارگذاری و دریافت':'فقط مشاهدهٔ عمومی')+row(b('revoke',revoked?'بازگردانی مجوز':'لغو مجوز مدیریت'),manager()?b('share','اشتراک نمونهٔ فاکتور')+b('stop','لغو اشتراک')+b('day','یک روز جلو'):'')+(manager()&&d.share>d.day?'اشتراک فعال':'بدون اشتراک فعال'))+(manager()?box('<h2>سابقهٔ محلی</h2>'+d.log.map(t=>'<p>'+esc(t)+'</p>').join('')):'');break;
 case 17:h='<div class="grid">'+[['سند فعال',docs.length],['حجم فایل‌های محلی به بایت',docs.reduce((n,f)=>n+(f.file?.size||0),0)],['بازیافت',d.files.filter(f=>visible(f)&&f.deleted).length],['قرنطینه',d.files.filter(f=>visible(f)&&f.blocked).length],...(manager()?[['مدارک ناقص',d.docs.filter(t=>t!=='تأیید شد').length],['انتقال ناموفق',d.jobs.filter(j=>j.state==='خطا').length],['اعلان‌ها',d.messages.length],['خرید ثبت شده',d.total||0]]:[])].map(([s,n])=>box(s+'<h2>'+fa(n)+'</h2>')).join('')+'</div>';break;
 case 18:h='<div class="split"><div><p>گردش نمایشی نقش‌ها • '+fa(d.steps.length)+' از ۲۰</p><progress aria-label="پیشرفت خرید" max="20" value="'+d.steps.length+'"></progress>'+row(d.steps.length<20?b('step',steps[d.steps.length],'primary'):go(17),go(14))+d.steps.map((s,i)=>'<div>'+fa(i+1)+' • '+esc(s)+'</div>').reverse().join('')+'</div><div>'+sheet()+d.messages.map(t=>box(t)).join('')+'</div></div>'+row(...['identity','navigation','forms','motion','responsive','communication','report','dashboard'].map((l,i)=>'<a target="_blank" rel="noopener" href="'+l+'-lab.html">'+['هویت','راهبر','کاربرگ','مدار','نقش','پیام','گزارشگر','دیدبان'][i]+'</a>'));break;
 }
 $('view').innerHTML=h;
 if($('results'))feed();
 if($('scan'))paint();
 if($('diff'))compare();
}
function compare(){
 const a=db().versions[$('left').selectedIndex],z=db().versions[$('right').selectedIndex];
 $('diff').innerHTML=box(esc(a))+box(a===z?'بدون تغییر':'متن جدید • '+esc(z));
}
function navigate(i){
 if(scene===9||scene===0||scene===14){epoch++;closePreview()}
 scene=i;trash=false;folder=i===1?4:0;q='';limit=40;db().selected.clear();$('status').textContent='';draw();$('title').focus();
}
function reset(){
 epoch++;$('modal').close();closePreview();scan?.close();scan=null;angle=0;current=1;navigate(0);
}
for(const id of ['org','branch','role'])$(id).onchange=reset;
$('skin').onchange=()=>document.body.className=['','gallery','library'][$('skin').selectedIndex];
$('view').oninput=e=>{if(e.target.id==='search'){q=e.target.value;limit=40;feed()}};
$('view').onchange=async({target:t})=>{
 if(t.id==='folder'){folder=t.selectedIndex;feed()}
 if(t.dataset.check){const id=+t.dataset.check;if(t.checked)db().selected.add(id);else db().selected.delete(id);feed();$('results').querySelector('[data-check="'+id+'"]')?.focus()}
 if(t.id==='files')queue(t.files);
 if(t.id==='left'||t.id==='right')compare();
 if(t.id==='camera'&&t.files.length){
  const guard=epoch;
  try{const img=await createImageBitmap(t.files[0]);if(guard!==epoch||!$('scan'))return img.close();scan?.close();scan=img;angle=0;paint()}catch{note('تصویر خوانده نشد')}
 }
};
document.ondragover=e=>e.preventDefault();
document.ondrop=e=>{e.preventDefault();if($('drop'))queue(e.dataTransfer.files)};
document.onpaste=e=>{if($('drop')&&e.clipboardData.files.length)queue(e.clipboardData.files)};
function save(file,blocked=false){
 const d=db(),id=++d.seq;
 d.files.unshift({id,file,name:file.name,blocked,dir:imageTypes.includes(ext(file.name))?3:0,type:0,code:'A'+id,notes:[],meta:{}});
 if(!blocked&&ext(file.name)==='txt'){
  const target=d.files[0];
  file.slice(0,32000).text().then(text=>{target.content=text;searchKeys.delete(target)});
 }
 if(!blocked&&imageTypes.includes(ext(file.name))){
  const target=d.files[0];
  createImageBitmap(file,{resizeWidth:128}).then(img=>{
   const c=document.createElement('canvas');c.width=128;c.height=128;c.getContext('2d').drawImage(img,0,0,128,128);img.close();target.thumb=c.toDataURL('image/jpeg');
   if(db()===d&&scene===1&&$('results'))feed();
  }).catch(()=>{});
 }
 return id;
}
function jobAction(j,op){
 if(j.invalid||['ثبت شد','لغو','قرنطینه'].includes(j.state))return;
 if(op==='unique'){j.name='نسخه-'+j.id+'-'+j.name.slice(-145);j.state='آماده'}
 if(op==='run')j.state='صف';
 if(op==='pause')j.state='مکث';
 if(op==='fail')j.state='خطا';
 if(op==='cancel'){j.state='لغو';j.parts=[];j.file={size:j.file.size};j.copy=null}
 if(j.state==='بررسی'&&['approve','reject'].includes(op)){
  save(j.copy,op==='reject');j.state=op==='approve'?'ثبت شد':'قرنطینه';note(j.state)
 }
}
document.onclick=({target})=>{
 const t=target.closest('button');if(!t||t.disabled||t.id==='close')return;
 if(t.id==='openTask')return navigate(choose($('task').value));
 if(t.dataset.go!=null)return navigate(+t.dataset.go);
 const {op}=t.dataset,id=+t.dataset.id,d=db(),f=find(current),j=d.jobs.find(x=>x.id===id);
 if(op==='tree'){folder=find(id).dir+1;current=id;q='';trash=false;draw();$('path').tabIndex=-1;$('path').focus();return}
 if(op==='select'){current=id;feed();$('results').querySelector('[data-op="select"][data-id="'+id+'"]').focus();return}
 if(t.id==='preview')return preview(f);
 if(t.id==='show')return preview(d.files.filter(linkable)[$('linkFile').selectedIndex]);
 if(t.id==='more'){limit+=40;feed();return}
 if(t.id==='trash'){trash=!trash;d.selected.clear();draw();return}
 if(t.id==='revoke'){revoked=!revoked;d.share=0;return reset()}
 if(!manager())return note('مجوز ویرایش ندارید.');
 if(j&&op)jobAction(j,op);
 if(['bind','unbind'].includes(op)){
  const key=scene===6?['ردیف سفال','ردیف گلدان'][id]:scene===8?'مشتری نقش آبی':'فاکتور ۰۰۱۲۵';
  const file=d.files.filter(linkable)[$('linkFile').selectedIndex];if(!file)return;
  const a=new Set(d.bindings[key]);if(op==='bind')a.add(file.id);else a.delete(file.id);d.bindings[key]=[...a];note('ارتباط سند تغییر کرد');
 }
 if(op==='verify'||op==='missing')d.docs[id]=op==='verify'?'تأیید شد':'ناقص';
 if(op==='recover'&&!d.lock)d.versions.push(d.versions[id]);
 switch(t.id){
 case 'moreJobs':d.jobLimit=(d.jobLimit||40)+40;break;
 case 'sample':return queue([new File([new Uint8Array(8*policy.chunk)],'نمونه.txt',{type:'text/plain'})]);
 case 'start':for(const x of d.jobs)if(x.state==='آماده')x.state='صف';break;
 case 'network':online=!online;note(online?'ارتباط برقرار شد':'انتقال متوقف شد');break;
 case 'saveName':{
  const n=$('rename').value.trim();if(!safeName(n)||ext(n)!==ext(f.name)||d.files.some(x=>x!==f&&fold(n)===fold(x.name)))return note('نام نامعتبر یا تکراری است.');
  f.name=n;searchKeys.delete(f);note('نام تغییر کرد');break}
 case 'move':for(const x of list())if(d.selected.has(x.id)&&valid(x))x.dir=$('destination').selectedIndex;d.selected.clear();note('انتقال انتخاب‌های قابل مشاهده انجام شد');break;
 case 'delete':if(f.hold)return note('حفظ اصل الزامی است');f.deleted=true;d.selected.delete(f.id);note('به بازیافت منتقل شد');break;
 case 'restore':f.deleted=false;note('سند بازیابی شد');break;
 case 'meta':if($('key').value.trim())f.meta={...f.meta,[$('key').value]:$('val').value};f.type=$('type').selectedIndex;searchKeys.delete(f);note('مشخصات ثبت شد');break;
 case 'comment':if($('note').value.trim())f.notes.push($('note').value);break;
 case 'submit':note('پرونده تکمیل شد');break;
 case 'rotate':angle=(angle+1)%4;return paint();
 case 'saveScan':{const guard=epoch;$('scan').toBlob(blob=>{if(blob&&guard===epoch){queue([new File([blob],'اسکن.png',{type:blob.type})]);navigate(4)}});return}
 case 'correct':{const a=fold($('amount').value);if(/[-−]/.test($('amount').value))return note('مبلغ منفی مجاز نیست');if(!/^\d+$/.test(a))return note('مبلغ را بررسی کنید');d.ocr=a;note('اصلاح ثبت شد');break}
 case 'revise':if(!d.lock&&$('revision').value.trim())d.versions.push($('revision').value);else return note('قفل یا متن نسخه را بررسی کنید');break;
 case 'lock':d.lock=!d.lock;break;
 case 'day':d.day++;break;
 case 'locate':d.location=$('location').value;break;
 case 'loan':d.loan=d.loan?'':$('borrower').value;note(d.loan?'امانت ثبت شد':'اصل در بایگانی');break;
 case 'share':d.share=d.day+policy.shareDays;note('اشتراک آزمایشی ثبت شد');break;
 case 'stop':d.share=0;note('اشتراک لغو شد');break;
 case 'step':return step();
 }
 draw();
};

// A single raster page, for the synthetic invoice only.
function invoice(){
 const c=document.createElement('canvas');c.width=640;c.height=850;
 const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,640,850);x.fillStyle='#153940';x.font='bold 27px Vazirmatn';x.direction='rtl';
 ['فاکتور خرید ۰۰۱۲۵','شرکت نقش آبی','۲ عدد سفال لعاب‌دار','جمع نهایی ۹۰۰٬۰۰۰ تومان'].forEach((t,i)=>x.fillText(t,560,120+i*90));
 return Uint8Array.from(atob(c.toDataURL('image/jpeg').split(',')[1]),t=>t.charCodeAt(0));
}
function pdf(bytes){
 const parts=[],offsets=[];let n=0;
 function add(t){parts.push(t);n+=t.length}
 function obj(t){offsets.push(n);add(offsets.length+' 0 obj\n'+t+'\nendobj\n')}
 add('%PDF-1.4\n');obj('<< /Type /Catalog /Pages 2 0 R >>');obj('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 640 850] /Resources << /XObject << /I 5 0 R >> >> /Contents 4 0 R >>');
 const op='q 640 0 0 850 0 0 cm /I Do Q';obj('<< /Length '+op.length+' >>\nstream\n'+op+'\nendstream');
 offsets.push(n);add('5 0 obj\n<< /Type /XObject /Subtype /Image /Width 640 /Height 850 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');add(bytes);add('\nendstream\nendobj\n');
 add('xref\n0 6\n0000000000 65535 f \n'+offsets.map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+n+'\n%%EOF');
 return new File(parts,'خرید-۰۰۱۲۵.pdf',{type:'application/pdf'});
}
async function step(){
 const d=db(),i=d.steps.length+1,guard=epoch;
 if(!manager()||!online||i>20)return note('اتصال یا مجوز را بررسی کنید');
 if(i===2)d.scope=scope();
 if(i===3)d.record='۰۰۱۲۵';
 if(i===4)d.supplier='شرکت نقش آبی';
 if(i===5)d.image=invoice();
 if(i===6&&(!d.image.length||d.image.length>policy.max))return note('حجم نامعتبر');
 if(i===7)d.offset=0;
 if(i===8)d.offset=Math.floor(d.image.length/2);
 if(i===9){
  d.upload=new File([d.image.slice(0,d.offset),d.image.slice(d.offset)],'اصل-۰۰۱۲۵.jpg',{type:'image/jpeg'});
  d.offset=d.upload.size;
 }
 if(i===10)d.checked=true;
 if(i===11)d.ocr='90000';
 if(i===12)d.ocr=d.amount;
 if(i===13&&d.checked)d.bindings['فاکتور ۰۰۱۲۵']=[...new Set([...(d.bindings['فاکتور ۰۰۱۲۵']||[]),save(d.upload)])];
 if(i===14)d.messages.push('مدیر مالی • بررسی '+d.record);
 if(i===15)d.reviewed=true;
 if(i===16)d.revisions=['90000',d.ocr];
 if(i===17)d.approved=d.reviewed&&d.revisions[1]===d.amount;
 if(i===18){
  if(!d.approved)return note('مبلغ نیاز به بررسی دارد');
  $('step').disabled=true;
  const blob=await workbook({title:'خرید',columns:['شرح','مبلغ'],rows:[['سفال لعاب‌دار',Number(d.amount)]],sums:[1]});
  if(epoch!==guard||!manager()||d.steps.length!==17)return;
  d.out=[pdf(d.image),new File([blob],'خرید-۰۰۱۲۵.xlsx',{type:blob.type})];
 }
 if(i===19)for(const file of d.out)d.bindings['فاکتور ۰۰۱۲۵'].push(save(file));
 if(i===20){d.total=Number(d.amount);d.messages.push('بایگانی خرید کامل شد')}
 d.steps.push(steps[i-1]);draw();$('step')?.focus();note(steps[i-1]);
}
draw();
