'use strict';
// Local fixtures only. No transport, private data or real recipients.
const $=id=>document.getElementById(id),fa=x=>x.toLocaleString('fa-IR');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fold=x=>x.replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)%16).replaceAll('ي','ی').replaceAll('ك','ک').replace(/[\s‌]/g,'');
const names=['گالری پیام','تأیید و هشدار','زنگ اعلان','مرکز اعلان‌ها','نیازمند اقدام','تنظیمات','گفتگوی مستقیم','گروه فروش','گفتگوی سند','بخشنامه‌ها','قالب پیام','پیش‌نمایش کانال‌ها','عملیات پس‌زمینه','وضعیت ارتباط','تحلیل ارتباطات'];
const navOrder=[3,4,2,6,7,8,9,10,11,5,0,1,12,13,14];
const pages=['مدیریت پیام','گفتگوها','انتشار','ابزارها'];
const channels=['داخل برنامه','ایمیل','پیامک','Push وب','Push موبایل','گفتگو','کانال سازمان','Webhook','Teams','خلاصهٔ روزانه'];
const labels=['اضطراری','بسیار مهم','مهم','عادی','کم‌اهمیت','اطلاعاتی'];
const policy={wait:30,days:2,life:5000,stack:3,priority:1,canApprove:[0],canExport:[0],burst:5};
const icon=['✓','◈','↗','✦','!','○'];
const button=(id,title,cls='')=>'<button id="'+id+'" class="'+cls+'">'+title+'</button>';
const action=(a,k,title)=>'<button data-act="'+a+'" data-key="'+k+'">'+title+'</button>';
const go=(i,t)=>action('go',i,t||names[i]);
const pick=(id,label,arr,i=0)=>'<label>'+label+' <select id="'+id+'">'+arr.map((t,j)=>'<option '+(i===j?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
const checks=(id,title,v)=>'<label><input id="'+id+'" type="checkbox" '+(v?'checked':'')+'>'+title+'</label>';
const role=()=>$('role').selectedIndex,scope=()=>[$('org').selectedIndex,$('branch').selectedIndex].join('-');
let now=0,scene=3,live=true,online=true,revoked=false,query='',filter=0,priority=0,reply=0,edit=0,task=null,token=0;
const stores=new Map(),templates='{نام} گرامی، فاکتور {سند} به مبلغ {مبلغ} تومان در {شرکت} آمادهٔ بررسی است.';
function create(){
 const entries=[
 ['درخواست تأیید فاکتور ۰۰۱۲۵','شرکت نقش آبی، ۹۰۰٬۰۰۰ تومان',1,8],
 ['گزارش فروش آماده است','خلاصهٔ فروش شعبه در گزارشگر',2,12],
 ['کاهش موجودی کالا','موجودی سفال به حد سفارش رسید.',2,4],
 ['سارا در گفتگو به شما اشاره کرد','پیشنهاد زمان جلسهٔ گروه فروش',3,7],
 ['تغییر ساعت کاری','بخشنامهٔ منابع انسانی',3,9],
 ['پایان به‌روزرسانی','سامانه در دسترس است.',5,13]];
 return {started:now,items:entries.map(([title,desc,p,to],i)=>({id:i+1,title,desc,p,to,admin:i===0,at:-i*75})),
 chats:[['پیش‌فاکتور را بررسی می‌کنید؟'],['@علی جلسه را ساعت ۱۰ برگزار کنیم؟'],['تخفیف سند ۰۰۱۲۵ بر چه اساسی است؟']].map(a=>a.map((text,i)=>({text,id:i+1,state:'خوانده شد',author:'سارا'}))),
 personal:[0,1].map(()=>({read:new Set([5,6]),star:new Set(),archive:new Set(),later:new Map(),picked:new Set(),channels:new Set([0,1]),quiet:false,start:22,end:7,hour:23})),
 tasks:[],approved:false,done:new Set(),seen:new Set(),events:[],notice:null,queued:[],seq:10,dupes:0,log:[],tpl:templates,job:'آماده',step:0};
}
function store(){if(!stores.has(scope()))stores.set(scope(),create());return stores.get(scope())}
const pref=()=>store().personal[role()];
const can=()=>live&&!revoked&&policy.canApprove.includes(role());
const download=()=>live&&!revoked&&policy.canExport.includes(role());
const visible=r=>live&&(!r.admin||can())&&(r.to!==12||download())&&(!r.until||r.until>now);
const active=r=>visible(r)&&!pref().archive.has(r.id)&&!(pref().later.get(r.id)>now);
const unread=()=>{const p=pref();return store().items.reduce((n,r)=>n+Number(visible(r)&&!p.read.has(r.id)&&!p.archive.has(r.id)&&!(p.later.get(r.id)>now)),0)};
const quiet=(p=pref())=>p.quiet&&(p.start>p.end?p.hour>=p.start||p.hour<p.end:p.hour>=p.start&&p.hour<p.end);
function choose({p=3,blocking=false,field=false,undo=false,needs=false}){
 return field?'inline':blocking?'dialog':p===0?'banner':needs||p<=policy.priority?'action':undo?'snackbar':p>=4?'digest':'toast';
}
function route(item,p=pref()){
 if(!visible(item))return [];
 if(item.p>policy.priority&&(quiet(p)||item.p>=4))return [9];
 return [...p.channels];
}
function accept(db,event){
 if(db.seen.has(event.key)){db.dupes++;return false}
 db.seen.add(event.key);db.events.push(event);return true;
}
function receive(batch){
 const db=store();if(!live)return;
 if(!online){db.queued.push(...batch);return}
 for(const e of batch){
  if(e.scope!==scope()||!accept(db,e))continue;
  const item=db.items.find(r=>e.group&&r.group===e.group&&r.to===e.to&&r.until===e.until&&r.p===e.p&&r.admin===e.admin&&e.p>policy.priority);
  if(item){
   item.count=(item.count||1)+1;item.at=Math.max(item.at,e.at);
   for(const p of db.personal){p.read.delete(item.id);p.archive.delete(item.id)}
  }else db.items.push({...e,id:++db.seq});
 }
 db.items.sort((a,b)=>b.at-a.at||b.id-a.id);badge();
}
function event(key,title,p=3,to=3,extra={}){
 return {key,title,p,to,scope:scope(),desc:'رویداد آزمایشی '+$('branch').value,at:now,...extra};
}
function badge(){const count=fa(unread());$('badge').textContent=count;$('badge').setAttribute('aria-label',count+' خوانده‌نشده')}
function say(msg){$('status').textContent=msg}
function toast(text,undo=false){
 const stack=$('stack');
 if(stack.children.length>=policy.stack){
  const old=[...stack.children].find(x=>!x.matches(':focus-within,:hover')&&!x.querySelector('#restore'));
  if(!old){say(text);return}old.remove();
 }
 const el=document.createElement('div');el.className='toast';
 el.innerHTML='<span>'+esc(text)+'</span>'+(undo?button('restore','بازگردانی'):'')+'<button aria-label="بستن پیام">×</button>';
 stack.append(el);say(text);
 let timer;
 const pause=()=>clearTimeout(timer),resume=()=>{pause();if(!undo&&!el.matches(':hover,:focus-within'))timer=setTimeout(()=>el.remove(),policy.life)};
 el.onmouseenter=el.onfocusin=pause;el.onmouseleave=resume;el.onfocusout=()=>setTimeout(resume,0);
 el.onclick=e=>{if(e.target.tagName==='BUTTON'){pause();el.remove();if(e.target.id==='restore'){store().removed=false;draw();say('پیش‌نویس بازگشت')}}};
 resume();
}
let opener;
function modal(title,html){
 opener=document.activeElement;$('heading').textContent=title;$('body').innerHTML=html;$('pop').showModal();
}
function dismiss(){if($('pop').open){$('pop').close();if(opener?.isConnected)opener.focus()}}
$('close').onclick=dismiss;
const badgeText=r=>r.count?' ('+fa(r.count)+' رویداد)':'';
function card(r,compact=false){
 const p=pref(),id=r.id,read=p.read.has(id),done=store().done.has(id);
 return '<article class="card '+(read?'read':'')+'"><div class="symbol p'+r.p+'">'+icon[r.p]+'</div><div class="content">'+
 '<div class="line"><strong>'+esc(r.title)+badgeText(r)+'</strong><small>'+(!read?'تازه • ':'')+labels[r.p]+'</small></div><p>'+esc(r.desc)+'</p>'+
 '<div class="tools">'+action('open',id,'مشاهده')+(compact?'':action('read',id,read?'خوانده‌نشده':'خواندم')+action('star',id,p.star.has(id)?'حذف نشان':'نشان')+
 action('later',id,p.later.get(id)>now?'بیدار کردن':'۳۰ دقیقه بعد')+action('archive',id,p.archive.has(id)?'بازیابی':'بایگانی')+
 (id===1&&!done?button('approve','بررسی تأیید','accent'):id===3&&!done?button('resolve','رسیدگی شد'):done?'رسیدگی شد':''))+'</div></div></article>';
}
const index=new WeakMap();let limit=50,needle="",raw="";
function matches(r){
 if(!visible(r)||priority&&r.p!==priority-1)return false;
 if(query){
  if(query!==raw){raw=query;needle=fold(query)}
  if(!index.has(r))index.set(r,fold(r.title+r.desc));
  if(!index.get(r).includes(needle))return false;
 }
 if(!filter)return active(r);
 const p=pref();
 if(filter===4)return p.archive.has(r.id);
 if(filter===5)return p.later.get(r.id)>now;
 return active(r)&&[true,!p.read.has(r.id),[1,3].includes(r.id)&&!store().done.has(r.id),p.star.has(r.id),false,false,r.to===7,r.to===8,r.to===13][filter];
}
function feed(more=false){
 if(!more)limit=50;
 const list=store().items.filter(matches);
 $('list').innerHTML=list.slice(0,limit).map(r=>card(r)).join('')+(list.length>limit?button('more','نمایش بیشتر'):'')||'<p class="empty">پیامی با این شرایط وجود ندارد.</p>';
 $('mark').disabled=!list.some(r=>!pref().read.has(r.id));
 badge();
}
let channel;
try{
 channel=new BroadcastChannel('rtl-vibe-payam-demo-v1');
 channel.onmessage=({data:x})=>{
  if(!live||x?.scope!==scope()||x?.role!==role()||!Number.isInteger(x.id)||x.id<1||x.id>6||!store().items.some(r=>r.id===x.id&&visible(r)))return;
  if(x.read)pref().read.add(x.id);else pref().read.delete(x.id);
  badge();if($('list'))feed();
 };
}catch{}
function read(id,value){
 if(value)pref().read.add(id);else pref().read.delete(id);
 if(id<=6)channel?.postMessage({id,read:value,role:role(),scope:scope()});
 badge();
}
function inbox(){
 return '<div class="row"><label>جست‌وجو<input id="search" value="'+esc(query)+'" placeholder="شماره سند، موضوع یا فرستنده"></label>'+
 pick('filter','نمایش',['همه','خوانده‌نشده','نیازمند اقدام','نشان‌شده','بایگانی','یادآوری‌ها','اشاره‌ها','تأییدها','سیستمی'],filter)+pick('priority','اهمیت',['هر سطح',...labels],priority)+'</div><div class="row">'+button('mark','خواندم • همهٔ نتایج')+button('advance','۳۰ دقیقه جلو')+button('burst','۸۰ رویداد نمونه')+'</div><div id="list"></div>';
}
function compose(tpl){
 const dict={'نام':role()?'علی':'سارا','سند':'۰۰۱۲۵','مبلغ':'۹۰۰٬۰۰۰','شرکت':$('org').value};
 if(!tpl.trim()||/[{}]/.test(tpl.replace(/\{(نام|سند|مبلغ|شرکت)\}/g,'')))return null;
 return tpl.replace(/\{([^{}]+)\}/g,(_,k)=>dict[k]);
}
function preview(){
 const s=compose(store().tpl);
 $('preview').innerHTML=s===null?'<p role="alert">قالب خالی است یا متغیر ناشناخته دارد.</p>':'<div class="grid">'+channels.map((c,i)=>'<article><small>'+c+'</small><p dir="auto">'+(i===2||i===3||i===4?'یک پیام جدید دارید. برای بررسی وارد سامانه شوید.':i===7?'event = review.requested':esc(s))+'</p></article>').join('')+'</div>';
}
const attachmentName='invoice-00125.pdf';
const attachmentLabel='<bdi dir="ltr">'+esc(attachmentName)+'</bdi>';
function chat(){
 const list=store().chats[scene-6];
 return '<div class="row">'+[6,7,8].map(i=>go(i)).join('')+'</div>'+
 (scene===8?'<div class="paper">فاکتور ۰۰۱۲۵ • شرکت نقش آبی • ۹۰۰٬۰۰۰ تومان / '+(store().approved?'تأیید شد':'در انتظار بررسی')+'</div>':'')+
 '<div class="thread"><small>سارا • '+(online?'آنلاین':'آفلاین')+'</small>'+list.map(m=>'<article class="bubble '+(m.mine?'mine':'')+'"><strong>'+m.author+'</strong>'+(m.reply?'<small>پاسخ به پیام '+fa(m.reply)+'</small>':'')+'<p dir="auto">'+esc(m.text)+'</p><small>'+m.state+'</small><div class="tools">'+(m.deleted?'':action('reply',m.id,'پاسخ')+action('react',m.id,m.like?'پسندیدید':'پسند')+action('task',m.id,'وظیفه')+(m.mine?action('edit',m.id,'ویرایش')+action('delete',m.id,'حذف'):'')+(m.state==='ناموفق'?action('retry',m.id,'تلاش مجدد'):''))+'</div></article>').join('')+'</div>'+
 '<label id="writing">پیام آزمایشی<textarea id="message" maxlength="400" placeholder="پیام خود را بنویسید"></textarea></label><small id="typing"></small><div class="row">'+button('send','ارسال محلی','accent')+button('mention','@علی')+button('attach','پیوست نمونه '+attachmentLabel)+button('network',online?'قطع ارتباط':'اتصال مجدد')+button('failed','نمونهٔ ارسال ناموفق')+'</div><p id="tasks">وظیفه‌ها '+fa(store().tasks.length)+'</p>';
}
function advance(minutes){
 now+=minutes;
 const db=store(),n=db.notice;
 if(n&&now>=n.at&&now<n.until&&!n.sent){
  n.sent=true;receive([event('notice'+n.key,'بخشنامهٔ ساعت کاری',2,9,{admin:n.admin,until:n.until})]);
 }
 if(db.started!=null&&!db.approved&&now-db.started>=policy.wait&&!db.escalated){
  db.escalated=true;receive([event('reminder'+(db.flow||''),'پیگیری فاکتور ارجاع‌شده به مدیر',1,8,{admin:true})]);
 }
 draw();
}
function navigate(i){
 dismiss();edit=reply=0;query='';filter=i===4?2:0;priority=0;
 scene=i;draw();$('title').focus();
}
function draw(){
 const db=store(),p=pref(),n=db.notice;
 $('title').textContent=names[scene]||'فروش • سند ۰۰۱۲۵';
 $('nav').innerHTML=navOrder.map((i,j)=>([0,3,6,9].includes(j)?'<small>'+pages[j/3]+'</small>':'')+'<button data-page="'+i+'" '+(scene===i?'aria-current="page"':'')+'>'+names[i]+'</button>').join('');
 $('bell').disabled=!live;badge();
 let h='';
 $('journey').disabled=!live;
 if(!live)h='<h2>نشست پایان یافت</h2>'+button('resume','بازگشت به محیط نمایشی');
 else switch(scene){
 case 0:h='<p>با انتخاب یک رویداد، روش نمایش آن را امتحان کنید.</p>'+['ثبت موفق','حذف قابل بازگشت','پیام اضطراری','خطای فیلد','عملیات مهم','پیام طولانی'].map((x,i)=>action('demo',i,x)).join('')+'<label>شمارهٔ سند <input id="doc" aria-describedby="inline"></label><p id="inline"></p><p>'+(db.removed?'پیش‌نویس حذف شده':'پیش‌نویس موجود است')+'</p>';break;
 case 1:h=button('confirm','حذف پیش‌نویس')+button('urgent','هشدار نگهداری')+button('clear','رفع هشدار')+'<p>'+(db.removed?'حذف شد':'پیش‌نویس موجود است')+'</p>';break;
 case 2:h=button('quick','نمایش پیام‌های تازه')+go(3);break;
 case 3:case 4:h=inbox();break;
 case 5:h='<h2>کانال‌های دلخواه</h2><div class="grid">'+channels.slice(0,9).map((c,i)=>checks('channel'+i,c,p.channels.has(i))).join('')+'</div><div class="row">'+checks('quiet','ساعات سکوت',p.quiet)+['start','end','hour'].map((id,i)=>pick(id,['شروع','پایان','ساعت نمونه'][i],Array.from({length:24},(_,j)=>fa(j)),p[id])).join('')+'</div><p>مسیر پیام عادی '+route({p:3}).map(i=>channels[i]).join('، ')+'</p>'+button('digest','خلاصهٔ امروز');break;
 case 6:case 7:case 8:h=chat();break;
 case 9:h=(can()?pick('audience','مخاطب',['کل شعبه','فقط مدیر'])+button('schedule','انتشار در ۳۰ دقیقهٔ بعد'):'')+button('advance','۳۰ دقیقه جلو')+button('day','یک روز جلو')+
 (n&&(!n.admin||can())?now<n.at?'<p>زمان‌بندی شد</p>':now>=n.until?'<p>بخشنامه منقضی شد</p>':'<article><h2>ساعت کاری شعبه</h2><p>شروع کار فردا ساعت ۹ است.</p>'+button('seen','مشاهده')+(n.seen.has(role())?n.ack.has(role())?' اعلام وصول شد':button('ack','اعلام وصول'):'' )+'<p>مشاهده '+fa(n.seen.size)+' / وصول '+fa(n.ack.size)+'</p></article>':'<p>بخشنامه‌ای در این شعبه ندارید.</p>');break;
 case 10:case 11:h=(scene===10?'<div class="row">'+pick('category','دسته',messages.map(x=>x[0]))+pick('sample','الگو',messages[0].slice(1))+'</div><label>متن قالب<textarea id="tpl" maxlength="400">'+esc(db.tpl)+'</textarea></label><small>متغیرهای مجاز {نام}، {سند}، {مبلغ}، {شرکت}</small>':'')+'<div id="preview"></div>'+go(scene===10?11:10);break;
 case 12:h='<p>تهیهٔ گزارش آزمایشی</p><p>'+db.job+'</p>'+(download()?button('start','شروع یا تلاش مجدد')+button('cancel','لغو')+button('stop','شبیه‌سازی خطا')+(db.job==='آمادهٔ دریافت'?'<a href="report-lab.html#sample-invoice">باز کردن گزارشگر</a>':''):'مجوز دریافت گزارش ندارید.');break;
 case 13:h='<p>اتصال '+(online?'برقرار':'قطع')+' / صف '+fa(db.queued.length)+'</p>'+button('network',online?'قطع ارتباط':'اتصال مجدد')+button('packets','دریافت نامرتب و تکراری')+button('timeout','پایان نشست')+button('revoke',revoked?'بازگردانی مجوز':'لغو مجوز')+button('urgent','نگهداری')+button('clear','رفع اختلال');break;
 case 14:h='<div class="grid">'+[['خوانده‌نشده',unread()],['نیازمند اقدام',db.items.filter(x=>visible(x)&&[1,3].includes(x.id)&&!db.done.has(x.id)).length],['تکرار دفع‌شده',db.dupes],['وظیفه',db.tasks.length]].map(([k,v])=>'<article>'+k+'<h2>'+fa(v)+'</h2></article>').join('')+'</div><p>'+(db.items.some(r=>visible(r)&&r.count>=policy.burst)?'حجم زیاد، رویدادهای مشابه تجمیع شدند.':'حجم عادی')+'</p>'+button('burst','۸۰ رویداد نمونه')+go(3);break;
 case 15:h=journey(db);break;
 }
 $('view').innerHTML=h;
 if($('list'))feed();if($('preview'))preview();
}
function clearContext(){
 token++;dismiss();$('body').replaceChildren();$('stack').replaceChildren();$('banner').textContent='';say('');
 if(store().job==='در حال پردازش')store().job='لغو شد';
 navigate(3);
}
for(const k of ['org','branch','role'])$(k).onchange=()=>{clearContext()};
$('style').onchange=()=>document.body.className=['','night','desk'][$('style').selectedIndex];
$('view').oninput=e=>{
 const t=e.target;
 if(t.id==='search'){query=t.value;feed()}
 if(t.id==='tpl'){store().tpl=t.value;preview()}
 if(t.id==='doc'&&t.value.trim()){$('inline').textContent='';t.removeAttribute('aria-invalid')}
 if(t.id==='message')$('typing').textContent=t.value?'در حال نوشتن…':'';
};
$('view').onchange=({target:t})=>{
 if(t.id==='filter'||t.id==='priority'){filter=$('filter').selectedIndex;priority=$('priority').selectedIndex;feed()}
 if(t.id==='category'){$('sample').innerHTML=messages[t.selectedIndex].slice(1).map(s=>'<option>'+esc(s)+'</option>').join('')}
 if(['category','sample'].includes(t.id)){$('tpl').value=store().tpl=$('sample').value;preview()}
 if(scene===5){
  const p=pref();
  if(t.id.startsWith('channel')){const i=+t.id.slice(7);if(t.checked)p.channels.add(i);else p.channels.delete(i)}
  else p[t.id]=t.id==='quiet'?t.checked:t.selectedIndex;
  draw();$(t.id).focus();
 }
};
function send(failed){
 const text=$('message').value.trim(),list=store().chats[scene-6];
 if(!text)return say('پیام را وارد کنید.');
 if(edit){
  const m=list.find(x=>x.id===edit);if(m.mine&&!m.deleted){m.text=text;m.state='ویرایش شد'}
 }else list.push({text,id:list.length+1,author:'شما',mine:true,reply,state:failed?'ناموفق':online?'ارسال شد':'در صف'});
 if(!edit&&!failed&&online&&text.includes('@علی'))receive([event('mention'+(++store().seq),'اشاره به علی در '+names[scene],3,scene,{group:'mention'+scene})]);
 edit=reply=0;draw();$('message').focus();say(online&&!failed?'پیام محلی ثبت شد':'ارسال نشده است');
}
function switchNetwork(){
 online=!online;
 if(online){
  const db=store();receive(db.queued.splice(0));
  for(const list of db.chats)for(const m of list)if(m.state==='در صف')m.state='ارسال شد';
 }
 $('banner').textContent=online?'':'اتصال قطع است. پیام‌ها در صف می‌مانند.';
}
function dispatch(k){
 const mode=choose([{},{undo:true},{p:0},{field:true},{blocking:true},{}][k]);
 if(mode==='inline'){$('inline').textContent='شمارهٔ سند را وارد کنید.';$('doc').setAttribute('aria-invalid','true');$('doc').focus()}
 if(mode==='toast')toast(k===5?'فاکتور AB-00125 برای بررسی دوباره به کارشناس فروش شعبهٔ تهران ارجاع شد. وضعیت را در گفتگوی همین سند پیگیری کنید.':'مشتری ثبت شد.');
 if(mode==='snackbar'&&!store().removed){store().removed=true;draw();toast('پیش‌نویس حذف شد.',true)}
 if(mode==='banner')$('banner').innerHTML='به‌روزرسانی سامانه در جریان است. '+button('clear','بستن');
 if(mode==='dialog')modal('پیش‌نویس حذف شود؟',button('remove','حذف'));
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t||t.disabled)return;
 const a=t.dataset.act,k=+t.dataset.key,p=pref(),db=store();
 if(!live&&t.id!=='resume')return;
 if(t.dataset.page!=null)return navigate(+t.dataset.page);
 if(a==='go')return navigate(k);
 if(a==='demo')return dispatch(k);
 if(a&&['archive','read','open','star','later'].includes(a)){
  const r=db.items.find(x=>x.id===k);if(!r||!visible(r))return;
  if(a==='read')read(k,!p.read.has(k));
  if(a==='open'){read(k,true);return navigate(r.to)}
  if(a==='later'){if(p.later.get(k)>now)p.later.delete(k);else p.later.set(k,now+30)}
  if(a==='archive'||a==='star'){if(p[a].has(k))p[a].delete(k);else p[a].add(k)}
  feed(true);(document.querySelector('[data-act="'+a+'"][data-key="'+k+'"]')||$('search')).focus();say('وضعیت پیام تغییر کرد');return;
 }
 if(a){
  const m=db.chats[scene-6]?.find(x=>x.id===k);if(!m||m.deleted)return;
  if(a==='reply'||a==='edit'&&m.mine){
   edit=a==='edit'?k:0;reply=a==='reply'?k:0;$('message').value=edit?m.text:'';$('message').focus();return say(edit?'ویرایش پیام':'پاسخ به پیام '+fa(k));
  }
  if(a==='react')m.like=!m.like;
  if(a==='task'&&!db.tasks.includes(m)){db.tasks.push(m);say('وظیفه ثبت شد')}
  if(a==='delete'&&m.mine){m.text='پیام حذف شد';m.deleted=true;m.state='حذف شد';edit=reply=0}
  if(a==='retry')m.state=online?'ارسال شد':'در صف';
  draw();return;
 }
 switch(t.id){
 case 'bell':case 'quick':return modal('پیام‌های تازه',db.items.filter(x=>active(x)&&!p.read.has(x.id)).slice(0,3).map(x=>card(x,true)).join('')+go(3));
 case 'confirm':return dispatch(4);
 case 'remove':dismiss();return dispatch(1);
 case 'urgent':return dispatch(2);
 case 'clear':$('banner').textContent='';return;
 case 'approve':if(can())modal('فاکتور ۰۰۱۲۵ تأیید شود؟',button('accept','تأیید نهایی'));return;
 case 'accept':if(can()&&!db.approved){db.approved=true;db.done.add(1);read(1,true);toast('فاکتور تأیید شد.')}dismiss();break;
 case 'resolve':db.done.add(3);read(3,true);break;
 case 'more':limit+=50;feed(true);return;
 case 'mark':for(const r of db.items.filter(matches)){if(r.id<=6)read(r.id,true);else p.read.add(r.id)}break;
 case 'burst':receive(Array.from({length:80},(_,i)=>event('bulk'+i,'ثبت فاکتورهای فروش',3,8,{group:'sales'})));break;
 case 'advance':return advance(30);
 case 'day':return advance(1440);
 case 'schedule':if(can())db.notice={key:++db.seq,admin:$('audience').selectedIndex===1,seen:new Set(),ack:new Set(),at:now+30,until:now+30+1440*policy.days};break;
 case 'seen':db.notice.seen.add(role());break;
 case 'ack':if(db.notice.seen.has(role()))db.notice.ack.add(role());break;
 case 'digest':return modal('خلاصهٔ امروز',db.items.filter(x=>active(x)&&x.at>=now-1440).map(x=>'<p>'+esc(x.title)+badgeText(x)+'</p>').join('')||'موردی نیست');
 case 'mention':$('message').value+='@علی ';$('message').focus();return;
 case 'send':case 'failed':return send(t.id==='failed');
 case 'attach':return modal('پیش‌نمایش پیوست ساختگی','<p>نام فایل '+attachmentLabel+'</p>سند ۰۰۱۲۵ / شرکت نقش آبی / ۹۰۰٬۰۰۰ تومان');
 case 'network':{
  const draft=$('message')?.value;
  switchNetwork();draw();if(draft)$('message').value=draft;return
 }
 case 'packets':receive([2,1,2].map(i=>event('wire'+i,'پیام '+fa(i),3,3,{at:now+i})));break;
 case 'timeout':live=false;return clearContext();
 case 'resume':live=true;return clearContext();
 case 'revoke':revoked=!revoked;return clearContext();
 case 'start':{
  if(!download())return;
  const job=++token;db.job='در حال پردازش';
  setTimeout(()=>{if(job!==token||!download()||db!==store())return;db.job='آمادهٔ دریافت';receive([event('file'+job,'گزارش آمادهٔ دریافت است',2,12,{admin:true})]);if(scene===12)draw();toast(db.job)},1300);break;
 }
 case 'cancel':case 'stop':token++;db.job=t.id==='cancel'?'لغو شد':'تولید گزارش ناموفق بود';break;
 case 'journey':return navigate(15);
 case 'step':return step();
 case 'begin':return restart();
 default:return;
 }
 draw();
});

