'use strict';
// Local fixtures only. No transport, real credentials or signatures.
const roles=['مدیر واحد','متقاضی','کارشناس مالی','تدارکات','دبیر','مدیرعامل','جانشین','ناظر'];
const staff=['سارا','مینا','علی','رضا','مریم','نیما','لیلا','کاوه'];
const labels=['بررسی مدیر','اصلاح','بررسی موازی','کمیته','تصمیم نهایی','پایان','رد شده','توقف'];
const types='نامهٔ وارده|نامهٔ صادره|نامهٔ داخلی|بخشنامه|دستورالعمل|ابلاغیه|یادداشت|گزارش|صورت‌جلسه|استعلام|دعوت‌نامه|معرفی‌نامه|درخواست|پاسخ استعلام|اخطاریه|گواهی|حکم|اعلام نتیجه|محرمانه|پیگیری'.split('|');
const policy={prefix:'د',limit:220000000,hours:8,parallel:[2,3],closed:new Set([base+1]),assignable:[0,2,3,4,5],roles,quorum:2};
const fa=x=>String(x).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[+c]),money=x=>x.toLocaleString('fa-IR')+' تومان';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fold=s=>digits(s).replaceAll('ي','ی').replaceAll('ك','ک').replace(/[‌\s]/g,'').toLowerCase();
function plan(){
 return {version:1,rules:[10000000,50000000,150000000],nodes:['ثبت','مدیر واحد','مالی و تدارکات','کمیته','مدیرعامل','پایان'],edges:[[0,1],[1,2],[2,3],[3,4],[4,5]]};
}
function issues(p){
 const errors=[],n=p.nodes.length;
 if(p.rules.length!==3||p.rules.some((v,i)=>!Number.isSafeInteger(v)||v<1||i&&v<=p.rules[i-1]))errors.push('مرز مبلغ تکراری یا نامرتب');
 if(n<2||p.nodes[0]!=='ثبت'||p.nodes[n-1]!=='پایان')errors.push('شروع یا پایان نامعتبر');
 if(p.nodes.some(v=>!v.trim()))errors.push('مرحلهٔ بدون عنوان');
 const adj=Array.from({length:n},()=>[]),incoming=Array(n).fill(0);
 for(const [a,b] of p.edges){
  if(!adj[a]||!adj[b]||!Number.isInteger(a)||!Number.isInteger(b)){errors.push('اتصال نامعتبر');continue}
  adj[a].push(b);incoming[b]++;
 }
 if(n===6&&[0,1,2,3,4].some(i=>!adj[i].includes(i+1)))errors.push('اتصال اصلی ناقص است');
 if(n===6&&p.edges.some(([a,b])=>b!==a+1))errors.push('اتصال خارج از مسیر نمونه');
 const queue=[],seen=new Set();
 for(let i=0;i<n;i++){if(!incoming[i])queue.push(i);if(i&&!incoming[i])errors.push('مرحلهٔ دورافتاده');if(i<n-1&&!adj[i].length)errors.push('بدون خروجی')}
 for(const i of queue){seen.add(i);for(const j of adj[i])if(!--incoming[j])queue.push(j)}
 if(seen.size<n)errors.push('حلقهٔ بدون خروج');
 return [...new Set(errors)];
}
function pathFor(p,value){
 const [a,b,c]=p.rules;
 return [0,1,...(value>a?[2]:[]),...(value>c?[3]:[]),...(value>b?[4]:[]),5];
}
function dueAt(start,hours,p){
 let day=start,m=p.open,left=hours*60;
 for(let i=0;i<366;i++,day++){
  const h=work(p,day);if(!h)continue;
  if(left<=h*60)return day*1440+m+left;
  left-=h*60;
 }
 throw RangeError('مهلت خارج از محدوده');
}
// The remaining SLA is measured by the same shifts used at creation.
function shiftWindow(p,day){
 const start=day*1440+p.open;
 return [start,start+work(p,day)*60];
}
function afterPause(p,paused,resumed,due){
 if(due<=paused)return due; // a breach stays a breach
 let remaining=0;
 for(let day=Math.floor(paused/1440);day<=Math.floor(due/1440);day++){
  const [a,b]=shiftWindow(p,day);
  remaining+=Math.max(0,Math.min(due,b)-Math.max(paused,a));
 }
 for(let day=Math.floor(resumed/1440);day<=Math.floor(resumed/1440)+366;day++){
  const [a,b]=shiftWindow(p,day),start=Math.max(a,resumed);
  if(start>=b)continue;
  if(remaining<=b-start)return start+remaining;
  remaining-=b-start;
 }
 throw RangeError('مهلت خارج از محدوده');
}
function sample(){
 const p=policyFor();p.closed=new Set(policy.closed);
 const entries=['خرید تجهیزات اداری','تمدید قرارداد پشتیبانی','پرداخت صورت‌وضعیت','مرخصی استحقاقی','تأمین اقلام انبار','گزارش مغایرت مالی','درخواست مأموریت','استعلام قیمت تجهیزات','تغییر سطح دسترسی','بررسی نامهٔ محرمانه'];
 const purposes=['جایگزینی رایانه‌های فرسوده','ادامهٔ خدمات پشتیبانی','تسویهٔ کار انجام‌شده','استفاده از ماندهٔ مرخصی','جبران کسری موجودی','تطبیق ماندهٔ حساب','بازدید از شعبه','مقایسهٔ پیشنهادها','تغییر وظایف شغلی','پاسخ به مکاتبهٔ محرمانه'];
 const items=entries.map((name,i)=>({id:125+i,name,purpose:purposes[i],value:[185,90,120,0,45,20,5,85,0,10][i]*1000000,unit:['فناوری اطلاعات','حقوقی','مالی','منابع انسانی','انبار'][i%5],state:[0,0,2,1,0,7,5,4,0,0][i],owner:[0,0,2,1,null,2,0,5,0,5][i],private:i===9,creator:1,version:1,form:1,plan:plan(),votes:[],log:[],read:[],stars:[],urgent:i<2,files:3,created:base*1440+480,due:i===1?base*1440+540:dueAt(base,policy.hours+i,p)}));
 return {items,p,clock:base*1440+600,delegate:null,disabled:[],commands:new Map(),published:plan(),draft:plan(),letters:[],serial:0,log:[],stage:0,notices:[],letter:{to:'مدیریت محترم شرکت نقش آبی',title:'سفارش تجهیزات اداری',body:'با سلام و احترام\nلطفاً شرایط تحویل تجهیزات اداری به مبلغ {مبلغ} تومان را تا {مهلت} اعلام کنید.',type:1,sign:0,revision:1},lines:[{name:'رایانه',count:4,price:40000000},{name:'نمایشگر',count:5,price:5000000}]};
}
const total=d=>d.lines.reduce((a,x)=>a+x.count*x.price,0);
const delegated=(d,u)=>u===6&&d.delegate>d.clock&&!d.disabled.includes(0);
const access=(d,x,u)=>!!x&&Number.isInteger(u)&&!!roles[u]&&!d.disabled.includes(u)&&(!x.private||u===5);
const pending=x=>![5,6].includes(x.state);
const eligible=(d,x,u)=>access(d,x,u)&&pending(x)&&x.state!==7&&u!==x.creator&&
 (x.state===2?policy.parallel.includes(u)&&!x.votes.includes(u):x.owner===u||x.owner===0&&delegated(d,u));
