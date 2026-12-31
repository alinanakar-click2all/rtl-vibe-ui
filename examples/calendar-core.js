'use strict';
// Integer days are civil coordinates. Instants require a separate zone conversion.
const DAY=86400000, digits=s=>String(s).replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)%16),
 pad=n=>String(n).padStart(2,'0'),iso=n=>new Date(n*DAY).toISOString().slice(0,10);
const fmt=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
if(fmt.resolvedOptions().calendar!=='persian')throw Error('Persian calendar unavailable');
const starts=[];
for(let y=1390;y<=1421;y++){
 let n=Date.UTC(y+621,2,19)/DAY;
 for(let i=0;i<5;i++,n++){
  const p=fmt.formatToParts(n*DAY).filter(x=>['month','year','day'].includes(x.type));
  if(p.every(x=>Number(x.value)===(x.type==='year'?y:1))){starts.push(n);break}
 }
 if(starts.length!==y-1389)throw Error('Calendar origin');
}
const low=starts[0],high=starts.at(-1)-1;
function lengthOf(y,m){return m<=6?31:m<=11?30:starts[y-1389]-starts[y-1390]-336}
function civil(y,m,d){
 if(![y,m,d].every(Number.isInteger)||y<1390||y>1420||m<1||m>12||d<1||d>lengthOf(y,m))return null;
 return starts[y-1390]+(m-1)*30+Math.min(6,m-1)+d-1;
}
function parts(n){
 if(!Number.isInteger(n)||n<low||n>high)throw RangeError('1390–1420');
 let i=starts.findIndex(x=>x>n)-1,k=n-starts[i];
 return [1390+i,k<186?1+Math.floor(k/31):7+Math.floor((k-186)/30),1+(k<186?k%31:(k-186)%30)];
}
function jal(n){const [y,m,d]=parts(n);return y+'/'+pad(m)+'/'+pad(d)}
const weekday=n=>(n+5)%7,base=civil(1405,2,15);
function parseDay(input,today=base){
 const s=digits(input).trim();
 if(s==='امروز'||s==='فردا')return today+Number(s==='فردا')<=high?today+Number(s==='فردا'):null;
 const m=s.match(/^(\d{4})([/.-])(\d{1,2})\2(\d{1,2})$/)||s.match(/^(\d{4})()(\d{2})(\d{2})$/);
 return m?civil(+m[1],+m[3],+m[4]):null;
}
function monthAt(n,k,skip=false){
 const [y,m,d]=parts(n),i=m-1+k,Y=y+Math.floor(i/12),M=(i%12+12)%12+1;
 return civil(Y,M,skip?d:Math.min(d,lengthOf(Y,M)));
}
function policyFor(){
 return {hours:[8,8,8,8,8,4,0],closed:new Set([base-8,base+5]),open:8*60,step:30,buffer:0,rooms:['ارغوان','نارنج'],capacity:[6,10],quota:3,weekly:40,required:2,short:'clamp',fiscal:1};
}
const work=(p,n)=>p.closed.has(n)?0:p.hours[weekday(n)];
function addWork(p,n,k){
 if(!Number.isInteger(k))return null;
 const sign=Math.sign(k);
 while(k){n+=sign;if(n>high||n<low)return null;if(work(p,n))k-=sign}
 return n;
}
function period(n,start=1){
 const [y,m]=parts(n),offset=(m-start+12)%12;
 return {year:y-Number(m<start),quarter:1+Math.floor(offset/3),month:offset+1};
}
function recur(p,n,mode,count,except=new Set()){
 const a=[];
 for(let i=0;i<count;i++){
  let t=mode==='week'?n+i*7:mode==='work'?addWork(p,n,i):monthAt(n,i*(mode==='year'?12:1),p.short==='skip'&&mode!=='last');
  if(t==null||t>high)continue;
  if(mode==='last'){
   const [y,m]=parts(t);t=civil(y,m,lengthOf(y,m));
   while(t>=civil(y,m,1)&&!work(p,t))t--;
   if(t<civil(y,m,1))continue;
  }
  if(!except.has(t))a.push(t);
 }
 return a;
}
const overlap=(a,b,gap=0)=>a.start<b.end+gap&&b.start<a.end+gap;
function conflicts(events,x,gap=0){
 return events.filter(e=>overlap(e,x,gap)&&(e.room===x.room&&x.room!=null||e.people.some(k=>x.people.includes(k))));
}
function slots(p,events,n,people,duration){
 const out=[];
 if(duration<=0||p.step<=0)return out;
 for(let m=p.open;m+duration<=p.open+work(p,n)*60;m+=p.step){
  for(let room=0;room<p.rooms.length;room++){
   const start=n*1440+m,x={start,end:start+duration,people,room};
   if(p.capacity[room]>=people.length&&!conflicts(events,x,p.buffer).length)out.push(x);
  }
 }
 return out;
}
function critical(tasks){
 const lookup=new Map(tasks.map(t=>[t.id,t])),memo=new Map(),active=new Set();
 function visit(id){
  if(memo.has(id))return memo.get(id);
  if(active.has(id)||!lookup.has(id))throw Error('وابستگی نامعتبر');
  active.add(id);const t=lookup.get(id);
  let prev={cost:0,path:[]};
  for(const key of t.dep){const a=visit(key);if(a.cost>prev.cost)prev=a}
  const result={cost:prev.cost+t.days,path:[...prev.path,id]};active.delete(id);memo.set(id,result);return result;
 }
 return tasks.map(t=>visit(t.id)).reduce((a,b)=>a.cost>b.cost?a:b,{cost:0,path:[]});
}
function stamp(minute,zone='Asia/Tehran'){
 const df=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const local=t=>{const p=Object.fromEntries(df.formatToParts(t).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)};
 const target=minute*60000,guess=target+(target-local(target));
 if(local(guess)!==target)throw RangeError('زمان محلی نامعتبر');
 return new Date(guess).toISOString().replace(/[-:]/g,'').replace('.000','');
}
function ics(x){
 const key=x.uid??(x.id!=null?'event-'+encodeURIComponent(String(x.id))+'@example.invalid':(x.uid=crypto.randomUUID()+'@example.invalid'));
 if(/[\r\n]/.test(key))throw Error('شناسهٔ نامعتبر');
 const summary=(x.title||'کمیته خرید').replace(/([\\;,])/g,'\\$1').replace(/\r\n?|\n/g,'\\n');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gahyar//Local Demo//FA','BEGIN:VEVENT','UID:'+key,'DTSTAMP:20260401T000000Z','DTSTART:'+stamp(x.start),'DTEND:'+stamp(x.end),'SUMMARY:'+summary,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
function readEvent(s){
 const lines=s.replace(/\r?\n[ \t]/g,'').split(/\r?\n/);
 function value(k){const a=lines.filter(x=>x.startsWith(k+':'));return a.length===1?a[0].slice(k.length+1):''}
 function instant(k){const a=value(k).match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/);if(!a)return NaN;
 const t=Date.parse(a[1]+'-'+a[2]+'-'+a[3]+'T'+a[4]+':'+a[5]+':'+a[6]+'Z');
 return Number.isFinite(t)&&new Date(t).toISOString().replace(/[-:]/g,'').replace('.000','')===a[0]?t:NaN}
 const start=instant('DTSTART'),end=instant('DTEND');
 if(lines.filter(x=>x==='BEGIN:VEVENT').length!==1||!lines.includes('END:VEVENT')||!value('UID')||!(end>start)||lines.some(x=>x.startsWith('RRULE')))return null;
 return {start,end,uid:value('UID'),summary:value('SUMMARY')};
}
