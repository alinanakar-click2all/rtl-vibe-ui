'use strict';
const $=id=>document.getElementById(id);
const pages='کارتابل شخصی|میزکار سه‌ستونه|تصمیم مدیر|صف مشترک|سمت‌های من|نمای همراه|رهگیری|ارجاع|گردش تأیید|تصمیم موازی|ماتریس تأیید|جانشینی|فرایندساز|طراح قوانین|شبیه‌ساز|دبیرخانه|نامه‌ساز|پاراف|امضا|زنجیرهٔ نامه|مهلت کاری|فرایندهای فعال|حسابرسی|گلوگاه‌ها|داشبورد|سازمان'.split('|');
const skins=['','dense','focus','route','phone'];
const choices='جدول|فهرست|سه‌ستونه|دوستونه|کارت|مدیریتی|تمرکز|کانبان|خط زمان|تقویم|اولویت|واحد|جانشینی|موبایل|داشبورد'.split('|');
const folders=['همه','اقدام من','خوانده‌نشده','معوق','نشان‌شده','بدون مسئول','اصلاح','مختومه'];
const kind={approve:'تأیید',reject:'رد',return:'برگشت',fix:'اصلاح',take:'دریافت',assign:'ارجاع',pause:'توقف',resume:'ادامه',withdraw:'بازپس‌گیری'};
const button=(id,t,c='')=>'<button id="'+id+'" class="'+c+'">'+t+'</button>';
const act=(a,id,t)=>'<button data-op="'+a+'" data-id="'+id+'">'+t+'</button>';
const go=i=>'<button data-page="'+i+'">'+pages[i]+'</button>';
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',box=t=>'<article>'+t+'</article>';
const field=(id,t,v='')=>'<label>'+t+'<input id="'+id+'" maxlength="120" value="'+esc(v)+'"></label>';
const pick=(id,t,a,i=0)=>'<label>'+t+'<select id="'+id+'">'+a.map((v,k)=>'<option '+(i===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
const scope=()=>[$('org').selectedIndex,$('branch').selectedIndex].join('-'),user=()=>$('role').selectedIndex;
$('role').innerHTML=roles.map((t,i)=>'<option>'+staff[i]+' • '+t+'</option>').join('');
const erp=location.search.includes('erp=1'),stores=new Map(),marked=new Set();
let scene=erp?25:1,view=2,folder=0,id=125,q='',epoch=0,online=true,cat=0,selected=0;
function db(){if(!stores.has(scope()))stores.set(scope(),sample());return stores.get(scope())}
const visible=()=>db().items.filter(x=>access(db(),x,user()));
const current=()=>visible().find(x=>x.id===id);
const say=t=>$('status').textContent=t;
const officeStamp=t=>fa(jal(Math.floor(t/1440))+' • '+pad(Math.floor(t%1440/60))+':'+pad(t%60));
function list(k=folder){
 const d=db(),u=user(),needle=fold(q);
 const a=visible().filter(x=>(scene!==21||pending(x))&&fold(x.name+x.id+x.unit).includes(needle)&&
 [true,eligible(d,x,u),!x.read.includes(u),pending(x)&&x.state!==7&&x.due<=d.clock,x.stars.includes(u),x.owner==null&&pending(x),x.state===1,!pending(x)][k]);
 if(view===10)a.sort((x,y)=>rank(d,y)-rank(d,x));
 if(view===9||view===8)a.sort((x,y)=>x.due-y.due);
 if(view===11)a.sort((x,y)=>x.unit.localeCompare(y.unit,'fa'));
 return view===12?a.filter(x=>delegated(d,u)&&x.owner===0):a;
}
function advice(x){
 if(!pending(x))return 'نتیجه ثبت شده است';
 if(x.state===7)return 'تعیین تکلیف توقف';
 if(x.state===1)return 'اصلاح درخواست';
 if(x.owner==null)return 'دریافت از صف مشترک';
 if(!eligible(db(),x,user()))return 'در انتظار '+roles[x.owner];
 if(x.files<1)return 'تکمیل مدارک';
 return x.due<=db().clock?'مهلت گذشته است • بررسی فوری':x.before!=null?'مقایسهٔ اصلاحات':'بررسی و تصمیم';
}
function historyRows(x){
 return x.log.map(e=>'<p>'+fa(e.version)+' • '+roles[e.actor]+' • '+esc(kind[e.action]||e.action)+' • '+officeStamp(e.time)+'</p>').join('');
}
function tracking(x){
 if(!x)return box('پرونده‌ای در دسترس نیست.');
 const path=pathFor(x.plan,x.value);
 const owners=[roles[x.creator],roles[0],policy.parallel.map(i=>roles[i]).join(' و '),roles[4],roles[5]];
 const steps=path.map((i,k)=>{
  const title=esc(x.plan.nodes[i]),next=path[k+1];
  if(i===5)return '<li>'+title+' • بسته شدن پرونده</li>';
  const handoff=next===5?'پایان فرایند':'تحویل به '+owners[next];
  const owner=x.plan.nodes[i]===owners[i]?'':' • مسئول '+owners[i];
  return '<li><b>'+title+'</b>'+owner+(i===2?' • پس از '+fa(policy.quorum)+' رأی':'')+' • '+handoff+'</li>';
 }).join('');
 return '<h2>'+esc(x.name)+' • '+fa(x.id)+'</h2>'+
 box('<section id="forecast"><h3>مسیر پیش‌بینی‌شده بر پایهٔ مبلغ</h3><ol>'+steps+'</ol></section>')+
 box('<section id="history"><h3>سابقهٔ ثبت‌شدهٔ همین پرونده</h3>'+(historyRows(x)||'هنوز تصمیمی ثبت نشده است.')+'</section>')+
 advice(x)+row(go(1),go(22));
}
function detail(x){
 const d=db(),u=user(),can=eligible(d,x,u);
 const candidates=policy.assignable.filter(i=>i!==u&&i!==x.creator&&access(d,x,i)).map(i=>({i,n:visible().filter(t=>pending(t)&&t.owner===i).length})).sort((a,b)=>a.n-b.n);
 const best=candidates[0];
 const trail=historyRows(x);
 return '<div class="line"><small>درخواست '+fa(x.id)+' / ویرایش '+fa(x.form)+'</small>'+button('star',x.stars.includes(u)?'حذف نشان شخصی':'☆ نشان شخصی')+'</div><h2>'+esc(x.name)+'</h2><p>'+esc(x.unit)+' • فرستنده '+staff[x.creator]+'</p><p>علت درخواست • '+esc(x.purpose||'ثبت نشده')+'</p><div class="amount">'+money(x.value)+'</div>'+
 (x.before!=null?'<p>مبلغ قبلی <del>'+money(x.before)+'</del></p>':'')+
 '<dl><dt>مسئول</dt><dd>'+(roles[x.owner]||'—')+'</dd><dt>آخرین مهلت</dt><dd>'+officeStamp(x.due)+'</dd><dt>مدارک</dt><dd>'+fa(x.files)+' پیوست نمونه</dd><dt>وضعیت</dt><dd>'+labels[x.state]+'</dd></dl>'+
 '<p class="hint">'+advice(x)+'</p>'+(x.reason?'<p>دلیل تصمیم • '+esc(x.reason)+'</p>':'')+
 (x.state===2?'<p>آرای ثبت‌شده '+fa(x.votes.length)+' از '+fa(policy.quorum)+'</p>':'')+
 (can?field('reason','دلیل رد یا اصلاح')+row(button('approve','تأیید','key'),button('return','اصلاح'),button('reject','رد'),button('pause','توقف'))+
 (x.state===0?(best?'<small>پیشنهاد بر پایهٔ صف قابل مشاهده • '+roles[best.i]+' با '+fa(best.n)+' مورد باز</small>':'')+row(pick('dest','مقصد',policy.assignable.map(i=>roles[i])),button('assign','ارجاع')):''):'')+
 (x.owner==null&&x.state===0&&policy.assignable.includes(u)?button('take','دریافت از صف','key'):'')+
 (x.state===7&&u===0?button('resume','ادامهٔ فرایند'):'')+
 (x.creator===u&&x.state===1?row(field('revised','مبلغ اصلاحی',x.value),button('fix','ارسال مجدد')):'')+
 (x.creator===u&&x.state===0?button('withdraw','بازپس‌گیری'):'')+
 row(button('next','پروندهٔ بعدی'),go(6),go(22))+'<details><summary>سوابق تصمیم</summary>'+ (trail||'هنوز تصمیمی ثبت نشده است.')+'</details>';
}
function viewScope(index){
 return '<p id="viewScope">'+choices[index]+' • '+esc($('org').value)+' / '+esc($('branch').value)+' • '+roles[user()]+'</p>';
}
function inbox(){
 const d=db(),a=list(),x=a.find(t=>t.id===id)||a[0];id=x?.id;
 const card=t=>'<div class="ticket '+(t===x?'active':'')+'"><input type="checkbox" aria-label="انتخاب '+fa(t.id)+'" data-check="'+t.id+'" '+(marked.has(t.id)?'checked':'')+'><button data-op="open" data-id="'+t.id+'"><small>'+fa(t.id)+' • '+t.unit+' '+(t.urgent?'• فوری':'')+'</small><b>'+t.name+'</b><span>'+labels[t.state]+' • '+(view===9?officeStamp(t.due):money(t.value))+'</span></button></div>';
 const key=t=>view===9?fa(jal(Math.floor(t.due/1440))):t.unit;
 const groups=[9,11].includes(view)?[...new Set(a.map(key))].map(k=>box('<b>'+k+'</b>'+a.filter(t=>key(t)===k).map(card).join(''))).join(''):view===7?labels.map((s,i)=>a.some(t=>t.state===i)?box('<b>'+s+'</b>'+a.filter(t=>t.state===i).map(card).join('')):'').join(''):a.map(card).join('');
 return row('<input type="search" id="search" aria-label="جست‌وجو" placeholder="شماره، عنوان یا واحد" value="'+esc(q)+'">',pick('viewType','نما',choices,view),pick('folder','پوشه',folders,folder),button('batch','خواندن انتخاب‌ها'),button('net',online?'قطع ارتباط':'اتصال'))+
 '<div class="desk v'+view+'"><aside>'+folders.map((t,i)=>act('folder',i,t+' • '+fa(list(i).length))).join('')+'</aside><div class="tickets">'+(groups||'موردی پیدا نشد')+'</div><article id="detail">'+(x?detail(x):'پوشه یا جست‌وجو را تغییر دهید.')+'</article></div>';
}
function routing(){
 const d=db(),p=d.draft,a=issues(p),hit=pathFor(p,d.items[0].value);
 return row(go(12),go(13),go(14),button('json','دریافت تعریف'))+
 box('<small>پیش‌نویس • نسخهٔ جاری '+fa(d.published.version)+'</small><div class="graph">'+p.nodes.map((s,i)=>'<button data-op="node" data-id="'+i+'" class="'+(selected===i?'key':hit.includes(i)?'pass':'')+'">'+fa(i+1)+' • '+esc(s)+'</button>').join('<span>←</span>')+'</div>'+
 row(field('nodeTitle','عنوان مرحله',p.nodes[selected]),button('rename','تغییر عنوان'),button('cycle','افزودن حلقهٔ آزمایشی'),button('undo','بازنشانی پیش‌نویس'))+
 row(pick('origin','از',p.nodes.map(esc)),pick('end','به',p.nodes.map(esc),1),button('toggleEdge','افزودن / حذف اتصال'))+
 '<p>اتصال‌ها <bdi dir="ltr">'+p.edges.map(([a,b])=>(a+1)+' → '+(b+1)).join(' , ')+'</bdi></p>')+
 box('<h2>اثر تغییر قواعد</h2>'+fa(visible().filter(t=>pending(t)&&String(pathFor(t.plan,t.value))!==String(pathFor(p,t.value))).length)+' مسیر باز با قواعد جدید تغییر می‌کند. پرونده‌های جاری روی نسخهٔ قبلی می‌مانند.')+
 box('<h2>مرزهای تصمیم به تومان</h2>'+row(...p.rules.map((v,i)=>field('r'+i,['موازی','مدیرعامل','کمیته'][i],v)),button('rules','اعمال مرزها'))+
 (a.length?'<p role="alert">'+a.join('، ')+'</p>':'قواعد مرتب و مسیر بدون حلقه')+row(field('amount','مبلغ شبیه‌سازی',d.items[0].value),button('simulate','شبیه‌سازی','key'),button('publish','انتشار آزمایشی'))+'<div id="route">'+hit.map(i=>esc(p.nodes[i])).join(' ← ')+'</div>');
}
function letter(d){return '<div class="letter">'+paragraphs(d).map((s,i)=>i===0?'<h2>'+esc(s)+'</h2>':'<p>'+esc(s)+'</p>').join('')+'</div>'}
function correspondence(){
 const d=db(),l=d.letter;
 return row(go(15),go(16),go(17),go(18),go(19))+'<div class="cols">'+box(
 row(pick('type','نوع نامه',types,l.type),field('to','گیرنده',l.to),field('subject','موضوع',l.title))+
 row(pick('category','دسته',phrases.map(a=>a[0]),cat),pick('phrase','عبارت',phrases[cat].slice(1)),button('insert','افزودن'))+
 '<label>متن فارسی<textarea id="body" maxlength="1600">'+esc(l.body)+'</textarea></label>'+
 '<details><summary>ریز مبلغ همین نسخه</summary>'+(l.lines||d.lines).map(v=>'<p>'+esc(v.name)+' • '+money(v.count*v.price)+'</p>').join('')+'</details>'+
 row(button('edit','ذخیرهٔ متن','key'),button('sign','تأیید نمایشی'),button('register','شماره‌گذاری'),button('new','نامهٔ بعدی'))+
 row(pick('paraph','پاراف',phrases[10].slice(1)),pick('target','ارجاع به',roles),button('refer','ثبت ارجاع'))+
 '<details id="merge-preview"><summary>پیش‌نمایش گروهی متن ذخیره‌شده</summary>'+['واحد برنامه‌ریزی','واحد پشتیبانی','واحد مالی'].map(to=>'<p>'+to+' • '+esc(renderText({...d,letter:{...l,to}},l.body))+'</p>').join('')+'</details>'+
 d.letters.map(x=>'<p>'+esc(x.number)+' • '+esc(x.title)+' • '+esc(x.parent||'مستقل')+'</p>').join('')+
 (l.refs||[]).map(t=>'<p>'+esc(t)+'</p>').join(''))+
 '<div>'+letter(d)+row(button('print','چاپ یا PDF'),button('word','Word'),button('excel','Excel'),button('json','تعریف فرایند'))+'</div></div>';
}
const stages='ورود متقاضی|انتخاب محدوده|تشکیل پرونده|ثبت اقلام|پیوست پیش‌فاکتورها|کنترل مدارک|محاسبه جمع|مسیر پیشنهادی|ثبت و رهگیری|کارتابل مدیر|اعلان محلی|بررسی اولیه|بازگشت برای اصلاح|اصلاح مبلغ|مقایسهٔ دو نسخه|تأیید مدیر|شروع موازی|کنترل بودجه|تدارکات|کنترل شرط کمیته|برنامهٔ جلسه|ثبت مصوبه|تأیید نهایی|تهیه نامه|تأیید امضاکنندگان|ثبت دبیرخانه|پرداخت نمایشی|تهیه خروجی‌ها|بایگانی|خاتمه و گزارش'.split('|');
const modules=['motion','responsive','dashboard','forms','navigation','report','identity','communication','archive','calendar'];
const modTitles=['مدار','نقش','دیدبان','کاربرگ','راهبر','گزارشگر','هویت','پیام','بایگان','گاهیار'];
let token=crypto.randomUUID(),channel;
function connect(){
 channel?.close();token=crypto.randomUUID();
 if(typeof BroadcastChannel!=='undefined'){
  channel=new BroadcastChannel('ravand-'+token);
  channel.onmessage=e=>{if(e.data==='ready')sync()};
 }
}
function sync(){if(scope()==='0-0'&&user()===0)channel?.postMessage({stage:db().stage,committee:db().committee===true})}
connect();
function organization(){
 const d=db(),x=d.items[0];
 return row(go(1),go(16),go(24),button('reset','شروع نمونهٔ تازه'))+
 '<div class="cols">'+box('<h2>خرید • '+fa(x.id)+'</h2><p>'+money(x.value)+' • '+labels[x.state]+'</p><progress aria-label="گردش خرید" max="30" value="'+d.stage+'"></progress>'+
 row(fa(d.stage)+' از ۳۰',d.stage===30?go(16):button('step',stages[d.stage],'key'))+
 d.lines.map(v=>'<p>'+v.name+' • '+fa(v.count)+' × '+money(v.price)+'</p>').join('')+
 (d.stage>=8?'<p>'+pathFor(x.plan,x.value).map(i=>esc(x.plan.nodes[i])).join(' ← ')+'</p>':'')+
 (d.stage>=28?row(button('word','Word'),button('excel','Excel'),button('print','چاپ / PDF'),button('json','تعریف')):'')+
 d.log.slice(-5).reverse().map(e=>'<p>'+roles[e.actor]+' • '+esc(kind[e.action]||e.action)+'</p>').join(''))+box('<h2>فضای کار سازمان</h2><p>برای ارتباط محلی، پیام، بایگان، دیدبان و گاهیار را از اینجا در برگه‌های جدا باز کنید. محدودهٔ مشترک آفتاب / تهران است.</p><div class="modules">'+modules.map((m,i)=>'<a target="_blank" rel="noopener" href="'+m+'-lab.html?ravand='+token+'">'+modTitles[i]+'</a>').join('')+'</div><h3>رویدادها</h3>'+d.notices.map(s=>'<p>'+esc(s)+'</p>').join(''))+'</div>';
}
function runStage(){
 const d=db(),x=d.items[0],i=d.stage+1;
 if(user()!==0||!online||i>30)return say('مجوز و اتصال را بررسی کنید');
 function run(u,op,arg){const result=command(d,x.id,u,x.version,op,arg);if(result!=='ثبت شد')throw Error(result)}
 try{
  if(i===1&&x.version!==1)throw Error('برای اجرای مجدد از نمونهٔ تازه استفاده کنید');
  if(i===2)d.scope=scope();
  if(i===3)x.plan=structuredClone(d.published);
  if(i===4){
   if(d.letter.number)throw Error('برای تمرین از پروندهٔ تازه استفاده کنید');
   d.lines[1].price=8000000;x.value=total(d);revokeDraft(d);
  }
  if(i===5)x.files=3;
  if(i===6&&!x.files)throw Error('مدرک لازم است');
  if(i===7)x.value=total(d);
  if(i===9)x.tracking='P-00125';
  if(i===10)x.owner=0;
  if(i===11)d.notices.push('درخواست خرید به مدیر رسید');
  if(i===12)x.read.push(0);
  if(i===13)run(0,'return','اصلاح قیمت نمایشگر');
  if(i===14){d.lines[1].price=5000000;run(1,'fix',total(d))}
  if(i===15)d.notices.push(money(x.before)+' ← '+money(x.value));
  if(i===16)run(0,'approve');
  if(i===17&&x.state===2)d.notices.push('دو بررسی مستقل');
  if(i===18&&x.state===2)run(2,'approve');
  if(i===19&&x.state===2)run(3,'approve');
  if(i===20)d.committee=x.state===3;
  if(i===21&&d.committee)d.notices.push('جلسه '+fa(jal(addWork(d.p,base,2))));
  if(i===22&&d.committee)run(4,'approve');
  if(i===23&&x.state===4)run(5,'approve');
  if(i===24){if(x.state!==5)throw Error('تأییدها کامل نیست');if(d.letter.number)throw Error('نامهٔ بعدی را انتخاب کنید');replaceLetter(d,{title:'سفارش تجهیزات اداری',body:sample().letter.body.replace('لطفاً',d.committee?'پیرو مصوبهٔ کمیتهٔ خرید، لطفاً':'لطفاً')})}
  if(i===25){endorse(d);endorse(d)}
  if(i===26&&!number(d,d.letter))throw Error('ثبت شماره انجام نشد');
  if(i===27)d.payment=x.value;
  if(i===28)d.ready=true;
  if(i===29)d.archive=paragraphs(d);
  if(i===30)d.done=true;
  d.stage=i;sync();draw();$('step')?.focus();say(stages[i-1]);
 }catch(e){say(e.message)}
}

function metrics(a,d){
 const waiting=a.filter(pending),dur=a.filter(t=>t.finished).map(x=>x.finished-x.created).sort((a,b)=>a-b);
 const size=f=>a.filter(f).length;
 const first=a.filter(t=>t.log.length),closed=a.filter(t=>t.finished),minutes=first.reduce((s,t)=>s+t.log[0].time-t.created,0);
 const wait=waiting.reduce((s,t)=>s+d.clock-(t.log.at(-1)?.time??t.created),0);
 const age=waiting.reduce((s,t)=>Math.max(s,d.clock-t.created),0);
 const delta=size(t=>d.clock-t.created<1440)-size(t=>d.clock-t.created>=1440&&d.clock-t.created<2880);
 return [['ورودی',a.length],['تکمیل',size(x=>x.state===5)],['باز',waiting.length],['معوق',waiting.filter(x=>x.state!==7&&x.due<=d.clock).length],['میانگین دقیقه',dur.length?Math.round(dur.reduce((s,n)=>s+n,0)/dur.length):'—'],['میانهٔ پایین',dur[Math.floor((dur.length-1)/2)]??'—'],['صدک ۹۵',dur[Math.ceil(dur.length*.95)-1]??'—'],['انتظار باز • دقیقه',wait],['اولین اقدام • دقیقه',first.length?Math.round(minutes/first.length):'—'],['درصد در مهلت',closed.length?Math.round(100*closed.filter(x=>x.finished<=x.due).length/closed.length):'—'],['تأیید مدیر',size(x=>x.log.some(e=>e.action==='approve'&&e.actor===0))],['رد شده',size(x=>x.state===6)],['نیازمند اصلاح',size(x=>x.state===1)],['ارجاع',a.reduce((s,x)=>s+x.log.filter(e=>e.action.startsWith('assign')).length,0)],['صف مالی',size(x=>x.owner===2)],['منتظر کمیته',size(x=>x.state===3)],['بدون مسئول',waiting.filter(x=>x.owner==null).length],['نسخهٔ اصلاحی',size(x=>x.form>1)],['سن قدیمی‌ترین • دقیقه',age],['تغییر ورودی دو شبانه‌روز',delta]];
}
const restricted=i=>[10,12,13,14,25].includes(i)?user()!==0:i===11?![0,6].includes(user()):i>=15&&i<=19?![0,4].includes(user()):false;
function draw(){
 const d=db(),x=current()||visible()[0];$('brand').textContent=scene===25?'سازمان':'روند';$('title').textContent=pages[scene];
 $('nav').innerHTML=pages.slice(0,25).map((s,i)=>([0,6,12,15,20].includes(i)?'<small>'+({0:'کارتابل',6:'رسیدگی',12:'طراحی',15:'مکاتبه',20:'پایش'})[i]+'</small>':'')+'<button data-page="'+i+'" '+(scene===i?'aria-current="page"':'')+'>'+s+'</button>').join('');
 $('paper').innerHTML=[0,4].includes(user())?letter(d):'';
 let h='';
 if(restricted(scene))h='برای این نما دسترسی ندارید.';
 else if(scene===25)h=organization();
 else if(scene===11)h=box((user()===0?row(button('grant','تفویض ۱۲۰ دقیقه'),button('revoke','لغو جانشینی')):'')+(delegated(d,6)?'پایان اختیار '+officeStamp(d.delegate):'بدون جانشین فعال')+row(go(20)));
 else if([10,12,13,14].includes(scene))h=routing();
 else if(scene>=15&&scene<=19)h=correspondence();
 else if(scene===6)h=tracking(x);
 else if(scene===20)h=box('ساعت نمونه '+officeStamp(d.clock)+row(button('hour','یک ساعت جلو'),button('day','یک روز جلو'))+visible().filter(pending).map(x=>'<p>'+esc(x.name)+' • '+(x.state===7?'متوقف':officeStamp(x.due))+(x.escalated?' • ارجاع به مدیر':'')+'</p>').join(''));
 else if(scene===22)h=box(d.log.filter(e=>visible().some(x=>x.id===e.id)).map(e=>'<p>'+fa(e.id)+' • '+roles[e.actor]+' • '+esc(kind[e.action]||e.action)+' • ویرایش '+fa(e.rev)+' • '+officeStamp(e.time)+'</p>').join('')||'هنوز تصمیم ثبت نشده است.');
 else if(scene===23)h=box('<h2>زمان انتظار باز به دقیقه</h2>'+labels.map((s,i)=>{const a=visible().filter(t=>t.state===i&&pending(t)),sum=a.reduce((n,x)=>n+d.clock-(x.log.at(-1)?.time??x.created),0);return '<p>'+s+' • '+fa(sum)+'</p><progress aria-label="'+s+'" max="'+Math.max(1,(d.clock-base*1440)*d.items.length)+'" value="'+sum+'"></progress>'}).join(''));
 else if(scene===24||view===14&&scene<6)h=viewScope(14)+'<div class="cards">'+metrics(visible(),d).map(([k,v])=>box(k+'<h2>'+fa(v)+'</h2>')).join('')+'</div>';
 else h=viewScope(view)+inbox();
 $('view').innerHTML=h;
}
function nav(i){
 scene=i;folder=({0:1,3:5})[i]??0;view=({0:1,1:2,2:6,3:11,4:12,5:13})[i]??2;
 if(i===9)id=127;
 if(i===4&&user()!==6)view=1;
 marked.clear();q='';say('');draw();$('title').focus();
}
for(const k of ['role','org','branch'])$(k).onchange=()=>{epoch++;id=125;selected=0;online=true;nav(1)};
$('skin').onchange=()=>document.body.className=skins[$('skin').selectedIndex];
$('view').oninput=e=>{
 const t=e.target;
 if(t.id==='search'){const pos=t.selectionStart;q=t.value;draw();$('search').focus();$('search').setSelectionRange(pos,pos)}
 if(['body','subject','to'].includes(t.id)){
  const d=db();$('view').querySelector('.letter').outerHTML=letter({...d,letter:{...d.letter,body:$('body').value,title:$('subject').value,to:$('to').value}});
 }
};
$('view').onchange=({target:t})=>{
 if(t.dataset.check){const i=+t.dataset.check;if(t.checked)marked.add(i);else marked.delete(i);return}
 if(t.id==='category'){cat=t.selectedIndex;$('phrase').innerHTML=phrases[cat].slice(1).map(s=>'<option>'+esc(s)+'</option>').join('');return}
 if(t.id==='folder')folder=t.selectedIndex;else if(t.id==='viewType'){view=t.selectedIndex;if(view===14)return nav(24)}else return;
 draw();$(t.id)?.focus();
};
document.onkeydown=e=>{
 if(e.key==='/'&&$('search')&&!e.target.matches('input,textarea,select')){e.preventDefault();$('search').focus()}
 if(e.target.matches('[data-op=open]')&&['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();const a=[...document.querySelectorAll('[data-op=open]')];a[a.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)]?.click()
 }
};
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function excel(d){
 const lines=d.letter.number?d.letter.lines:d.lines;
 if(!d.letter.number&&total(d)!==d.items[0].value)throw Error('مبلغ و ریز اقلام همخوان نیستند');
 return workbook({title:'گردش خرید',columns:['کالا','تعداد','فی','مبلغ'],rows:lines.map(x=>[x.name,x.count,x.price,x.count*x.price]),sums:[3]})}
document.onclick=async({target})=>{
 const t=target.closest('button');if(!t)return;
 if(t.dataset.page!=null)return nav(+t.dataset.page);
 if(restricted(scene))return;
 const d=db(),x=current(),u=user(),op=t.dataset.op,k=+t.dataset.id,guard=epoch;
 say('');
 if(['sign','register','word','print','refer','insert'].includes(t.id)&&$('body')&&t.id!=='insert'){
  const l=d.letter;
  if($('body').value!==l.body||$('to').value!==l.to||$('subject').value!==l.title||$('type').selectedIndex!==l.type)return say('ابتدا متن تغییرکرده را ذخیره کنید');
 }
 if(op==='open'){id=k;if(!current().read.includes(u))current().read.push(u)}
 if(op==='node')selected=k;
 if(op==='folder')folder=k;
 if(Object.hasOwn(kind,t.id)){
  if(!online)return say('ارتباط قطع است. تصمیم ثبت نشد.');
  if(t.id==='approve'&&x.files<1)return say('مدارک ناقص است');
  if(t.id==='fix'&&!/^\d+$/.test(digits($('revised').value.trim())))return say('مبلغ معتبر وارد کنید');
  const arg=t.id==='assign'?policy.assignable[$('dest').selectedIndex]:t.id==='fix'?Number(digits($('revised').value)):$('reason')?.value||'';
  say(command(d,x.id,u,x.version,t.id,arg));
 }
 switch(t.id){
 case 'next':{const a=list();id=a[(a.indexOf(x)+1)%a.length].id;break}
 case 'net':online=!online;say(online?'ارتباط برقرار شد':'تصمیم‌گیری موقتاً غیرفعال است');break;
 case 'batch':{let n=0;for(const x of list())if(marked.has(x.id)){if(!x.read.includes(u))x.read.push(u);n++}say(fa(n)+' مورد • خارج از نتایج '+fa(marked.size-n));marked.clear();break}
 case 'star':x.stars=x.stars.includes(u)?x.stars.filter(i=>i!==u):[...x.stars,u];break;
 case 'grant':if(!u)d.delegate=d.clock+120;break;
 case 'revoke':if(!u)d.delegate=null;break;
 case 'hour':case 'day':if(!u)advance(d,t.id==='hour'?60:1440);break;
 case 'rules':d.draft.rules=[0,1,2].map(i=>Number(digits($('r'+i).value)));break;
 case 'rename':if(selected&&selected<5)d.draft.nodes[selected]=$('nodeTitle').value;else say('عنوان شروع و پایان ثابت است');break;
 case 'toggleEdge':{
  const a=$('origin').selectedIndex,b=$('end').selectedIndex;
  const i=d.draft.edges.findIndex(([x,y])=>x===a&&y===b);
  if(i<0)d.draft.edges.push([a,b]);else d.draft.edges.splice(i,1);break}
 case 'cycle':d.draft.edges.push([3,1]);break;
 case 'undo':d.draft=structuredClone(d.published);break;
 case 'simulate':{const n=Number(digits($('amount').value));if(issues(d.draft).length||!Number.isSafeInteger(n)||n<0)return say('قواعد یا مبلغ را بررسی کنید');$('route').textContent=pathFor(d.draft,n).map(i=>d.draft.nodes[i]).join(' ← ');return}
 case 'publish':if(issues(d.draft).length)return say('نسخه نامعتبر است');d.draft.version++;d.published=structuredClone(d.draft);say('نسخهٔ جدید برای درخواست‌های آینده ثبت شد');break;
 case 'insert':$('body').value+='\n'+$('phrase').value;$('body').dispatchEvent(new Event('input',{bubbles:true}));return;
 case 'edit':{
  const v={to:$('to').value.trim(),title:$('subject').value.trim(),body:$('body').value.trim(),type:$('type').selectedIndex};
  if(!v.to||!v.title||!v.body||/[{}]/.test(renderText(d,v.body)))return say('گیرنده، عنوان و متغیرها را بررسی کنید');
  if(!replaceLetter(d,v))return say('نامه ثبت شده است. نامهٔ بعدی را انتخاب کنید.');say('ذخیره شد و تأییدهای قبلی لغو شد');break}
 case 'refer':(d.letter.refs??=[]).push($('target').value+' • '+renderText(d,$('paraph').value));break;
 case 'sign':if(!endorse(d))say('نسخهٔ ثبت‌شده یا مبلغ نامعتبر است');break;
 case 'register':say(number(d,d.letter)?'شماره ثبت شد':'دو تأیید لازم است یا نامه قبلاً ثبت شده');break;
 case 'new':if(!d.letter.number)return say('ابتدا نامهٔ جاری را ثبت کنید');d.letter={...sample().letter,parent:d.letter.number};break;
 case 'step':return runStage();
 case 'reset':if(!confirm('داده‌های تمرینی این شعبه بازنشانی شود؟'))return;stores.set(scope(),sample());epoch++;connect();id=125;break;
 case 'print':return window.print();
 case 'json':return download(new Blob([JSON.stringify(d.published,null,2)],{type:'application/json'}),'purchase.json');
 case 'word':case 'excel':{const revision=revisionKey(d,d.letter);let f;try{f=await(t.id==='word'?word(d):excel(d))}catch(e){if(guard===epoch)say(e.message);return}if(guard===epoch&&revision===revisionKey(d,d.letter))download(f,t.id==='word'?'letter.docx':'purchase.xlsx');return}
 }
 draw();
 if(op==='open')document.querySelector('[data-op=open][data-id="'+id+'"]')?.focus();else if(t.id)$(t.id)?.focus();
};
draw();