const stages=['هویت • ورود نمایشی مدیر','راهبر • باز کردن فروش','کاربرگ • ثبت فاکتور','مدار • بازخورد ثبت','پیام • اعلان مدیر','نقش • مشاهدهٔ اعلان','گفتگوی سند • پرسش مدیر','فروش • پاسخ کارشناس','تأیید مبلغ','بستن درخواست','دیدبان • به‌روزرسانی فروش','گزارشگر • ساخت فایل','اطلاع آماده شدن فایل','کنترل مجوز و دریافت','ثبت پایان گردش'];
const labs=[['هویت','identity'],['راهبر','navigation','?demoSales=11111'],['کاربرگ','forms','?demoSales=11111'],['مدار','motion'],['نقش','responsive'],['دیدبان','dashboard','#sample-invoice'],['گزارشگر','report','?demoAccess=11#sample-invoice']];
function journey(db){
 if(!can()||!download())return 'برای این گردش نمایشی، نقش مدیر و مجوز دریافت لازم است.';
 return '<div class="paper">شرکت نقش آبی • دو سفال لعاب‌دار • پس از ۱۰٪ تخفیف، ۹۰۰٬۰۰۰ تومان</div><p>شبیه‌سازی نقش‌ها در همین صفحه • '+fa(db.step)+' از ۱۵</p><progress aria-label="پیشرفت" max="15" value="'+db.step+'"></progress><div class="row">'+
 (db.step<15?button('step',stages[db.step],'accent'):button('begin','تکرار گردش'))+button('advance','۳۰ دقیقه جلو')+go(8)+'</div><ol>'+db.log.map(t=>'<li>'+t+'</li>').join('')+'</ol><p>نمونه‌های مستقل مرتبط</p>'+labs.map(([label,lab,q=''])=>'<a target="_blank" rel="noopener" href="'+lab+'-lab.html'+q+'">'+label+'</a>').join(' ');
}
function restart(){
 const d=store();d.step=0;d.log=[];d.file=null;draw();
}
async function step(){
 const d=store(),i=d.step+1,guard=token;
 if(!can()||!download()||!online||i>15)return say('وضعیت اتصال و مجوز را بررسی کنید.');
 const thread=d.chats[2];
 if(i===3){d.started=now;d.escalated=false;d.approved=false;d.done.delete(1);d.flow=++d.seq}
 if(i===4)toast('سند ثبت شد.');
 if(i===5)receive([event('sale'+d.flow,'فاکتور ۰۰۱۲۵ برای بررسی آماده است',1,8,{admin:true})]);
 if(i===5)d.seqOfSale=d.seq;
 if(i===6)read(d.seqOfSale,true);
 if(i===7||i===8)thread.push({id:thread.length+1,author:i===7?'مدیر':'کارشناس',text:i===7?'علت تخفیف چیست؟':'۱۰٪ تخفیف نمایشگاه',state:'ارسال شد'});
 if(i===9)d.approved=true;
 if(i===10){d.done.add(1);d.done.add(d.seqOfSale);read(1,true)}
 if(i===11)d.total=2*500000-100000;
 if(i===12){
  $('step').disabled=true;
  const file=await workbook({title:'فروش',columns:['کالا','تعداد','فی','تخفیف','مبلغ'],rows:[['سفال لعاب‌دار',2,500000,100000,d.total]],sums:[3,4]});
  if(guard!==token||!download()||d!==store()||d.step!==11)return;
  d.file=file;
 }
 if(i===13){d.job='آمادهٔ دریافت';receive([event('ready'+d.flow,'خروجی سند ۰۰۱۲۵ آماده است',2,12,{admin:true})])}
 if(i===14){
  const a=document.createElement('a');a.href=URL.createObjectURL(d.file);a.download='payam.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 d.log.push(stages[d.step++]+(i===11?' • '+fa(d.total)+' تومان':''));draw();$('step')?.focus();say(stages[i-1]);
}
draw();
