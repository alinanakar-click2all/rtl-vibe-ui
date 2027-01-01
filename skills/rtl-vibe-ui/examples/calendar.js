'use strict';
const $=id=>document.getElementById(id);
const fa=x=>String(x).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[+c]);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const time=m=>fa(pad(Math.floor(m%1440/60))+':'+pad(m%60));
const pages='کنترل‌های تاریخ|تقویم شمسی|انتخاب بازه|تقویم مالی|تقویم سازمان|برنامهٔ شخصی|شیفت‌ها|نوبت‌دهی|اتاق و تجهیزات|زمان مشترک|وظایف|کانبان|گانت پروژه|ظرفیت تیم|ماتریس اولویت|برنامهٔ جلسه|اتاق جلسه|صورت‌جلسه|پیگیری مصوبات|داشبورد زمان|گردش کمیتهٔ خرید'.split('|');
const teams=['سارا','علی','مریم'],months='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' '),week='شنبه یکشنبه دوشنبه سه‌شنبه چهارشنبه پنجشنبه جمعه'.split(' ');
const meetingTypes='هیئت‌مدیره|مدیران ارشد|شورای اداری|کمیتهٔ خرید|کمیتهٔ مالی|کمیسیون معاملات|بررسی قراردادها|برنامه‌ریزی تولید|کنترل پروژه|فروش|منابع انسانی|مصاحبه|روزانه|ترکیبی|کارگاه'.split('|');
const states=['برنامه','در حال انجام','انجام شد'];
const button=(id,t,c='')=>'<button class="'+c+'" id="'+id+'">'+t+'</button>';
const act=(op,k,t)=>'<button data-op="'+op+'" data-i="'+k+'">'+t+'</button>';
const go=i=>'<button data-page="'+i+'">'+pages[i]+'</button>';
const field=(id,t,v='',type='text')=>'<label>'+t+'<input type="'+type+'" maxlength="100" id="'+id+'" value="'+esc(v)+'"></label>';
const pick=(id,t,a,i=0)=>'<label>'+t+'<select id="'+id+'">'+a.map((v,k)=>'<option '+(i===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',box=t=>'<div class="box">'+t+'</div>';
const scope=()=>[$('org').selectedIndex,$('branch').selectedIndex].join('-'),can=()=>!$('role').selectedIndex;
let scene=1,selected=base,epoch=0,mode=4;
const stores=new Map();
function make(){
 const tasks=['بررسی پیشنهادها','ارزیابی تأمین‌کننده','تهیهٔ قرارداد','بازبینی حقوقی','ثبت سفارش'].map((name,i)=>({name,id:i+1,owner:i%3,start:base-4+i*2,days:i===2?3:2,hours:6+i*3,actual:0,dep:i?[i]:[],state:[2,1,0,0,0][i],priority:i%4}));
 for(const task of tasks)task.deadline=plannedEnd(task);
 const events=[[-12,'آغاز پروژه',9,0],[-9,'نشست فروش',10,1],[-5,'تحویل نمونه',11,0],[-2,'آموزش',12,1],[0,'جلسهٔ مالی',10,1],[0,'قرار شخصی',13,0],[1,'بررسی موجودی',11,0],[4,'تحویل سفارش',9,1],[8,'شورای اداری',9,1],[12,'مرور بودجه',9,0]].map(([delta,title,h,room],i)=>({title,room,people:[i%3],start:(base+delta)*1440+h*60,end:(base+delta)*1440+h*60+60,private:i===5}));
 return {p:policyFor(),tasks,events,shifts:[],imports:new Set(),duration:60,people:[0,1,2],type:3,agenda:'انتخاب تأمین‌کننده',decision:'مقایسهٔ پیشنهادها و ثبت سفارش',owner:1,attendance:[true,true,false],votes:[0,0,0],due:base+4,step:0,log:[],startTime:0,elapsed:0,notifications:[],range:[base,base+7],layer:0,repeat:0};
}
function db(){if(!stores.has(scope()))stores.set(scope(),make());return stores.get(scope())}
function say(s){$('status').textContent=s}
const dayText=n=>fa(jal(n)),dateLine=n=>week[weekday(n)]+' '+dayText(n);
function eventsOn(n){
 const d=db(),out=[],m=n*1440;
 if(d.layer!==2)for(const e of d.events)if(e.start<m+1440&&e.end>m)out.push([e.private&&!can()?'مشغول':e.title,'meeting',time(e.start)]);
 if(d.layer!==1&&can())for(const t of d.tasks)if(t.start===n)out.push([t.name,'task',states[t.state]]);
 if(d.p.closed.has(n))out.push(['تعطیلی نمونه','closed','']);
 return out;
}
function ageOn(birth,asOf){
 if(asOf<birth)return null;
 const [y,m,d]=parts(birth),[a,b,c]=parts(asOf);
 return a-y-Number(b<m||b===m&&c<Math.min(d,lengthOf(a,b)));
}
function month(){
 const [y,m,day]=parts(selected),start=civil(y,m,1),len=lengthOf(y,m);
 const cells=Array.from({length:weekday(start)},()=>'<span></span>');
 for(let k=0;k<len;k++){
  const n=start+k,items=eventsOn(n);
  cells.push('<button data-day="'+n+'" tabindex="'+(n===selected?0:-1)+'" aria-pressed="'+(n===selected)+'" aria-label="'+esc(dateLine(n)+' '+items.map(a=>a[0]).join('، '))+'" class="day '+(!work(db().p,n)?'off':'')+'"><b>'+fa(k+1)+'</b><small>'+iso(n).slice(-2)+'</small>'+items.slice(0,2).map(([v,c])=>'<span class="'+c+'">'+esc(v)+'</span>').join('')+(items.length>2?'<small>+'+fa(items.length-2)+'</small>':'')+'</button>');
 }
 const items=eventsOn(selected);
 return row(button('prev','ماه قبل'),'<h2>'+months[m-1]+' '+fa(y)+'</h2>',button('next','ماه بعد'),button('today','روز مبنا'),pick('layer','رویدادها',['همه','جلسات','کارها'],db().layer))+
 '<div class="split"><div class="month">'+week.map((t,i)=>'<strong>'+t+'</strong>').join('')+cells.join('')+'</div><aside>'+box('<small>'+week[weekday(selected)]+' • برنامهٔ روز</small><h2>'+fa(day)+' '+months[m-1]+'</h2><bdi>'+iso(selected)+'</bdi>'+items.map(([v,c,h])=>'<p class="'+c+'">'+esc(v)+'<br>'+h+'</p>').join('')+(!items.length?'<p>رویدادی ثبت نشده است.</p>':'')+row(go(9),go(10)))+box(field('jump','رفتن به تاریخ',jal(selected))+button('jumpBtn','نمایش')+'<p>با کلیدهای جهت، خانه و پایان حرکت کنید.</p>')+'</aside></div>';
}
function planner(){
 const d=db(),p=d.p;
 const a=slots(p,d.events,selected,d.people,d.duration);
 return row(field('jump','تاریخ',jal(selected)),button('jumpBtn','نمایش'),pick('duration','مدت جلسه',[30,60,90].map(t=>fa(t)+' دقیقه'),[30,60,90].indexOf(d.duration)))+
 box('افراد ضروری '+teams.map((t,i)=>'<label><input type="checkbox" data-person="'+i+'" '+(d.people.includes(i)?'checked':'')+'>'+t+'</label>').join('')+row(button('holiday',p.closed.has(selected)?'روز کاری':'ثبت تعطیلی'),pick('buffer','فاصلهٔ رزرو',['۰ دقیقه','۱۵ دقیقه','۳۰ دقیقه'],p.buffer/15)))+
 '<h2>زمان‌های آزاد مشترک • '+dateLine(selected)+'</h2><p>ساعت تهران • ظرفیت اتاق و برنامهٔ افراد بررسی می‌شود.</p><div class="grid">'+(a.map(x=>box('<h3>'+time(x.start)+' تا '+time(x.end)+'</h3>'+p.rooms[x.room]+' • '+fa(p.capacity[x.room])+' نفر'+row(act('reserve',x.start+'-'+x.room,'رزرو')))).join('')||'بازهٔ آزاد ندارید.')+'</div>';
}
function reserve(d,x){
 if(!x||!x.people.length||x.start>=x.end||conflicts(d.events,x,d.p.buffer).length||d.p.capacity[x.room]<x.people.length)return false;
 d.events.push({...x,people:[...x.people],title:'رزرو '+d.p.rooms[x.room]});return true;
}
// Inclusive civil dates. Moving the plan never renegotiates the deadline.
const plannedEnd=t=>t.start+t.days-1;
function taskDates(t){
 const end=plannedEnd(t);
 return 'شروع '+dayText(t.start)+' • پایان برنامه '+dayText(end)+' • مهلت نهایی '+dayText(t.deadline)+
  (end>t.deadline?' • پایان برنامه پس از مهلت است':'');
}
function taskView(){
 const d=db(),a=d.tasks;
 const card=t=>'<article draggable="true" data-id="'+t.id+'"><small>'+teams[t.owner]+' • '+taskDates(t)+'</small><h3>'+esc(t.name)+'</h3>'+states[t.state]+row(act('back',t.id,'قبلی'),act('forward',t.id,'بعدی'),act('hour',t.id,'یک ساعت +'))+'<small>صرف شده '+fa(t.actual)+' از '+fa(t.hours)+' ساعت</small></article>';
 let h=row(...[10,11,12,13,14].map(go));
 if(scene===11||scene===14){
  const lanes=scene===11?states:['فوری و مهم','مهم','فوری','سایر'];
  return h+'<div class="grid">'+lanes.map((t,i)=>'<div class="lane" data-lane="'+i+'"><h2>'+t+'</h2>'+a.filter(x=>(scene===11?x.state:x.priority)===i).map(card).join('')+'</div>').join('')+'</div>';
 }
 if(scene===12){
  const cp=critical(a),first=Math.min(...a.map(t=>t.start)),width=Math.max(...a.map(t=>t.start+t.days))-first;
  return h+box('طول زنجیرهٔ وابستگی '+fa(cp.cost)+' روز • بدون احتساب تعطیلات'+a.map(t=>'<div class="gantt"><b>'+esc(t.name)+'</b><small>'+taskDates(t)+' • '+fa(t.days)+' روز • پیش‌نیاز '+fa(t.dep.join('،')||'—')+'</small><div class="track"><div class="bar '+(cp.path.includes(t.id)?'critical':'')+'" style="margin-inline-start:'+100*(t.start-first)/width+'%;width:'+100*t.days/width+'%"></div></div>'+row(act('earlier',t.id,'یک روز قبل'),act('later',t.id,'یک روز بعد'))+'</div>').join(''));
 }
 if(scene===13)return h+'<div class="grid">'+teams.map((s,i)=>{const n=a.filter(x=>x.owner===i&&x.state!==2).reduce((v,x)=>v+x.hours,0);return box('<h2>'+s+'</h2>'+fa(n)+' از '+fa(d.p.weekly)+' ساعت<progress max="'+d.p.weekly+'" value="'+n+'" aria-label="'+s+'"></progress>'+(n>d.p.weekly?'اضافه‌بار':'ظرفیت باقی‌مانده '+fa(d.p.weekly-n)))}).join('')+'</div>';
 return h+row(field('task','عنوان'),pick('owner','مسئول',teams),pick('parent','پیش‌نیاز',['مستقل',...a.map(t=>esc(t.name))]))+
  row(field('taskStart','شروع برنامه',jal(selected)),field('taskEnd','پایان برنامه',jal(selected)),field('deadline','مهلت نهایی',jal(selected)),button('add','افزودن','key'))+
  '<div class="grid">'+a.map(card).join('')+'</div>';
}
function moveTask(d,t,state){
 if(!t||state<0||state>2)return false;
 if(state===1&&t.state!==1&&d.tasks.filter(x=>x.state===1).length>=d.p.quota)return false;
 if(state>0&&t.dep.some(id=>d.tasks.find(x=>x.id===id)?.state!==2))return false;
 if(state!==2&&d.tasks.some(x=>x.dep.includes(t.id)&&x.state>0))return false;
 t.state=state;return true;
}
function addTask(d,name,owner,start,dep=[],end=start,deadline=end){
 const t={id:d.tasks.length+1,name,owner,start,dep,days:end-start+1,deadline,hours:4,actual:0,state:0,priority:0};d.tasks.push(t);return t;
}
const stages='ورود دبیر|انتخاب شرکت و شعبه|مرور تقویم|تعریف کمیتهٔ خرید|انتخاب اعضا|جست‌وجوی زمان آزاد|ثبت تداخل ساعت ۱۰|پیشنهاد جایگزین|رزرو اتاق|تنظیم دستور|پیوند پیش‌فاکتور نمونه|دعوت محلی|پاسخ اعضا|یادآوری|ثبت حضور|شروع زمان‌سنج|بررسی پیشنهادها|ثبت رأی|تعیین مسئول و مهلت|تهیهٔ صورت‌جلسه|تأیید|ساخت وظیفه|همگام‌سازی نماها|تکمیل و تأیید نتیجه|بایگانی و گزارش'.split('|');
function passed(d){return d.votes.filter((v,i)=>v===1&&d.attendance[i]).length>=d.p.required}
function convert(d){
 if(!d.approved||!passed(d))return;
 if(!d.action)d.action=addTask(d,d.decision,d.owner,d.due);
 return d.action;
}
function minutes(d){
 return '<p class="mast">گاهیار • دبیرخانهٔ '+esc($('org').value)+' / '+esc($('branch').value)+'</p><h1>صورت‌جلسهٔ '+meetingTypes[d.type]+'</h1><p>شماره ۰۰۱۲ • '+dayText(Math.floor(d.meet.start/1440))+' • '+time(d.meet.start)+' تا '+time(d.meet.end)+' • '+d.p.rooms[d.meet.room]+'</p><h2>دستور جلسه</h2><p>'+esc(d.agenda)+'</p><h2>حضور و رأی</h2>'+teams.map((t,i)=>'<p>'+t+' • '+(d.attendance[i]?['بدون رأی','موافق','مخالف'][d.votes[i]]:'غایب')+'</p>').join('')+'<h2>مصوبه</h2><p>'+esc(d.decision)+'</p><p>مسئول اجرا '+teams[d.owner]+' • مهلت '+dayText(d.due)+'</p><p>'+(d.approved?'تأیید آزمایشی دبیر':'پیش‌نویس')+'</p><hr><div class="sign"><b>امضای رئیس جلسه</b><b>امضای دبیر</b></div>';
}
function meeting(){
 const d=db(),links=row(go(15),go(16),go(17),go(18));
 if(scene===15&&!d.approved)return links+box(row(pick('type','نوع',meetingTypes,d.type),field('agenda','دستور جلسه',d.agenda),field('decision','مصوبه',d.decision),pick('who','مسئول',teams,d.owner),field('due','مهلت',jal(d.due)))+row(button('plan','ثبت در نخستین زمان آزاد','key'),go(9)));
 if(!d.meet)return links+'ابتدا زمان جلسه را ثبت کنید.';
 if(scene===16&&!d.approved)return links+box('<h2>'+esc(d.agenda)+'</h2><output id="clock"></output>'+row(button('timer',d.startTime?'توقف':'شروع زمان‌سنج'))+teams.map((t,i)=>row(t,act('attend',i,d.attendance[i]?'حاضر':'غایب'),act('yes',i,'موافق'),act('no',i,'مخالف'),['بدون رأی','موافق','مخالف'][d.votes[i]])).join('')+'<p>حد نصاب موافق '+fa(d.p.required)+'</p>'+button('approve','تأیید مصوبه','key'));
 if(scene===18)return links+box(esc(d.decision)+row(d.action?states[d.action.state]:'وظیفه ساخته نشده',button('convert','تبدیل به وظیفه'),go(11),go(12),button('remind','یادآوری محلی'))+d.notifications.map(t=>'<p>'+esc(t)+'</p>').join(''));
 return links+box(minutes(d))+row(button('print','چاپ یا PDF'),button('xlsx','Excel مصوبات'),button('ics','دریافت ICS'));
}
function book(d,x){
 if(!x||d.meet||!reserve(d,x))return false;
 d.meet=d.events.at(-1);d.meet.title=meetingTypes[d.type];return true;
}
function excel(d){return workbook({title:'مصوبات',columns:['مصوبه','مسئول','مهلت شمسی','موعد میلادی','آرای موافق'],rows:[[d.decision,teams[d.owner],jal(d.due),iso(d.due),d.votes.filter((v,i)=>v===1&&d.attendance[i]).length]],sums:[4]})}
function download(file,name){
 const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(file);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

const labs=['motion','responsive','dashboard','forms','navigation','report','identity','communication','archive'];
const labLabels=['مدار','نقش','دیدبان','کاربرگ','راهبر','گزارشگر','هویت','پیام','بایگان'];
const session=crypto.randomUUID();
const bus=typeof BroadcastChannel==='function'?new BroadcastChannel('gahyar-'+session):null;
function broadcast(){
 const d=db();
 if(can()&&scope()==='0-0'&&d.step>0)bus?.postMessage({step:d.step,done:d.action?.state===2});
}
if(bus)bus.onmessage=e=>{if(e.data==='ready')broadcast()};
function flow(){
 const d=db();
 return '<div class="split">'+box('<h2>از دعوت تا بایگانی</h2><progress aria-label="گردش" max="25" value="'+d.step+'"></progress>'+row(fa(d.step)+' از ۲۵',d.step===25?go(17):button('step',stages[d.step],'key'),go(19))+d.log.slice().reverse().map(t=>'<p>'+esc(t)+'</p>').join(''))+box('<h2>آزمایشگاه‌های مرتبط</h2><p>برای شرکت آفتاب و شعبهٔ تهران، پیام، بایگان و دیدبان را در همین مرورگر باز کنید تا وضعیت نمونه به‌روز شود.</p>'+labs.map((l,i)=>'<a target="_blank" rel="noopener" href="'+l+'-lab.html?gah='+session+'">'+labLabels[i]+'</a>').join(' ')+'<hr>'+d.notifications.map(t=>'<p>'+esc(t)+'</p>').join(''))+'</div>';
}
function step(){
 const d=db(),i=d.step+1;
 if(!can()||i>25)return;
 if(i===2)d.scope=scope();
 if(i===4&&!d.meet)d.type=3;
 if(i===5)d.people=[0,1,2];
 if(i===6)d.options=slots(d.p,d.events,base,d.people,60);
 if(i===7)d.collision=conflicts(d.events,{start:base*1440+600,end:base*1440+660,people:d.people,room:1}).length;
 if(i===8)d.proposed=d.options[0];
 if(i===9&&!d.meet&&!book(d,d.proposed||slots(d.p,d.events,base,d.people,60)[0]))return say('روز مبنا را از تعطیلات خارج کنید یا زمان دیگری ثبت کنید.');
 if(i===11)d.attachment='پیش‌فاکتور ۰۰۱۲۵';
 if(i===12||i===14)d.notifications.push(i===12?'دعوت محلی کمیته':'یادآوری جلسه');
 if(i===13)d.rsvp=['پذیرش','پذیرش','رد'];
 if(i===15&&!d.approved)d.attendance=[true,true,false];
 if(i===16)d.startTime=Date.now();
 if(i===18&&!d.approved)d.votes=[1,1,0];
 if(i===19&&!d.approved){const next=addWork(d.p,Math.floor(d.meet.start/1440),3);if(next)d.due=next}
 if(i===20)d.draft=minutes(d);
 if(i===21){if(!passed(d))return say('رأی کافی نیست');d.approved=true;stopTimer(d)}
 if(i===22&&!convert(d))return say('مصوبه را بررسی کنید');
 if(i===24){d.action.state=2;d.action.actual=4;d.result='پیشنهادها مقایسه شدند'}
 if(i===25)d.archived=minutes(d);
 d.log.push(fa(i)+' • '+stages[i-1]+(i===8&&d.proposed?' • '+time(d.proposed.start):i===11?' • '+d.attachment:''));d.step=i;draw();broadcast();$('step')?.focus();say(stages[i-1]);
}
function stopTimer(d){if(d.startTime)d.elapsed+=Date.now()-d.startTime;d.startTime=0}
function clock(){if($('clock')){const d=db();$('clock').textContent=fa(Math.floor((d.elapsed+(d.startTime?Date.now()-d.startTime:0))/1000))+' ثانیه'}}
setInterval(clock,1000);
function draw(){
 const d=db(),p=d.p;
 $('title').textContent=pages[scene];$('paper').innerHTML=can()&&d.meet?minutes(d):'';
 $('nav').innerHTML=pages.slice(0,20).map((t,i)=>([0,6,10,15].includes(i)?'<small>'+({0:'تقویم',6:'منابع',10:'پروژه',15:'جلسات'})[i]+'</small>':'')+'<button data-page="'+i+'" '+(scene===i?'aria-current="page"':'')+'>'+t+'</button>').join('');
 let h='';
 if(!can()&&![0,1,2,3,4].includes(scene))h='برای این نما دسترسی ندارید.';
 else switch(scene){
 case 0:h=box(row(field('birth','تولد شمسی','1390/1/1'),button('age','سن در روز مبنا'),pick('zone','منطقهٔ نمایش',['Asia/Tehran','UTC','Europe/Berlin','Asia/Dubai'],d.zone||0),'<output id="localTime"></output>'))+box(row(field('jump','تاریخ شمسی',jal(selected)),button('jumpBtn','نمایش'),pick('repeat','تکرار',['ماهانه','هفتگی','سالانه','آخرین روز کاری','روز کاری'],d.repeat),pick('short','ماه کوتاه',['آخرین روز','رد کردن'],+(p.short==='skip')))+row(...recur(p,selected,['month','week','year','last','work'][d.repeat],5).map(n=>box(dayText(n)+'<br><bdi>'+iso(n)+'</bdi>'))))+box('<label>بازخوانی یک رویداد UTC از ICS<input id="import" type="file" accept=".ics"></label><p id="imported"></p>');break;
 case 1:h=month();break;
 case 4:{
  const [year]=parts(selected),count=[1,3,7,5,0,0,0,30,7,7,7,7,7,0,0][mode];
  const choices=['روز','سه روز','هفته','هفتهٔ کاری','ماه','فصل','سال','دستور کار','خط زمان','زمان منابع','ماتریس افراد','شیفت','آزاد','تراکم','کوچک'];
  h=row(pick('mode','نمای تقویم',choices,mode),mode===4||mode===14?'':button('today','روز مبنا'),go(1));
  if(mode===4||mode===14){h+='<div class="'+(mode===14?'mini':'')+'">'+month()+'</div>';break}
  if(!count){
   const initial=mode===5?Math.floor((parts(selected)[1]-1)/3)*3:0;
   h+='<div class="grid">'+months.slice(initial,mode===5?initial+3:12).map((m,i)=>{
    const start=civil(year,i+1+initial,1),len=lengthOf(year,i+1+initial);
    return box('<h2>'+m+' '+fa(year)+'</h2><div class="heat">'+Array.from({length:len},(_,j)=>{
     const n=start+j,num=eventsOn(n).length;
     return '<button data-day="'+n+'" aria-label="'+dateLine(n)+' • '+fa(num)+' رویداد" class="level'+Math.min(num,3)+'">'+fa(j+1)+'</button>';
    }).join('')+'</div>');
   }).join('')+'</div>';break;
  }
  const first=[2,3].includes(mode)?Math.max(low,selected-weekday(selected)):selected;
  h+=Array.from({length:Math.min(count,high-first+1)},(_,i)=>{
   const n=first+i;if(mode===3&&!work(p,n))return '';
   const ev=d.events.filter(x=>x.start<(n+1)*1440&&x.end>n*1440).sort((a,b)=>a.start-b.start);
   const item=e=>esc(e.private&&!can()?'مشغول':e.title)+' • '+time(e.start)+' – '+time(e.end);
   let body=eventsOn(n).map(([v,c,z])=>'<p class="'+c+'">'+esc(v)+' '+z+'</p>').join('');
   if(mode===8)body=ev.map(e=>'<p>'+item(e)+'</p>').join('');
   if(mode===9||mode===10)body=(mode===9?p.rooms:teams).map((s,k)=>'<p>'+s+' • '+(ev.filter(e=>mode===9?e.room===k:e.people.includes(k)).map(item).join('، ')||'آزاد')+'</p>').join('');
   if(mode===11)body=ev.filter(e=>e.title.startsWith('شیفت')).map(item).join('، ');
   if(mode===12)body=fa(slots(p,d.events,n,d.people,d.duration).length)+' گزینهٔ رزرو';
   return box((n===selected?'<h3 aria-current="date">روز انتخابی • ':'<h3>')+dateLine(n)+'</h3>'+(body||'—'));
  }).join('');break;
 }
 case 2:{const [s,e]=d.range;let n=0,hours=0;for(let i=s;i<=e;i++){if(work(p,i))n++;hours+=work(p,i)}
 h=box(row(field('from','از',jal(s)),field('to','تا',jal(e)),button('range','محاسبه','key'))+'با احتساب ابتدا و انتها • '+fa(n)+' روز کاری • '+fa(hours)+' ساعت');break}
 case 3:{const f=period(selected,p.fiscal);h=box(row(field('jump','تاریخ',jal(selected)),button('jumpBtn','نمایش'),pick('fiscal','شروع سال مالی',months,p.fiscal-1))+'سال مالی '+fa(f.year)+' • فصل '+fa(f.quarter)+' • دورهٔ '+fa(f.month))+box('سررسید سه روز کاری بعد • '+(addWork(p,selected,3)?dayText(addWork(p,selected,3)):'خارج از محدوده'));break}
 case 5:h=Array.from({length:Math.min(7,high-selected+1)},(_,i)=>box('<h2>'+dateLine(selected+i)+'</h2>'+eventsOn(selected+i).map(([v,c,z])=>'<p class="'+c+'">'+esc(v)+' • '+z+'</p>').join(''))).join('');break;
 case 6:h=box(row(pick('staff','عضو',teams),field('in','ورود','22:00','time'),field('out','خروج','06:00','time'),button('shift','افزودن شیفت'))+d.shifts.map(x=>'<p>'+x+'</p>').join(''));break;
 case 7:case 8:case 9:h=planner();break;
 case 10:case 11:case 12:case 13:case 14:h=taskView();break;
 case 15:case 16:case 17:case 18:h=meeting();break;
 case 19:h='<div class="grid">'+[['کارهای باز',d.tasks.filter(t=>t.state!==2).length],['تکمیل',d.tasks.filter(t=>t.state===2).length],['ساعت واقعی',d.tasks.reduce((n,t)=>n+t.actual,0)],['رویدادها',d.events.length],['مصوبات',Number(!!d.approved)],['بایگانی',Number(!!d.archived)]].map(([t,n])=>box(t+'<h2>'+fa(n)+'</h2>')).join('')+'</div>'+go(13);break;
 case 20:h=flow();break;
 }
 $('view').innerHTML=h;clock();
 if($('localTime')){
  const instant=(base*1440+1190)*60000;
  $('localTime').textContent='زمان نمونه '+new Intl.DateTimeFormat('fa-IR-u-ca-persian',{dateStyle:'short',timeStyle:'short',timeZone:$('zone').value}).format(instant);
 }
}
function navigate(i){scene=i;say('');draw();$('title').focus()}
for(const k of ['org','branch','role'])$(k).onchange=()=>{epoch++;selected=base;navigate(1)};
$('skin').onchange=()=>document.body.className=['','compact','stream','studio'][$('skin').selectedIndex];
function select(n,focus=true){
 if(n==null||n<low||n>high)return say('تاریخ معتبر بین ۱۳۹۰ و ۱۴۲۰ وارد کنید.');
 selected=n;if(scene===4&&[5,6,13].includes(mode))mode=0;say(dateLine(n));draw();if(focus)$('view').querySelector('[data-day="'+n+'"]')?.focus();
}
$('view').onkeydown=e=>{
 if(!e.target.dataset.day)return;
 const n=+e.target.dataset.day;
 const v={ArrowRight:n-1,ArrowLeft:n+1,ArrowDown:n+7,ArrowUp:n-7,Home:n-weekday(n),End:n+6-weekday(n),PageDown:monthAt(n,1),PageUp:monthAt(n,-1)};
 if(Object.hasOwn(v,e.key)){e.preventDefault();select(v[e.key])}
};
$('view').onchange=async({target:t})=>{
 const d=db(),i=t.selectedIndex,guard=epoch;
 if(t.id==='import'&&t.files.length){
  const file=t.files[0],x=file.size<65536?readEvent(await file.text()):null;
  if(guard!==epoch||!$('imported'))return;
  $('imported').textContent=!x?'رویداد پشتیبانی نمی‌شود':d.imports.has(x.uid)?'رویداد تکراری':x.summary+' • '+new Date(x.start).toISOString();
  if(x&&can()&&!d.imports.has(x.uid)){
   const zone=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
   const convert=t=>{const a=Object.fromEntries(zone.formatToParts(t).map(k=>[k.type,+k.value]));return Date.UTC(a.year,a.month-1,a.day,a.hour,a.minute)/60000};
   const start=convert(x.start),end=convert(x.end);
   if(start>=low*1440&&end<=(high+1)*1440&&end>start){
    d.imports.add(x.uid);
    if(!d.events.some(e=>e.start===start&&e.end===end))d.events.push({title:x.summary.slice(0,100),start,end,people:[],private:true});
   }
  }return;
 }
 if(t.id==='zone')d.zone=i;
 else if(t.id==='mode')mode=i;
 else if(t.id==='layer')d.layer=i;
 else if(t.id==='repeat')d.repeat=i;
 else if(t.id==='short')d.p.short=i?'skip':'clamp';
 else if(t.id==='fiscal')d.p.fiscal=i+1;
 else if(t.id==='duration')d.duration=[30,60,90][i];
 else if(t.id==='buffer')d.p.buffer=i*15;
 else if(t.dataset.person!=null){const k=+t.dataset.person;d.people=t.checked?[...d.people,k]:d.people.filter(x=>x!==k)}
 else return;
 draw();if(t.id)$(t.id)?.focus();else document.querySelector('[data-person="'+t.dataset.person+'"]')?.focus();
};
$('view').ondragstart=e=>{const a=e.target.closest('[data-id]');if(a)e.dataTransfer.setData('text/plain',a.dataset.id)};
$('view').ondragover=e=>e.preventDefault();
$('view').ondrop=e=>{
 e.preventDefault();if(!can()||scene!==11)return;
 const lane=e.target.closest('[data-lane]');if(!lane)return;
 const t=db().tasks.find(x=>x.id===+e.dataTransfer.getData('text/plain'));
 if(!moveTask(db(),t,+lane.dataset.lane))say('پیش‌نیاز یا سقف کار هم‌زمان را بررسی کنید.');draw();broadcast();
};
document.onclick=async({target})=>{
 const t=target.closest('button');if(!t)return;
 const d=db(),guard=epoch;
 if(t.dataset.page!=null)return navigate(+t.dataset.page);
 if(t.dataset.day)return select(+t.dataset.day);
 if(t.id==='today')return select(base);
 if(t.id==='age'){const birth=parseDay($('birth').value);return say(!birth||birth>base?'تولد نامعتبر است':fa(ageOn(birth,base))+' سال کامل')}
 if(t.id==='prev'||t.id==='next')return select(monthAt(selected,t.id==='next'?1:-1));
 if(t.id==='jumpBtn'){
  const input=digits($('jump').value).trim(),m=input.match(/^(\d{1,3}) روز (کاری )?دیگر$/);
  const n=m?(m[2]?addWork(d.p,base,+m[1]):base+Number(m[1])):input==='اول ماه بعد'?monthAt(civil(...parts(base).slice(0,2),1),1):input==='آخر سال'?civil(parts(base)[0],12,lengthOf(parts(base)[0],12)):parseDay(input);
  return select(n);
 }
 if(t.id==='range'){
  const a=parseDay($('from').value),z=parseDay($('to').value);if(!a||!z||a>z)return say('بازه نامعتبر است');d.range=[a,z];say('بازه به‌روز شد');draw();return;
 }
 if(!can())return;
 const op=t.dataset.op,k=+t.dataset.i,task=d.tasks.find(x=>x.id===k);
 say('');
 if(op==='reserve'){
  const [start,room]=t.dataset.i.split('-').map(Number);
  const x=slots(d.p,d.events,selected,d.people,d.duration).find(x=>x.start===start&&x.room===room);
  if(!reserve(d,x))return say('منبع آزاد نیست یا اعضا مشخص نشده‌اند.');
  say('رزرو محلی ثبت شد');
 }
 if(op==='forward'||op==='back')if(!moveTask(d,task,task.state+(op==='forward'?1:-1)))return say('محدوده، پیش‌نیاز یا ظرفیت ستون را بررسی کنید.');
 if(op==='hour')task.actual++;
 if(op==='later'||op==='earlier'){
  const n=task.start+(op==='later'?1:-1);if(n<low||n+task.days-1>high)return say('خارج از بازه');task.start=n;
 }
 if(op==='attend'){d.attendance[k]=!d.attendance[k];d.votes[k]=0}
 if(op==='yes'||op==='no'){if(!d.attendance[k])return say('عضو غایب است');d.votes[k]=op==='yes'?1:2}
 switch(t.id){
 case 'holiday':if(d.p.closed.has(selected))d.p.closed.delete(selected);else d.p.closed.add(selected);break;
 case 'shift':{
  const a=$('in').valueAsNumber/60000,z=$('out').valueAsNumber/60000,k=$('staff').selectedIndex;
  if(!Number.isFinite(a+z)||a===z)return say('بازهٔ شیفت نامعتبر است');
  const start=selected*1440+a,end=selected*1440+z+(z<a?1440:0),x={start,end,people:[k],title:'شیفت '+teams[k]};
  if(conflicts(d.events,x).length)return say('شیفت متداخل است');
  d.events.push(x);d.shifts.push(x.title+' • '+dayText(selected)+' • '+fa((end-start)/60)+' ساعت');break}
 case 'add':{
  const invalid=(id,msg)=>{$(id).focus();say(msg)};
  const v=$('task').value.trim(),parent=$('parent').selectedIndex;
  if(!v)return invalid('task','عنوان لازم است');
  const start=parseDay($('taskStart').value),end=parseDay($('taskEnd').value),deadline=parseDay($('deadline').value);
  if(start==null)return invalid('taskStart','تاریخ شروع معتبر وارد کنید');
  if(end==null||end<start)return invalid('taskEnd','پایان برنامه باید در روز شروع یا پس از آن باشد');
  if(deadline==null)return invalid('deadline','مهلت نهایی معتبر وارد کنید');
  addTask(d,v,$('owner').selectedIndex,start,parent?[parent]:[],end,deadline);break}
 case 'plan':{
  const due=parseDay($('due').value),x=slots(d.p,d.events,selected,d.people,d.duration)[0];
  if(!due||due<(d.meet?Math.floor(d.meet.start/1440):selected)||!$('decision').value.trim()||!$('agenda').value.trim())return say('عنوان و مهلت را بررسی کنید');
  if(!d.meet&&!book(d,x))return say('زمان آزاد یا عضو لازم است');
  d.due=due;d.owner=$('who').selectedIndex;d.agenda=$('agenda').value;d.decision=$('decision').value;d.type=$('type').selectedIndex;d.meet.title=meetingTypes[d.type];return navigate(16)}
 case 'timer':if(d.startTime)stopTimer(d);else d.startTime=Date.now();break;
 case 'approve':if(!passed(d))return say('حد نصاب تأمین نشده است');stopTimer(d);d.approved=true;return navigate(17);
 case 'convert':if(!convert(d))return say('تأیید لازم است');say('وظیفهٔ مصوبه در پروژه ثبت شد');break;
 case 'remind':d.notifications.push('پیگیری مصوبه • '+teams[d.owner]);break;
 case 'print':return window.print();
 case 'ics':return download(new Blob([ics(d.meet)],{type:'text/calendar'}),'committee.ics');
 case 'xlsx':{const file=await excel(d);if(guard===epoch&&can())download(file,'actions.xlsx');return}
 case 'step':return step();
 }
 draw();broadcast();if(t.id)$(t.id)?.focus();else if(op)document.querySelector('[data-op="'+op+'"][data-i="'+t.dataset.i+'"]')?.focus();
};
draw();
