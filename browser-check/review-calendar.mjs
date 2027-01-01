import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const path=n=>fileURLToPath(new URL('../docs/calendar-review/'+n,import.meta.url));
const lab=n=>new URL('../skills/rtl-vibe-ui/examples/'+n,import.meta.url);
const years=JSON.parse((await readFile(path('dotnet.json'),'utf8')).replace(/^\uFEFF/,''));
const browser=await chromium.launch(process.env.CI ? {} : {channel:'chrome'});
try{
 const ctx=await browser.newContext({locale:'fa-IR',hasTouch:true,viewport:{width:1360,height:960}});
 const errors=[];
 await ctx.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
 ctx.on('page',x=>x.on('pageerror',e=>errors.push(e.message)));
 const p=await ctx.newPage(),snap=n=>p.screenshot({path:path(n+'.png'),fullPage:true});
 // Serve the previous ES module fixture from disk via a Playwright-only route.
 await p.route('http://localhost:9876/**',async r=>{
  const n=new URL(r.request().url()).pathname.slice(1);
  if(!/^[a-z0-9._/-]+$/.test(n)||n.includes('..'))return r.abort();
  const file=new URL('../skills/rtl-vibe-ui/'+n,import.meta.url);
  await r.fulfill({path:fileURLToPath(file),contentType:n.endsWith('mjs')?'application/javascript':undefined});
 });
 await p.goto('http://localhost:9876/examples/recovery-lab.html');await p.click('#open-calendar',{timeout:5000});await p.waitForSelector('dialog[open]',{timeout:3000});await snap('before');
 await p.goto(lab('calendar-lab.html').href);await p.evaluate(()=>document.fonts.ready);await snap('after');
 console.log('days',await p.evaluate(years=>{
 const ok=(i,v)=>{if(!v)throw Error('case '+i)};
 let days=0;
 for(const y of years){
  ok(1,iso(civil(y.year,1,1))===y.iso);ok(2,y.leap===(lengthOf(y.year,12)===30));
  let n=Date.parse(y.iso)/DAY;
  y.months.forEach((len,m)=>{
   ok(3,lengthOf(y.year,m+1)===len);
   for(let i=1;i<=len;i++,n++,days++){
    ok(4,civil(y.year,m+1,i)===n);ok(5,parts(n).join('/')===[y.year,m+1,i].join('/'));ok(6,parseDay(jal(n))===n);
   }
  });
 }
 ok(7,civil(1404,12,30)===null);ok(8,civil(1403,12,30)+1===civil(1404,1,1));
 ok(9,civil(1405,6,31)+1===civil(1405,7,1));ok(10,civil(1405,7,31)===null);
 ok(11,monthAt(civil(1404,12,29),1)===civil(1405,1,29));ok(12,parseDay('1389/01/01')===null&&parseDay('1421/01/01')===null);
 ok(13,parseDay('۱۴۰۵/۰۲/۱۵')===base);ok(14,parseDay('١۴۰5-۲-15')===base);
 ok(15,parseDay('14050215')===base);ok(16,parseDay('05/2/15')===null&&parseDay('1405/2-15')===null);
 ok(17,parseDay('فردا')===base+1);
 ok('calendar-04',parseDay('۱۴۰۵۰۲۱۵')===base);
 navigate(0);
 for(const zone of ['UTC','Asia/Tehran']){
  $('zone').value=zone;$('zone').dispatchEvent(new Event('change',{bubbles:true}));
  const expected=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{dateStyle:'short',timeStyle:'short',timeZone:zone}).format(Date.UTC(2026,4,5,19,50));
  ok('calendar-09',$('localTime').textContent.endsWith(expected));
 }
 navigate(2);$('from').value='1405/02/18';$('to').value='1405/02/15';$('range').click();ok(18,$('status').textContent.includes('نامعتبر'));
 $('to').value='1405/02/20';$('range').click();ok(19,db().range[1]===base+5);
 ok(20,period(civil(1405,1,1),4).year===1404&&period(base).quarter===1);
 $('from').value=$('to').value='۱۴۰۵/۰۲/۱۵';$('range').click();
 ok('calendar-05',db().range.every(day=>day===base)&&$('view').innerText.includes('۱ روز کاری'));
 ok('calendar-08',period(base,4).quarter===4);
 const h=policyFor();ok(21,weekday(base)===3&&work(h,base)===8);ok(22,work(h,base+2)===4);ok(23,!work(h,base+3));
 h.closed.add(base+4);ok(24,addWork(h,base+2,1)===base+6);ok(25,addWork(h,base+6,-1)===base+2);ok(26,addWork(h,high,1)===null);
 const n=civil(1405,6,31);
 ok(27,recur(h,n,'month',2)[1]===civil(1405,7,30));h.short='skip';ok(28,recur(h,n,'month',2).length===1);
 ok(29,recur(h,civil(1403,12,30),'year',2).length===1);ok(30,recur(h,n,'week',3,new Set([n+7])).join()===[n,n+14].join());
 ok(31,recur(h,n,'last',1)[0]<=n&&work(h,recur(h,n,'last',1)[0]));
 ok(32,stamp(base*1440+600)==='20260505T063000Z');ok(33,stamp(base*1440+1439,'UTC')==='20260505T235900Z');
 const e={start:base*1440+1439,end:base*1440+1500,room:1,people:[1]};
 ok(34,readEvent(ics(e)).end-readEvent(ics(e)).start===61*60000&&!readEvent('bad'));
 ok(35,!overlap(e,{start:e.end,end:e.end+5}));ok(36,overlap(e,{start:e.end,end:e.end+5},5));
 ok(37,conflicts([e],{...e,people:[2]}).length===1);ok(38,conflicts([e],{...e,room:0}).length===1);
 const d=make(),options=slots(d.p,d.events,base,[0,1,2],60);
 ok('calendar-06',!slots(d.p,[],base+3,[0],60).length);
 ok('calendar-14',options.every(s=>s.end-s.start===60&&s.people.join()==='0,1,2'&&
  !d.events.some(v=>v.start<s.end&&v.end>s.start&&(v.room===s.room||v.people.some(person=>s.people.includes(person))))));
 const conflictCase=make();
 conflictCase.events=[e];
 ok('calendar-13',!reserve(conflictCase,{...e,room:0})&&!reserve(conflictCase,{...e,people:[2]})&&conflictCase.events.length===1);
 ok(39,options.length&&!options.some(x=>x.start===base*1440+600));ok(40,!slots(d.p,[],base,Array(11).fill(0),30).length);
 ok(41,reserve(d,options[0])&&!reserve(d,options[0]));
 const booked=d.events.at(-1);
 ok('calendar-16',booked.room===options[0].room&&booked.start===options[0].start&&booked.end-booked.start===60);
 const nextSlots=slots(d.p,d.events,base,[0,1,2],60);
 ok('calendar-15',nextSlots.length>0&&!nextSlots.some(s=>s.start===booked.start&&s.room===booked.room));
 navigate(6);$('shift').click();ok(42,db().events.at(-1).end-db().events.at(-1).start===480);$('shift').click();ok(42,db().shifts.length===1);
 ok('calendar-17',db().events.at(-1).end===(selected+1)*1440+360);
 ok('calendar-23',!moveTask(d,d.tasks[2],2)&&d.tasks[2].state===0);
 ok(43,!moveTask(d,d.tasks[2],1));ok(44,moveTask(d,d.tasks[1],2)&&moveTask(d,d.tasks[2],1));d.p.quota=1;
 const t=addTask(d,'نمونه',0,base);ok(45,!moveTask(d,t,1));
 ok(46,critical(d.tasks).cost===11);let cycle=false;try{critical([{id:1,dep:[1]}])}catch{cycle=true}ok(47,cycle);
 navigate(10);$('task').value='پژوهش';$('owner').selectedIndex=1;
 $('taskEnd').value=jal(base-1);$('add').click();
 ok('calendar-20-range',db().tasks.length===5&&document.activeElement===$('taskEnd'));
 $('taskEnd').value=jal(base+1);$('deadline').value='۱۴۰۴/۱۲/۳۰';$('add').click();
 ok('calendar-20-invalid',db().tasks.length===5&&document.activeElement===$('deadline'));
 $('deadline').value=dayText(base+2);$('add').click();ok(48,db().tasks.at(-1).name==='پژوهش');
 const created=db().tasks.at(-1);
 ok('calendar-20',created.owner===1&&created.start===base&&created.days===2&&created.deadline===base+2&&
  document.querySelector('[data-id="6"]').innerText.includes('مهلت نهایی '+dayText(base+2)));
 navigate(12);document.querySelector('[data-op=later][data-i="6"]').click();ok(49,eventsOn(base+1).some(x=>x[0]==='پژوهش'));
 const gantt=()=>document.querySelector('[data-op=later][data-i="6"]').closest('.gantt').innerText;
 ok('calendar-22-end',gantt().includes('پایان برنامه '+dayText(base+2))&&!gantt().includes('پس از مهلت'));
 document.querySelector('[data-op=later][data-i="6"]').click();
 ok('calendar-22-late',created.deadline===base+2&&gantt().includes('پایان برنامه '+dayText(base+3))&&
  gantt().includes('مهلت نهایی '+dayText(base+2))&&gantt().includes('پس از مهلت'));
 document.querySelector('[data-op=earlier][data-i="6"]').click();
 navigate(11);document.querySelector('[data-op=hour][data-i="1"]').click();ok(50,db().tasks[0].actual===1);
 ok('calendar-22',created.start===base+1&&created.deadline===base+2&&
  document.querySelector('[data-id="6"]').innerText.includes('مهلت نهایی '+dayText(base+2))&&!ganttWarning());
 function ganttWarning(){return document.querySelector('[data-id="6"]').innerText.includes('پس از مهلت')}
 const taskButton=op=>document.querySelector('[data-op='+op+'][data-i="6"]').click();
 taskButton('forward');ok('calendar-12-button',db().tasks[5].state===1);taskButton('back');
 const transfer=new DataTransfer();
 document.querySelector('[data-id="6"]').dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:transfer}));
 document.querySelector('[data-lane="1"]').dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer:transfer}));
 ok('calendar-12-drop',db().tasks[5].state===1&&document.querySelector('[data-lane="1"] [data-id="6"]'));
 navigate(15);$('agenda').value='بررسی بودجه';$('plan').click();ok(51,scene===16&&db().meet);
 ok('calendar-29',$('view').innerText.includes('بررسی بودجه'));
 $('timer').click();ok(52,db().startTime>0);$('timer').click();
 const stopped=db().elapsed;
 const now=Date.now;
 try{
  Date.now=()=>now()+5000;clock();
  ok('calendar-31',!db().startTime&&db().elapsed===stopped&&$('clock').innerText===fa(Math.floor(stopped/1000))+' ثانیه');
 }finally{Date.now=now}
 $('approve').click();ok(53,!db().approved);
 const vote=i=>document.querySelector('[data-op=yes][data-i="'+i+'"]').click();
 vote(2);ok(54,db().votes[2]===0);vote(0);vote(1);ok(55,passed(db()));
 const attendance=()=>document.querySelector('[data-op=attend][data-i="1"]').click();
 attendance();$('approve').click();ok('calendar-30',!passed(db())&&!db().approved);
 attendance();vote(1);
 $('approve').click();ok(56,db().approved&&scene===17);
 ok('calendar-33',$('print')&&$('paper').innerText.includes('بررسی بودجه'));
 navigate(15);ok('calendar-34',!$('agenda')&&!$('plan')&&db().agenda==='بررسی بودجه');
 navigate(18);$('convert').click();$('convert').click();ok(57,db().tasks.length===7);
 const actionId=db().action.id;
 $('remind').click();ok(58,db().notifications.length===1);
 ok('calendar-36',db().action.id===actionId&&db().tasks.filter(t=>t.id===actionId&&t.name===db().decision).length===1);
 ok('calendar-37',$('view').innerText.includes('پیگیری مصوبه • '+teams[db().owner]));
 const set=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 set('role',1);ok(59,!$('view').textContent.includes('قرار شخصی')&&$('view').textContent.includes('مشغول'));navigate(17);ok(60,!$('xlsx')&&!$('paper').textContent);
 ok('calendar-33-limited',!$('print'));
 set('role',0);set('org',1);ok(61,!db().approved);set('branch',1);ok(62,scope()==='1-1'&&!db().action);
 return days;
 },years));
 await p.reload();await p.click('[data-page="20"]');
 const tabs=[];
 for(const n of ['communication','archive','dashboard']){
  const q=await ctx.newPage();await q.goto(await p.locator('a[href^="'+n+'-lab"]').evaluate(a=>a.href));tabs.push(q);
 }
 for(let i=0;i<25;i++)await p.click('#step',{timeout:3000});
 assert.deepEqual(await p.evaluate(()=>[db().step,db().action.state,!!db().archived,db().collision>0]),[25,2,true,true]);
 await snap('flow');
 await tabs[0].waitForFunction(()=>store().items.filter(x=>x.title.includes('گاهیار')||x.title.includes('مصوبهٔ خرید')).length===2,null,{timeout:3500});
 await tabs[1].waitForFunction(()=>db().files.some(f=>f.type===14),null,{timeout:3500});
 await tabs[2].waitForFunction(()=>document.querySelector('main').textContent.includes('25 از ۲۵'),null,{timeout:3500});
 for(const q of tabs)await q.close();
 console.log('1-64 passed');
 await p.evaluate(()=>navigate(17));
 for(const [id,n] of [['xlsx','actions.xlsx'],['ics','committee.ics']]){
  const dl=p.waitForEvent('download',{timeout:6000});await p.click('#'+id);await (await dl).saveAs(path(n));
 }
 await p.pdf({path:path('minutes.pdf'),preferCSSPageSize:true,printBackground:true});
 await p.evaluate(()=>navigate(0));await p.setInputFiles('#import',path('committee.ics'));await p.waitForFunction(()=>$('imported').textContent.includes('خرید'),null,{timeout:3000});
 for(const [i,n] of ['month','gantt','board','meeting'].entries()){
  await p.selectOption('#skin',{index:i});await p.evaluate(i=>navigate([1,12,11,17][i]),i);await snap(n);
 }
 await p.selectOption('#skin',{index:0});
 await p.evaluate(()=>navigate(1));await p.focus('.day[aria-pressed=true]');await p.keyboard.press('ArrowLeft');assert.equal(await p.evaluate(()=>selected),await p.evaluate(()=>base+1));
 await p.keyboard.press('Home');assert.equal(await p.evaluate(()=>weekday(selected)),0);
 await p.keyboard.press('End');assert.equal(await p.evaluate(()=>weekday(selected)),6);
 await p.keyboard.press('PageDown');assert.equal(await p.evaluate(()=>parts(selected)[1]),3);
 await p.addScriptTag({url:new URL('node_modules/axe-core/axe.min.js',import.meta.url).href});
 const issues=await p.evaluate(async()=>{
  const result=[];
  for(let i=0;i<=20;i++){
   navigate(i);const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
   for(const v of r.violations)result.push([i,v.id,v.nodes[0].target]);
  }
  return result;
 });
 console.log('axe',issues);
 for(const width of [320,375,640,1024,1360]){
  await p.setViewportSize({width,height:900});
  await p.evaluate(()=>{selected=base;for(let i=20;i>=0;i--){navigate(i);if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+scene+' '+innerWidth)}navigate(1)});
  if(width===375){await p.tap('.day:nth-of-type(16)');assert.equal(await p.evaluate(()=>selected-base),1);await snap('mobile')}
 }
 assert.deepEqual(issues,[]);assert.deepEqual(errors,[]);console.log('65-70 passed');
 await p.evaluate(()=>{
  const birth=civil(1390,2,15);
  if(ageOn(birth,base)!==15||ageOn(birth,base-1)!==14)throw Error('age');
  const date=iso(base);navigate(0);
  for(const zone of [1,2,3,0]){$('zone').selectedIndex=zone;$('zone').dispatchEvent(new Event('change',{bubbles:true}));if(iso(base)!==date||!$('localTime').textContent)throw Error('zone')}
  const allDay={start:base*1440,end:(base+1)*1440};
  if(overlap(allDay,{start:allDay.end,end:allDay.end+1})||!overlap(allDay,{start:allDay.end-1,end:allDay.end+1}))throw Error('all-day');
  for(const [d,w] of [[3,2],[12,4],[15,0],[18,3],[19,4],[20,5]])if(weekday(civil(1405,1,d))!==w)throw Error('Farvardin');
  if(addWork(policyFor(),base+2,1)!==base+4||addWork(policyFor(),base+4,1)!==base+6)throw Error('holiday');
  if(monthAt(civil(1405,6,31),2)!==civil(1405,8,30))throw Error('month end');
 });
 for(const width of [320,1360]){
  await p.setViewportSize({width,height:900});await p.evaluate(()=>{navigate(4);for(let i=0;i<15;i++){mode=i;draw();if(document.documentElement.scrollWidth>innerWidth||!$('view').textContent)throw Error('mode '+i)}mode=6;draw()});
 }
 await snap('year');
 const perf=await p.evaluate(()=>{
 const rows=[];
 function bench(task,n,fn){
  const times=[];
  for(let i=0;i<3;i++){const t=performance.now();if(!fn())throw Error(task);times.push(+(performance.now()-t).toFixed(2))}
  rows.push({task,n,median:times.sort((a,b)=>a-b)[1],max:times[2]});
 }
 const dates=Array.from({length:100000},(_,i)=>low+i%(high-low+1)),labels=dates.map(x=>fa(jal(x))),d=make();
 bench('roundtrip',100000,()=>dates.every(n=>civil(...parts(n))===n));
 bench('validation',100000,()=>labels.every((s,i)=>parseDay(s)===dates[i]));
 bench('business',10000,()=>dates.slice(0,10000).every(n=>addWork(d.p,n,10)>n));
 bench('recurrence',100000,()=>{let sum=0;for(let i=0;i<1000;i++)sum+=recur(d.p,base,'month',100).length;return sum===100000});
 const events=Array.from({length:100000},(_,i)=>({title:'فعالیت '+i,start:(base+i%365)*1440+600,end:(base+i%365)*1440+660,room:i%500,people:[i%500]}));
 selected=base;db().events=events.slice(0,1000);
 bench('month',1000,()=>{navigate(1);return $('view').offsetHeight});
 const fixture=events.slice(0,10000);
 function show(html){$('view').innerHTML=html;return $('view').offsetHeight}
 bench('year counts',10000,()=>{const a=Array(365).fill(0);for(const x of fixture)a[Math.floor(x.start/1440)-base]++;return show(a.map((n,i)=>'<span>'+dayText(base+i)+' • '+fa(n)+'</span> ').join(''))});
 bench('filter',100000,()=>events.filter(x=>x.start<(base+30)*1440).length);
 bench('overlap',100000,()=>conflicts(events,events[0]).length);
 const people=Array.from({length:500},(_,i)=>i),policy=policyFor();policy.capacity=[500,500];
 bench('availability',500,()=>slots(policy,events.slice(0,500),base,people,60).length);
 bench('shifts',1000,()=>Array.from({length:1000},(_,i)=>Array.from({length:7},(_,k)=>work(d.p,base+k)?(i+k)%3:-1)).length);
 bench('rooms',500,()=>{const rooms=Array.from({length:500},()=>[]);for(const x of fixture)rooms[x.room].push(x);return rooms.every(x=>x.length===20)});
 const tasks=Array.from({length:100000},(_,i)=>({...d.tasks[i%5],id:i+1,dep:[]}));
 bench('task filter',100000,()=>tasks.filter(x=>x.state===0).length);
 const lot=tasks.slice(0,10000);
 bench('board first 30 per lane',10000,()=>show(states.map((s,k)=>box(s+lot.filter(t=>t.state===k).slice(0,30).map(t=>box(t.name)).join(''))).join('')));
 bench('gantt first 60',10000,()=>show(lot.filter(t=>t.start>=base-4).slice(0,60).map(t=>'<div class="track">'+t.name+'<div class="bar" style="width:'+t.days+'%"></div></div>').join('')));
 const graph=Array.from({length:10005},(_,i)=>({id:i,days:1,dep:i<5?[]:[0,1,2,3,4]}));
 bench('dependency edges',50000,()=>critical(graph).cost===2);
 bench('capacity',5000,()=>{const totals=new Uint32Array(5000);for(const t of tasks)totals[t.id%5000]+=t.hours;return totals.every(x=>x>0)});
 bench('resolutions',100000,()=>tasks.filter(t=>t.start<base&&t.state!==2).length);
 const records=Array.from({length:500000},(_,i)=>tasks[i%tasks.length]);
 bench('aggregate',500000,()=>records.reduce((a,x)=>a+x.actual+x.hours,0)>0);
 return rows;
 });
 console.table(perf);await writeFile(path('performance.json'),JSON.stringify({chrome:browser.version(),perf},null,2));
}finally{await browser.close()}
