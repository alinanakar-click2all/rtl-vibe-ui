'use strict';
// A synthetic UI simulator. No credentials, account lookup or authentication service.
const $=id=>document.getElementById(id),panel=$('panel'),box=$('box');
const scenes=['ورود','ثبت‌نام','کد پیامکی','تأیید دوم','بازیابی','ورود سازمانی','کاربران','پروندهٔ کاربر','نقش‌ها','ماتریس دسترسی','نشست‌ها','درخواست و جانشینی'];
const fa=n=>n.toLocaleString('fa-IR'),digits=s=>s.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)%16));
const fold=s=>digits(s).replaceAll('ك','ک').replaceAll('ي','ی').replace(/[\s‌]/g,'');
const opt=(a,i)=>a.map((v,j)=>'<option '+(i===j?'selected':'')+'>'+v+'</option>').join('');
const btn=(id,label,p='')=>'<button id="'+id+'" class="'+p+'">'+label+'</button>';
const pick=(label,id,a,i)=>'<label>'+label+'<select id="'+id+'">'+opt(a,i)+'</select></label>';
const jump=(i,t)=>'<button data-page="'+i+'">'+(t||scenes[i])+'</button>';
const say=s=>$('status').textContent=s;
const units=['فروش','حسابداری','پشتیبانی'];
const roles=['مدیر','فروشنده','بازبین'],modules=['فاکتور','مشتری','گزارش','کاربر'],actions=['مشاهده','ثبت','تأیید','چاپ','Excel'];
const config={limit:500000,ttl:60,retry:10,minutes:15,delegationDays:7,organization:['آفتاب','باران'],branches:['تهران','یزد']};
const grants=[Array.from({length:20},(_,i)=>i),[0,1,3,5,6,10],[0,2,5,10,13]];
const users=['سارا پارسا','علی رضایی','نرگس کیانی','کامران آذر','مریم شریفی','روزبه تقوی'].map((name,i)=>({name,unit:i%3,role:i%3,active:true,rev:1,extra:[],deny:[]}));
let scene=0,stage=0,person=1,editing=1,compare=2,draft,expected,clock=0,issued=0,serial=0,used=false;
let destination=0;
let account=1,org=0,branch=0,order=null,request=null,delegation=null,invite=null;
let session=true,remaining=config.minutes,devices=['این مرورگر','تبلت نمونه','لپ‌تاپ نمونه'],note='',busy=false,mfa=false;
const logs=[],selected=new Set();
function log(s){logs.unshift(s);logs.length=Math.min(12,logs.length);say(s)}
function base(u,id,rule=grants[u.role],alt=grants[u.secondary]){
 if(!u.active)return 'حساب تعلیق شده';
 if(u.deny.includes(id))return 'محدودیت صریح';
 if(u.extra.includes(id))return 'مجوز مستقیم';
 if(rule.includes(id))return 'نقش '+roles[u.role];
 if(u.secondary!=null&&alt.includes(id))return 'نقش مکمل '+roles[u.secondary];
 return 'مجوز تعریف نشده';
}
function decide(u,id,ctx={},rule,alt){
 const reason=base(u,id,rule,alt);
 if(!session)return [false,'نشست پایان یافته'];
 if(!u.active||u.deny.includes(id))return [false,reason];
 if(ctx.org!==undefined&&(ctx.org!==org||ctx.branch!==branch))return [false,'خارج از شرکت یا شعبه'];
 if(id===2&&ctx.amount>config.limit&&u.role!==0)return [false,'بیش از سقف نمونه'];
 if(id===2&&ctx.author===u)return [false,'ثبت‌کننده نمی‌تواند تأیید کند'];
 if(reason!=='مجوز تعریف نشده')return [true,reason];
 if(delegation&&delegation.until>clock&&delegation.org===org&&delegation.branch===branch&&delegation.to===u&&id===delegation.id&&users[0].active&&grants[0].includes(id)&&!users[0].deny.includes(id))return [true,'جانشینی مدیر'];
 return [false,reason];
}
function impact(i,next){
 return users.filter(u=>(u.role===i||u.secondary===i)&&actionsFor(u).some((v,j)=>v!==decide(u,j,{},u.role===i?next:undefined,u.secondary===i?next:undefined)[0])).map(u=>u.name);
}
function actionsFor(u){return Array.from({length:20},(_,j)=>decide(u,j)[0])}
const art='<aside aria-hidden="true"><div class="poster"><b>آفتاب</b><span>فضای کار سازمانی</span></div><svg viewBox="0 0 480 540" fill="none">'+
 '<defs><pattern id="star" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M24 0 31 17 48 24 31 31 24 48 17 31 0 24 17 17Z" stroke="#f4d293" stroke-opacity=".44"/></pattern></defs>'+
 '<circle cx="238" cy="204" r="143" stroke="#f2d89d" opacity=".5"/><circle cx="238" cy="204" r="121" fill="#ffc676"/><path d="M0 230 130 146 290 270 480 108V540H0" fill="#579f95"/><path d="M0 290 175 196 321 265 480 181V540H0" fill="#226766"/>'+
 '<path d="M0 331H480V540H0Z" fill="#f3b991"/><path d="M46 331V180Q46 161 59 133Q72 161 72 180V331M396 331V210Q396 175 408 162Q421 175 421 210V331" fill="#112f3e"/>'+
 '<path d="M129 540V299Q129 232 240 162Q351 232 351 299V540" fill="#fbe2b8"/><path d="M147 540V300Q147 240 240 180Q333 240 333 300V540" fill="#123d49"/><path d="M147 540V300Q147 240 240 180Q333 240 333 300V540" fill="url(#star)"/>'+
 '<path d="M184 540V327Q184 279 240 246Q296 279 296 327V540" fill="#e78159"/><path d="M197 540V327Q197 289 240 262Q283 289 283 327V540" fill="#153444"/>'+
 '<path d="M0 455H480V540H0" fill="#102e3e"/><path d="M197 455H283L401 540H79Z" fill="#76bcb0"/><path d="M188 465H295M169 479H312M147 496H335M116 518H366" stroke="#143444" stroke-width="5"/>'+
 [25,78,361,415].map(x=>'<path transform="translate('+x+' 0)" d="M0 455V390Q0 365 20 352Q40 365 40 390V455" fill="#965043"/>').join('')+'</svg></aside>';