function trace(d,x,u,action){
 const entry={id:x.id,action,actor:u,state:x.state,time:d.clock,rev:x.form,version:++x.version};
 x.log.push(entry);d.log.push(entry);
}
function command(d,id,u,version,op,arg='',key=id+'/'+u+'/'+version+'/'+op){
 const x=d.items.find(t=>t.id===id);
 if(!access(d,x,u))return 'دسترسی ندارید';
 const signature=JSON.stringify([id,u,version,op,arg]);
 if(d.commands.has(key))return d.commands.get(key)===signature?'تکراری':'شناسهٔ ناسازگار';
 if(x.version!==version)return 'نسخه تغییر کرده است';
 if(!pending(x))return 'درخواست بسته است';
 let event=op;
 if(op==='take'){
  if(x.owner!=null||!policy.assignable.includes(u)||x.state!==0)return 'قابل دریافت نیست';x.owner=u;
 }else if(op==='fix'){
  if(x.state!==1||x.creator!==u||!Number.isSafeInteger(arg)||arg<0)return 'اصلاح مجاز نیست';
  x.before=x.value;x.value=arg;x.form++;x.state=0;x.owner=0;x.votes=[];x.signed=false;
  if(x===d.items[0]){
   d.lines=d.lines.filter(v=>!v.adjustment);
   const difference=arg-total(d);
   if(difference)d.lines.push({name:'تعدیل مبلغ درخواست',count:1,price:difference,adjustment:true});
   revokeDraft(d);
  }
 }else if(op==='withdraw'){
  if(u!==x.creator||x.state!==0)return 'بازپس‌گیری مجاز نیست';x.state=1;x.owner=u;
 }else if(op==='resume'){
  if(x.state!==7||u!==0)return 'ادامه مجاز نیست';x.state=x.prior??0;x.due=afterPause(d.p,x.pause??d.clock,d.clock,x.due);x.owner=x.priorOwner??0;
 }else{
  if(!eligible(d,x,u))return 'اختیار معتبر نیست';
  if(op==='approve'){
   if(!x.files)return 'مدارک ناقص است';
   const path=pathFor(x.plan,x.value);
   if(x.state===0){x.state=path.includes(2)?2:5;x.owner=x.state===2?2:null}
   else if(x.state===2){
    if(u===2&&x.value>policy.limit)return 'بودجه کافی نیست';
    x.votes.push(u);if(x.votes.length>=policy.quorum){x.state=path.includes(3)?3:path.includes(4)?4:5;x.owner=x.state===3?4:x.state===4?5:null}
    else x.owner=policy.parallel.find(i=>!x.votes.includes(i));
   }else if(x.state===3){x.state=4;x.owner=5}
   else if(x.state===4){x.state=5;x.owner=null}
   else return 'مسیر نامعتبر';
  }else if(['reject','return'].includes(op)){
   if(!String(arg).trim())return 'دلیل لازم است';
   x.reason=arg;x.state=op==='return'?1:6;x.owner=op==='return'?x.creator:null;event+=' • '+arg;
  }else if(op==='assign'){
   if(!policy.assignable.includes(arg)||d.disabled.includes(arg)||x.state!==0||arg===x.creator)return 'گیرنده معتبر نیست';
   x.owner=arg;event+=' • '+roles[arg];
  }else if(op==='pause'){x.prior=x.state;x.priorOwner=x.owner;x.state=7;x.pause=d.clock}
  else return 'اقدام ناشناخته';
 }
 if(!pending(x))x.finished=d.clock;
 trace(d,x,u,event);d.commands.set(key,signature);return 'ثبت شد';
}
function rank(d,x){return Number(x.due<=d.clock)*1000+Number(x.urgent)*100+Number(x.files<1)*20-(x.due-d.clock)/1440}
function advance(d,min){
 d.clock+=min;
 for(const x of d.items)if(pending(x)&&x.state!==7&&x.due<=d.clock&&!x.escalated){
  x.escalated=true;d.notices.push('پیگیری مدیر • '+x.id);
 }
}
function revisionKey(d,l){
 const x=d.items[0];
 return JSON.stringify([x.id,x.form,x.value,x.plan.version,d.lines,l.revision,l.type,l.to,l.title,renderText(d,l.body)]);
}
function revokeDraft(d){
 if(!d.letter.number){d.letter.sign=0;delete d.letter.approvedKey}
}
function endorse(d){
 const l=d.letter;
 if(l.number||d.items[0].value!==total(d))return false;
 const key=revisionKey(d,l);
 if(l.approvedKey!==key)revokeDraft(d);
 l.approvedKey=key;l.sign=Math.min(2,l.sign+1);return true;
}
function number(d,l){
 if(l!==d.letter||l.number||l.sign!==2)return false;
 if(l.approvedKey!==revisionKey(d,l)||d.items[0].value!==total(d)){revokeDraft(d);return false}
 l.lines=structuredClone(d.lines);
 delete l.approvedKey;
 l.body=renderText(d,l.body);
 l.number=policy.prefix+'/'+parts(base)[0]+'/'+String(++d.serial).padStart(4,'0');
 d.letters.push(structuredClone(l));return true;
}
function replaceLetter(d,data){
 const l=d.letter;if(l.number)return false;
 Object.assign(l,data);l.revision++;revokeDraft(d);return true;
}
function renderText(d,body){
 const dict={'مهلت':fa(jal(addWork(d.p,base,3))),'شماره':d.letter.number||'۱۲۵','موضوع':d.letter.title,'نام':d.letter.to,'مبلغ':d.items[0].value.toLocaleString('fa-IR')};
 return body.replace(/\{([^{}]+)\}/g,(s,k)=>Object.hasOwn(dict,k)?dict[k]:s);
}
function paragraphs(d){
 const l=d.letter;
 return ['دبیرخانه • نسخهٔ آزمایشی', 'شماره '+(l.number||'پیش‌نویس')+'     تاریخ '+fa(jal(base))+'     پیوست ۳ برگ',l.to,'موضوع • '+l.title,...renderText(d,l.body).split('\n'),'با احترام','واحد تدارکات • '+fa(l.sign)+' تأیید نمایشی','رونوشت • واحد مالی جهت اطلاع','فاقد اعتبار اداری و مالی'];
}
async function word(d){
 const {file,finish}=officePackage(),ns='http://schemas.openxmlformats.org/';
 await file('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 await file('_rels/.rels','<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+ns+'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 const ps=paragraphs(d).map((s,i)=>'<w:p><w:pPr><w:bidi/><w:spacing w:after="240"/><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:cs="Vazirmatn"/>'+(i===0||i===3?'<w:b/><w:bCs/>':'')+'<w:szCs w:val="26"/><w:rtl/><w:lang w:bidi="fa-IR"/></w:rPr><w:t xml:space="preserve">'+esc(s).replace(/[\x00-\x08\x0b-\x1f]/g,'')+'</w:t></w:r></w:p>').join('');
 await file('word/document.xml','<w:document xmlns:w="'+ns+'wordprocessingml/2006/main"><w:body>'+ps+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:bidi/></w:sectPr></w:body></w:document>');
 return finish('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