const login=panel.innerHTML;
$('scene').innerHTML=opt(scenes,0);
function go(i){
 if(!session&&i>=6)i=10;
 scene=i;stage=0;busy=false;$('scene').selectedIndex=i;say('');
 if(i===2)issue();selected.clear();
 if(i===8||i===9)draft=[...grants[editing]];
 if(i===7)expected=users[person].rev;
 draw();panel.focus();
}
function issue(){serial++;used=false;issued=clock}
const otp=()=>String(125000+serial).slice(-6);
const expires=()=>Math.max(0,issued+config.ttl-clock);
function verify(v){
 if(used||!expires())return 'کد دیگر معتبر نیست';
 if(digits(v.trim())!==otp())return 'کد صحیح نیست';
 used=true;return '';
}
function challenge(){
 return '<p>کد نمایشی <bdi>'+otp()+'</bdi> برای شمارهٔ ساختگی '+(destination?'•••۳۲۱':'•••۱۲۵')+'</p><label>کد شش‌رقمی<input id="code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label><p id="timer"></p>'+btn('check','تأیید کد','primary')+btn('resend','ارسال مجدد')+btn('expireCode','شبیه‌سازی انقضا')+btn('changeDest','تغییر مقصد');
}
function tick(){
 if($('timer')){
  const left=Math.max(0,issued+config.retry-clock);
  $('timer').textContent=expires()?fa(expires())+' ثانیه اعتبار'+(left?'، ارسال مجدد پس از '+fa(left)+' ثانیه':''):'کد منقضی شد';
  $('resend').disabled=left>0;
 }
}
function draw(){
 const u=users[person],who=users[account],mode=$('look').selectedIndex;
 box.className=(scene<6?'auth ':'wide ')+['arch','night','plain'][mode];
 box.querySelector('aside')?.remove();
 if(scene<6&&mode!==2)box.insertAdjacentHTML('beforeend',art);
 let v='';
 if(scene===0)v=login+btn('passkey','ورود با کلید عبور')+'<div class="links">'+[1,2,4,5].map(i=>jump(i)).join('')+'</div>';
 if(scene===1)v=stage?'<p>نشانی ساختگی demo@example.invalid</p>'+btn('join','تکمیل ثبت‌نام نمونه','primary'):pick('حساب نمونه','newUser',['عضو تازه','مهمان'])+btn('step','ادامه','primary');
 if(scene===2)v=challenge();
 if(scene===3)v=mfa?'<p>عامل دوم نمونه فعال است.</p>'+btn('disableMfa','غیرفعال‌سازی نمایشی'):stage?challenge():pick('روش دوم','method',['برنامهٔ رمزساز','پیامک آزمایشی'])+btn('start','راه‌اندازی نمونه','primary');
 if(scene===4)v=stage===2?'<p>رمز آزمایشی جدید در محیط نمایشی آماده است.</p>'+btn('finish','پایان بازیابی'):stage?challenge():'<p>اگر حسابی موجود باشد، راهنمای بازیابی ارسال می‌شود.</p>'+btn('start','دریافت کد نمونه','primary');
 if(scene===5)v=stage?workspace():pick('ارائه‌دهندهٔ نمایشی','provider',['ورود یکپارچهٔ سازمان','کلید عبور دستگاه','حساب آزمایشی'])+btn('connect','شبیه‌سازی پاسخ موفق','primary')+btn('fail','شبیه‌سازی انصراف');
 if(scene===6)v='<div class="row"><label>جست‌وجوی کاربر<input id="find"></label>'+btn('invite','دعوت عضو نمونه')+btn('suspend','تعلیق انتخاب‌ها')+btn('activate','فعال‌سازی')+'</div><div id="inviteState">'+(invite?invite.until>clock?btn('accept','پذیرش دعوت')+btn('expireInvite','انقضای دعوت'):'دعوت منقضی شده':'')+'</div><div id="list"></div>';
 if(scene===7)v='<h2>'+u.name+'</h2><p>نسخهٔ '+fa(u.rev)+' / '+(u.active?'فعال':'تعلیق')+'</p>'+pick('واحد سازمانی','unit',units,u.unit||0)+pick('نقش کاربر','userRole',roles,u.role)+pick('نقش مکمل','secondary',['بدون نقش مکمل',...roles],u.secondary==null?0:u.secondary+1)+pick('استثنای خروجی Excel گزارش','exception',['طبق نقش','اعطای مستقیم','محدودیت صریح'],u.extra.includes(14)?1:u.deny.includes(14)?2:0)+btn('saveUser','ذخیرهٔ پرونده','primary')+btn('conflict','ویرایش هم‌زمان مدیر دیگر')+btn('reloadUser','بازخوانی')+jump(6)+'<h2>مجوز مؤثر</h2>'+explain(u);
 if(scene===8||scene===9)v=pick('نقش در حال ویرایش','editing',roles,editing)+pick('مقایسه با','compare',roles,compare)+btn('copy','کپی از نقش دوم')+btn('preview','مشاهده از دید نقش')+jump(scene===8?9:8)+'<div id="matrix"></div><div id="changes"></div>'+btn('save','اعمال تغییرات','primary')+btn('undo','انصراف');
 if(scene===10)v='<p>زمان باقی‌مانده <span id="minutes">'+fa(remaining)+'</span> دقیقه</p>'+(session?'<label>پیش‌نویس ساختگی<input id="draft" placeholder="شمارهٔ سند نمونه" maxlength="12"></label>'+btn('warn','هشدار انقضا')+btn('renew','تمدید')+btn('timeout','انقضا')+devices.map((d,i)=>'<p>'+d+' <button data-device="'+i+'">خروج از '+d+'</button></p>').join('')+btn('logout','خروج از همهٔ تب‌ها'):btn('reauth','ورود دوبارهٔ نمایشی'));
 if(scene===11)v='<h2>دسترسی خروجی گزارش برای علی رضایی</h2><p>'+config.organization[org]+' / '+config.branches[branch]+'</p>'+explain(users[1])+btn('request','درخواست کاربر')+(request?'<p>'+request.status+'</p>'+(request.pending?btn('allow','تأیید در نقش مدیر')+btn('reject','رد'):''):'')+btn('delegate','تفویض مدیر برای '+fa(config.delegationDays)+' روز')+btn('revoke','لغو جانشینی')+btn('later','گذشت یک هفته')+'<h2>رویدادهای این جلسه</h2><ol>'+logs.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
 panel.innerHTML=(scene?'<h1>'+scenes[scene]+'</h1>':'')+v+(scene!==0&&scene<6?jump(0,'بازگشت به ورود'):'');
 if(scene===6)list();
 if(scene===8||scene===9)matrix();
 if($('draft'))$('draft').value=note;
 tick();
}
function explain(u){
 const [ok,reason]=decide(u,14);
 return '<p id="reason">Excel گزارش / '+(ok?'مجاز':'غیرمجاز')+' / '+reason+'</p>';
}
function workspace(){
 const u=users[account],can=id=>decide(u,id,order||{})[0];
 const flags='?demoAccess='+[13,14].map(id=>Number(can(id))).join('');
 // Partition local fixtures by synthetic IDs. URL flags never authorize server data.
 const sales='?demoSales='+[0,1,2,5,10].map(id=>Number(can(id))).join('')+
  '&demoScope='+[org,branch,account].join('-')+'&demoAccess='+flags.slice(-2);
 return pick('شرکت','org',config.organization,org)+pick('شعبه','branch',config.branches,branch)+pick('دید کاربر نمونه','actor',users.map(x=>x.name+' / '+roles[x.role]),account)+
 '<h2>فروش نمونه</h2>'+(!session||!u.active?'دسترسی ندارید':(can(0)?'<p>'+(order?'سند ۰۰۱۲۵ / '+(order.done?'تأیید شده':'در انتظار تأیید'):'بدون سند')+'</p>':'')+
 (!order&&can(1)?btn('submitOrder','ثبت فاکتور ۱۲۵٬۰۰۰ تومانی'):'')+
 (order&&!order.done?can(2)?btn('approve','تأیید سند'):'<p>'+decide(u,2,order)[1]+'</p>':'')+
 (can(10)?'<p>فروش تأییدشده '+fa(order?.done?order.amount:0)+' تومان</p>':'')+
 '<a id="navigation" href="navigation-lab.html'+sales+'">منوی راهبر</a>'+
 (can(0)?'<a id="forms" href="forms-lab.html'+sales+'">کاربرگ با مجوز نمونه</a>':'')+
 (can(10)?'<a id="dashboard" href="dashboard-lab.html'+flags+'">دیدبان با مجوز نمونه</a>':'')+
 (order?.done&&can(10)?'<a id="report" href="report-lab.html'+flags+'#125000-1-'+org+'-'+branch+'-0">گزارشگر با سند و مجوز نمونه</a>':'')+
 (order&&can(0)?'<table><thead><tr><th>سند</th>'+(can(5)?'<th>مشتری</th>':'')+'<th>مبلغ به تومان</th></tr></thead><tbody><tr><td>۰۰۱۲۵</td>'+(can(5)?'<td>شرکت سرو</td>':'')+'<td>'+fa(order.amount)+'</td></tr></tbody></table>':'')+
 btn('revokeLive',u.deny.includes(10)?'رفع محدودیت گزارش':'شبیه‌سازی لغو گزارش')+
 '<p>خروجی‌های مجاز در پیش‌نمایش '+(can(10)?[13,14]:[]).filter(can).map(i=>actions[i%5]).join('، ')+'</p>')+
 '<p>پیوندهای بالا وضعیت همین لحظه را نشان می‌دهند. بعد از تغییر مجوز، پیوند را دوباره باز کنید.</p><details><summary>آزمایشگاه‌های مستقل بدون انتقال مجوز</summary>'+['navigation','dashboard','forms','report','responsive','motion'].map((name,i)=>'<a href="'+name+'-lab.html">'+['راهبر','دیدبان','کاربرگ','گزارشگر','نقش','مدار'][i]+'</a>').join('')+'</details>';
}
function list(){
 const q=fold($('find').value);
 $('list').innerHTML=users.map((u,i)=>!fold(u.name).includes(q)?'':'<div class="member"><label><input type="checkbox" data-user="'+i+'" '+(selected.has(i)?'checked':'')+'>'+u.name+'</label><span>'+roles[u.role]+'</span><span>'+(u.active?'فعال':'تعلیق')+'</span><button data-person="'+i+'">پروندهٔ '+u.name+'</button></div>').join('')||'نتیجه‌ای نیست';
}
function matrix(){
 $('matrix').innerHTML='<table><caption>انتخاب‌ها برای '+roles[editing]+' و متن زیر هر خانه برای '+roles[compare]+' است</caption><thead><tr><th>ماژول</th>'+actions.map(a=>'<th scope="col">'+a+'</th>').join('')+'</tr></thead><tbody>'+modules.map((m,i)=>'<tr><th scope="row"><label><input data-group="'+i+'" type="checkbox">'+m+'</label></th>'+actions.map((a,j)=>{
  const id=i*5+j,second=grants[compare].includes(id),first=draft.includes(id);
  const different=first!==second;
  return '<td class="'+(different?'diff':'')+'"><input aria-label="'+a+' '+m+'" aria-describedby="comparison-'+id+'" type="checkbox" data-id="'+id+'" '+(first?'checked':'')+'><small id="comparison-'+id+'">'+(different?'تفاوت • ':'')+(second?'مجاز':'ندارد')+'</small></td>';
 }).join('')+'</tr>').join('')+'</tbody></table>';
 document.querySelectorAll('[data-group]').forEach((el,i)=>{
  const n=draft.filter(x=>Math.floor(x/5)===i).length;el.checked=n===5;el.indeterminate=n>0&&n<5;
 });
 const added=draft.filter(j=>!grants[editing].includes(j)),removed=grants[editing].filter(j=>!draft.includes(j));
 $('changes').textContent='افزوده '+fa(added.length)+' / حذف '+fa(removed.length)+' / کاربران متأثر از نقش '+(impact(editing,draft).join('، ')||'هیچ‌کس');
 const warnings=modules.filter((_,i)=>!draft.includes(i*5)&&draft.some(j=>Math.floor(j/5)===i));
 if(warnings.length)$('changes').textContent+=' / بررسی عملیات بدون مشاهده در '+warnings.join('، ');
 $('save').disabled=!session||!(added.length+removed.length);
}
function suspend(i,active){users[i].active=active;users[i].rev++}
function apply(){
 const u=users[person];
 if(u.rev!==expected)return say('نسخه تغییر کرد. پرونده را بازخوانی کنید.');
 u.unit=$('unit').selectedIndex;
 u.role=$('userRole').selectedIndex;
 const extra=$('secondary').selectedIndex-1;u.secondary=extra<0||extra===u.role?null:extra;
 const x=$('exception').selectedIndex;u.extra=x===1?[14]:[];u.deny=u.deny.filter(id=>id!==14);if(x===2)u.deny.push(14);
 expected=++u.rev;log('پرونده به‌روزرسانی شد');draw();
}
function end(all){
 session=false;remaining=0;devices=all?[]:devices.slice(1);go(10);say('نشست پایان یافت. ورود مجدد لازم است.');
}
let channel;
try{channel=new BroadcastChannel('rtl-vibe-identity-sample');channel.onmessage=e=>{if(e.data==='logout')end(true)}}catch{}
function grant(){
 if(!session||!users[0].active||!grants[0].includes(14)||users[0].deny.includes(14))return log('امکان تفویض وجود ندارد');
 delegation={org,branch,to:users[1],id:14,until:clock+config.delegationDays*86400};log('مجوز موقت ثبت شد');
}
$('scene').onchange=e=>go(e.target.selectedIndex);
$('look').onchange=draw;
$('reset').onclick=()=>location.reload();
panel.oninput=({target:t})=>{
 if(t.id==='find'){selected.clear();list()}
 if(t.id==='draft')note=digits(t.value).replace(/[^0-9]/g,'');
 if(t.id==='code')t.value=digits(t.value).replace(/[^0-9]/g,'');
};
panel.onchange=({target:t})=>{
 const d=t.dataset,i=t.selectedIndex;
 if(d.user!=null){if(t.checked)selected.add(+d.user);else selected.delete(+d.user);return}
 if(d.id!=null||d.group!=null){
  const key=d.id==null?'group':'id',ids=key==='id'?[+d.id]:actions.map((_,j)=>+d.group*5+j);
  draft=draft.filter(id=>!ids.includes(id));if(t.checked)draft.push(...ids);
  matrix();panel.querySelector('[data-'+key+'="'+d[key]+'"]').focus();return;
 }
 if(t.id==='editing'){editing=i;draft=[...grants[i]]}
 else if(t.id==='compare')compare=i;
 else if(t.id==='actor')account=i;
 else if(['org','branch'].includes(t.id)){
  if(t.id==='org')org=i;else branch=i;
  order=request=delegation=null;log('زمینه تغییر کرد');
 }else return;
 draw();
};
panel.onkeydown=e=>{
 if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!e.isComposing)(scene===0?$('enter'):$('check'))?.click();
};
panel.onclick=({target:t})=>{
 const d=t.dataset;
 if(d.page!=null)return go(+d.page);
 if(d.person!=null){person=+d.person;return go(7)}
 if(d.device!=null){if(+d.device===0)return end(false);devices.splice(+d.device,1);draw();return}
 if(t.tagName!=='BUTTON'||t.disabled)return;
 switch(t.id){
 case 'reveal':$('secret').type=$('secret').type==='password'?'text':'password';t.textContent=$('secret').type==='text'?'پنهان کردن':'نمایش رمز';return;
 case 'enter':{
  if(busy)return;
  const id=fold($('loginId').value),pw=$('secret').value;
  if(!id||!pw)return say('هر دو فیلد را کامل کنید.');
  if(!['آفتاب','09000000125'].includes(id)||pw!=='Demo-125')return say('ورود انجام نشد. دادهٔ نمونه را بررسی کنید.');
  busy=true;t.disabled=true;log('ورود نمونه');session=true;remaining=config.minutes;seconds=0;if(devices[0]!=='این مرورگر')devices.unshift('این مرورگر');
  if(mfa){session=false;return go(2)}
  scene=5;$('scene').selectedIndex=5;stage=1;break;
 }
 case 'passkey':go(5);$('provider').selectedIndex=1;return;
 case 'step':stage=1;break;
 case 'join':go(0);log('ثبت‌نام نمایشی انجام شد');return;
 case 'start':stage=1;issue();break;
 case 'check':{
  const err=verify($('code').value);if(err)return say(err);
  if(scene===3){mfa=true;log('عامل دوم فعال شد')}
  if(scene===4){stage=2;say('کد تأیید شد')}
  if(scene===2){if(devices[0]!=='این مرورگر')devices.unshift('این مرورگر');session=true;remaining=config.minutes;seconds=0;scene=5;$('scene').selectedIndex=5;stage=1;log('کد تأیید شد')}
  break;
 }
 case 'finish':go(0);log('بازیابی نمونه تکمیل شد');return;
 case 'disableMfa':mfa=false;stage=0;break;
 case 'expireCode':issued=clock-config.ttl;tick();return;
 case 'changeDest':destination=1-destination;issue();say('کد جدید برای شمارهٔ دوم شبیه‌سازی شد');break;
 case 'resend':issue();say('کد نمونهٔ جدید');break;
 case 'connect':if(devices[0]!=='این مرورگر')devices.unshift('این مرورگر');stage=1;session=true;remaining=config.minutes;seconds=0;log('اتصال نمایشی');break;
 case 'fail':return say('ورود لغو شد. دوباره تلاش کنید.');
 case 'invite':invite={until:clock+60};log('دعوت نمونه ایجاد شد');break;
 case 'expireInvite':invite.until=clock;break;
 case 'accept':
  if(invite&&invite.until>clock){users.push({name:'عضو نمونه '+fa(users.length+1),active:true,rev:1,extra:[],deny:[],role:1});invite=null;log('عضویت انجام شد')}break;
 case 'suspend':case 'activate':for(const i of selected)suspend(i,t.id==='activate');selected.clear();log('وضعیت کاربران انتخابی به‌روز شد');break;
 case 'saveUser':return apply();
 case 'conflict':users[person].rev++;return say('نسخهٔ دیگری ثبت شد');
 case 'reloadUser':return go(7);
 case 'copy':draft=[...grants[compare]];return matrix();
 case 'undo':draft=[...grants[editing]];return matrix();
 case 'preview':$('changes').textContent='نمای نقش پیش‌نویس / '+modules.map((m,i)=>m+' '+actions.filter((_,j)=>draft.includes(i*5+j)).join('، ')).join(' / ');return;
 case 'save':if(session){grants[editing]=[...draft];log('مجوزهای نقش تغییر کرد')}break;
 case 'request':request={pending:true,status:'در انتظار بررسی'};log('درخواست ثبت شد');break;
 case 'allow':case 'reject':
  if(t.id==='allow'&&(!session||!users[0].active||!grants[0].includes(14)||users[0].deny.includes(14)))return say('مدیر اجازهٔ تأیید ندارد');
  if(request?.pending){request.pending=false;request.status=t.id==='allow'?'تأیید':'رد';if(t.id==='allow')grant();else log('درخواست رد شد')}break;
 case 'delegate':grant();break;
 case 'later':clock+=7*86400;log('یک هفته سپری شد');break;
 case 'revoke':delegation=null;log('جانشینی لغو شد');break;
 case 'warn':remaining=1;seconds=0;say('نشست رو به پایان است');break;
 case 'renew':remaining=config.minutes;seconds=0;say('نشست تمدید شد');break;
 case 'timeout':return end(false);
 case 'logout':channel?.postMessage('logout');return end(true);
 case 'reauth':session=true;remaining=config.minutes;seconds=0;devices.unshift('این مرورگر');log('ورود مجدد نمونه');break;
 case 'revokeLive':{
  const actor=users[account];actor.deny=actor.deny.includes(10)?actor.deny.filter(id=>id!==10):[...actor.deny,10];actor.rev++;
  log('وضعیت دسترسی گزارش تغییر کرد');break;
 }
 case 'submitOrder':if(!order&&decide(users[account],1)[0])order={author:users[account],org,branch,amount:125000,done:false};break;
 case 'approve':if(order&&!order.done&&decide(users[account],2,order)[0]){order.done=true;log('فاکتور تأیید شد')}break;
 default:return;
 }
 draw();
};
let seconds=0;
setInterval(()=>{
 clock++;tick();
 if(session&&++seconds>=60){
  seconds=0;remaining--;
  if(!remaining)end(false);
  else if(remaining===1)say('نشست رو به پایان است');
  if($('minutes'))$('minutes').textContent=fa(remaining);
 }
},1000);
go(0);
