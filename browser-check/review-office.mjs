import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const path=n=>fileURLToPath(new URL('../docs/office-review/'+n,import.meta.url));
const lab=n=>new URL('../skills/rtl-vibe-ui/examples/'+n+'.html',import.meta.url).href;
await mkdir(path(''),{recursive:true});
const browser=await chromium.launch(process.env.CI ? {} : {channel:'chrome'});
try{
 const ctx=await browser.newContext({locale:'fa-IR',hasTouch:true,viewport:{width:1360,height:940}});
 const errors=[];
 await ctx.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
 ctx.on('page',x=>x.on('pageerror',e=>errors.push(e.message)));
 const p=await ctx.newPage(),snap=n=>p.screenshot({path:path(n+'.png'),fullPage:true});
 await p.goto(lab('forms-lab'));await p.evaluate(()=>openForm(3));await p.evaluate(()=>document.fonts.ready);await snap('before');
 await p.goto(lab('office-lab'));await p.evaluate(()=>document.fonts.ready);await snap('after');
 for(const [i,n] of ['desk','registry','focus','builder','phone'].entries()){
  await p.selectOption('#skin',{index:i});await p.evaluate(i=>nav([1,15,2,12,5][i]),i);
  if(i===4)await p.setViewportSize({width:375,height:840});await snap(n);
 }
 await p.setViewportSize({width:1360,height:940});await p.reload();
 console.log(await p.evaluate(()=>{
 const ok=(i,v)=>{if(!v)throw Error('case '+i)};
 const click=id=>$(id).click(),change=(id,i)=>{$(id).selectedIndex=i;$(id).dispatchEvent(new Event('change',{bubbles:true}))};
 const d=db(),x=d.items[0];
 const selectTicket=n=>document.querySelector('[data-op=open][data-id="'+n+'"]').click();
 ok('office-07',eligible(d,x,user())&&advice(x)==='بررسی و تصمیم'&&advice(d.items[4])==='دریافت از صف مشترک'&&advice(d.items[6])==='نتیجه ثبت شده است');
 ok(1,list().length===9);q='۱۲۵';ok(2,list()[0]===x);q='تجهيزات';ok(3,list().length===2);q='';
 ok(4,list(1).length===3);click('star');ok(5,list(4)[0]===x);
 document.querySelector('[data-check="125"]').click();ok(6,marked.has(125));
 document.querySelector('[data-check="126"]').click();q='۱۲۵';draw();
 ok('office-09-before',!d.items[1].read.includes(0)&&marked.has(126)&&list().length===1);
 click('batch');ok(7,x.read.includes(0));ok('office-09',!d.items[1].read.includes(0));q='';draw();
 selectTicket(126);
 ok('office-01',$('detail').querySelector('h2').innerText===d.items[1].name&&$('detail').innerText.includes('۱۲۶'));
 selectTicket(125);
 click('next');ok(8,id===126);change('viewType',10);ok(9,list()[0].id===126);change('folder',5);ok(10,list()[0].owner===null);
 const cmd=(d,i,u,op,arg)=>command(d,125+i,u,d.items[i].version,op,arg)==='ثبت شد';
 const score=t=>(t.due<=d.clock?1000:0)+(t.urgent?100:0)+(t.files<1?20:0)-(t.due-d.clock)/1440;
 const ranked=list(0);
 ok('office-06',ranked.length>2&&ranked.every((t,i)=>rank(d,t)===score(t)&&(!i||score(ranked[i-1])>=score(t))));
 const race=sample();
 ok('office-04',cmd(race,4,0,'take')&&command(race,129,2,1,'take')==='نسخه تغییر کرده است'&&race.items[4].owner===0);
 ok(11,cmd(d,4,0,'take'));ok(12,!cmd(d,4,2,'take'));ok(13,cmd(d,4,0,'assign',2));ok(14,!cmd(d,4,0,'approve'));
 ok('office-13',d.items[4].owner===2);
 ok(15,!cmd(d,4,2,'assign',1));d.disabled=[3];ok(16,!cmd(d,4,2,'assign',3));d.disabled=[];
 ok(17,cmd(d,4,2,'pause'));ok(18,cmd(d,4,0,'resume')&&d.items[4].owner===2);
 ok(19,!cmd(d,0,0,'return',''));ok(20,cmd(d,0,0,'return','قیمت'));ok(21,!cmd(d,0,0,'fix',100));
 ok(22,cmd(d,0,1,'fix',180000000)&&x.before===185000000&&x.form===2);ok(23,cmd(d,0,0,'approve')&&x.state===2);
 ok(24,cmd(d,0,3,'approve')&&x.state===2);ok(25,!cmd(d,0,3,'approve'));ok(26,cmd(d,0,2,'approve')&&x.state===3);
 ok('office-24',x.votes.length===2&&x.owner===4);
 ok(27,cmd(d,0,4,'approve')&&x.state===4);ok(28,cmd(d,0,5,'approve')&&x.state===5);ok(29,!cmd(d,0,5,'approve'));
 ok(30,cmd(d,1,1,'withdraw')&&d.items[1].state===1);
 const a=sample();ok(31,!cmd(a,0,6,'approve'));a.delegate=a.clock+60;ok(32,cmd(a,0,6,'approve'));
 advance(a,60);ok(33,!cmd(a,1,6,'approve'));a.delegate=a.clock+30;a.disabled=[0];ok(34,!cmd(a,1,6,'approve'));a.disabled=[];
 a.items[1].creator=6;ok(35,!cmd(a,1,6,'approve'));a.items[0].value=policy.limit+1;ok(36,!cmd(a,0,2,'approve'));
 ok(37,cmd(a,0,3,'reject','مغایرت')&&a.items[0].state===6);
 const f=sample();f.items[0].files=0;ok(38,!cmd(f,0,0,'approve'));f.items[0].files=1;
 ok(39,cmd(f,0,0,'approve')&&cmd(f,0,2,'approve')&&cmd(f,0,3,'return','سند')&&cmd(f,0,1,'fix',2000)&&!f.items[0].votes.length);
 ok(40,cmd(f,0,0,'approve')&&f.items[0].state===5);
 const g=plan();ok(41,!issues(g).length);g.edges.push([3,1]);ok(42,issues(g).some(s=>s.includes('حلقه')));
 g.edges.pop();g.edges.shift();ok(43,issues(g).length);g.nodes[0]='';ok(44,issues(g).includes('شروع یا پایان نامعتبر'));
 g.rules=[1,1,5];ok(45,issues(g).some(s=>s.includes('مبلغ')));
 for(const [i,n] of plan().rules.entries()){
  ok(46,pathFor(plan(),n).length===i+3&&pathFor(plan(),n+1).length===i+4&&pathFor(plan(),n-1).length===i+3);
  const routes=['ثبت/مدیر واحد/پایان','ثبت/مدیر واحد/مالی و تدارکات/پایان','ثبت/مدیر واحد/مالی و تدارکات/مدیرعامل/پایان','ثبت/مدیر واحد/مالی و تدارکات/کمیته/مدیرعامل/پایان'];
  for(const value of [n-1,n,n+1])ok('office-19',pathFor(plan(),value).map(k=>plan().nodes[k]).join('/')===routes[value>n?i+1:i]);
 }
 nav(13);click('cycle');click('publish');
 ok('office-21',d.published.version===1&&$('view').innerText.includes('حلقه'));click('undo');
 $('r1').value='۱۰۰۰۰۰۰۰۰';click('rules');
 const affected=visible().filter(t=>pending(t)&&t.value>50000000&&t.value<=100000000);
 ok('office-43',affected.length>0&&$('view').innerText.includes(fa(affected.length)+' مسیر باز')&&d.published.version===1);
 $('r1').value='۵۰۰۰۰۰۰۰';$('r0').value='۵۰۰۰۰۰۰';click('rules');click('publish');ok(47,d.published.version===2&&x.plan.version===1);
 const beforeSimulation=JSON.stringify(d.items);
 $('amount').value='6000000';click('simulate');ok(48,$('route').textContent.includes('تدارکات'));
 ok('office-20',JSON.stringify(d.items)===beforeSimulation);
 document.querySelector('[data-op=node][data-id="1"]').click();
 $('nodeTitle').value='مدیر نمونه';click('rename');click('publish');
 ok('office-16',d.published.nodes[1]==='مدیر نمونه'&&x.plan.nodes[1]==='مدیر واحد');
 nav(16);ok(49,phrases.length===12&&new Set(phrases.flatMap(x=>x.slice(1))).size===120);
 if(document.querySelectorAll('#merge-preview p').length!==3)throw Error('preview');
 id=133;nav(1);if(!$('detail').textContent.includes('پیشنهاد'))throw Error('capacity');nav(13);if(!$('view').innerText.includes('اثر تغییر'))throw Error('impact');nav(16);
 change('category',10);click('insert');ok(50,$('body').value.includes('جهت اطلاع'));
 $('body').value='{ناشناخته}';click('edit');ok(51,d.letter.revision===1);
 ok('office-30',$('status').innerText.includes('متغیر')&&!d.letter.body.includes('{ناشناخته}')&&!d.letter.number);
 click('sign');click('sign');click('register');
 ok('office-30-blocked',!d.letter.sign&&!d.letter.number&&!d.letters.length&&$('status').innerText.includes('ذخیره'));
 $('body').value='خرید {مبلغ} تومان';click('edit');click('sign');click('register');ok(52,!d.letter.number);
 $('subject').value='اصلاح';click('edit');ok(53,d.letter.sign===0);
 click('sign');click('sign');click('register');ok(54,d.letter.number.endsWith('0001'));click('register');ok(55,d.letters.length===1);
 ok('office-28',d.letters[0].number===d.letter.number&&d.serial===1);
 ok(56,!replaceLetter(d,{body:'دستکاری'}));click('new');ok(57,d.letter.parent===d.letters[0].number);
 $('target').selectedIndex=1;
 const refText=$('target').value+' • '+renderText(d,$('paraph').value);
 click('refer');ok(58,d.letter.refs.length===1);
 ok('office-14',d.letter.refs[0]===refText&&!d.letters[0].refs?.length);
 nav(1);nav(16);ok('office-33',$('view').innerText.includes(refText));
 const h=sample();ok(59,dueAt(base,8,h.p)===base*1440+960);ok(60,dueAt(base,9,h.p)===(base+2)*1440+540);
 ok(61,dueAt(base,13,h.p)===(base+4)*1440+540);
 cmd(h,0,0,'pause');advance(h,100);cmd(h,0,0,'resume');ok(62,h.items[0].due===(base+2)*1440+580);
 advance(h,2880);ok(63,h.items[0].escalated);const count=h.notices.length;advance(h,0);ok(64,h.notices.length===count);
 const z=sample();ok(65,!access(z,z.items[9],0)&&access(z,z.items[9],5));ok(66,cmd(z,0,0,'approve')&&command(z,125,0,1,'approve')==='تکراری');
 ok('office-42',z.items[0].log.length===1);
 const beforeStale=JSON.stringify(z.items[0]);
 ok(67,command(z,125,2,1,'approve')==='نسخه تغییر کرده است');ok(68,command(z,125,0,1,'reject','x','125/0/1/approve')==='شناسهٔ ناسازگار');
 ok('office-26',beforeStale===JSON.stringify(z.items[0]));
 nav(1);marked.add(125);id=126;
 ok('office-36',!visible().some(t=>t.id===134)&&!$('view').innerText.includes(z.items[9].name));
 z.disabled=[2];ok(69,!cmd(z,0,2,'approve'));change('org',1);ok(70,!db().letters.length&&db()!==d);
 ok('office-03',!marked.size&&id===125);
 change('branch',1);ok(71,scope()==='1-1');
 click('net');click('approve');ok(72,db().items[0].state===0);
 return '1–72';
 }));
 await p.goto(lab('office-lab')+'?test=1');await p.keyboard.press('/');assert.equal(await p.evaluate(()=>document.activeElement.id),'search');
 await p.focus('[data-op=open][data-id="125"]');await p.keyboard.press('ArrowDown');assert.equal(await p.evaluate(()=>id),126);
 assert.equal(await p.locator('#detail h2').first().innerText(),await p.locator('[data-op=open][data-id="126"] b').innerText());
 await p.addScriptTag({url:new URL('node_modules/axe-core/axe.min.js',import.meta.url).href});
 const issues=await p.evaluate(async()=>{
  const results=[];
  for(let i=0;i<26;i++){
   nav(i);const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
   for(const v of r.violations)results.push([i,v.id,v.nodes[0].target]);
  }
  return results;
 });
 console.log('axe',issues);
 for(const width of [320,375,768,1360]){
  await p.setViewportSize({width,height:900});
  await p.evaluate(()=>{for(let i=25;i>=0;i--){nav(i);if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+scene+' '+innerWidth)}nav(1);
  for(let v=0;v<14;v++){view=v;draw();if(document.documentElement.scrollWidth>innerWidth)throw Error('view '+view)}});
  if(width===375){await p.tap('[data-op=open][data-id="125"]');assert.equal(await p.evaluate(()=>id),125)}
 }
 console.log('73–76');
 await p.goto(lab('organization'));await p.waitForSelector('#step',{timeout:5000});
 const tabs=[];
 for(const n of ['communication','archive','dashboard','calendar']){
  const q=await ctx.newPage();await q.goto(await p.locator('a[href^="'+n+'-lab"]').evaluate(a=>a.href));tabs.push(q);
 }
 for(let i=0;i<30;i++)await p.click('#step',{timeout:2500});
 assert.deepEqual(await p.evaluate(()=>[db().stage,db().done,db().items[0].state,db().payment,db().letters.length]),[30,true,5,185000000,1]);
 await tabs[0].waitForFunction(()=>store().items.some(x=>x.title.includes('روند')),null,{timeout:3500});
 await tabs[1].waitForFunction(()=>db().files.some(x=>x.name.startsWith('سفارش-')),null,{timeout:3500});
 await tabs[2].waitForFunction(()=>document.querySelector('main').textContent.includes('مختومه'),null,{timeout:3500});
 await tabs[3].waitForFunction(()=>db().events.some(x=>x.title.includes('روند')),null,{timeout:3500});
 for(const q of tabs)await q.close();
 await snap('flow');await p.pdf({path:path('letter.pdf'),preferCSSPageSize:true,printBackground:true});
 for(const [id,n] of [['word','letter.docx'],['excel','purchase.xlsx'],['json','purchase.json']]){
  const dl=p.waitForEvent('download',{timeout:5000});await p.click('#'+id);await (await dl).saveAs(path(n));
 }
 assert.equal(JSON.parse(await readFile(path('purchase.json'),'utf8')).nodes.length,6);
 assert.deepEqual(issues,[]);assert.deepEqual(errors,[]);console.log('77 and exports');

 console.log(await p.evaluate(()=>{
 const d=sample(),x=d.items[0];d.delegate=d.clock+100;
 const a=command(d,125,6,1,'approve'),b=command(d,125,0,1,'reject','دلیل');
 if(a!=='ثبت شد'||b!=='نسخه تغییر کرده است'||x.version!==2)throw Error('delegated race');
 if(command(d,125,3,2,'approve')!=='ثبت شد'||command(d,125,2,2,'reject','دلیل')!=='نسخه تغییر کرده است'||command(d,125,2,3,'reject','دلیل')!=='ثبت شد'||x.state!==6)throw Error('parallel conflict');
 const h=sample();
 if(command(h,129,2,1,'take')!=='ثبت شد'||command(h,129,3,1,'take')!=='نسخه تغییر کرده است'||command(h,129,2,1,'take')!=='تکراری'||h.log.length!==1)throw Error('ownership replay');
 return '3 competing command sequences passed';
 }));
 await p.goto(lab('office-lab'));
 const perf=await p.evaluate(()=>{
 const rows=[],d=db(),x=d.items[0],items=d.items.slice(),g=plan();
 function bench(task,n,fn){
 const times=[];for(let i=0;i<3;i++){const t=performance.now();if(!fn())throw Error(task);times.push(+(performance.now()-t).toFixed(2))}
 times.sort((a,b)=>a-b);rows.push({task,n,median:times[1],max:times[2]})}
 const batch=n=>Array.from({length:n},(_,i)=>({...items[i%10],id:125+i}));
 for(const n of [100,1000]){d.items=batch(n);bench('میزکار و چیدمان',n,()=>{nav(1);return $('view').offsetHeight})}
 const all=batch(10000);bench('پنجرهٔ ۵۰ ردیفی از صف',10000,()=>{d.items=all.slice(500,550);draw();return $('view').offsetHeight});
 const big=Array.from({length:500000},(_,i)=>items[i%10]),part=big.slice(0,100000);
 bench('جست‌وجوی فارسی',100000,()=>part.filter(x=>fold(x.name).includes('تجهیزات')).length===20000);
 bench('فیلتر ترکیبی',big.length,()=>big.filter(x=>pending(x)&&x.owner===0&&x.urgent).length);
 bench('شمارش خوانده‌نشده',part.length,()=>part.filter(x=>!x.read.includes(0)).length);
 bench('علامت گروهی',5000,()=>new Set(all.slice(0,5000).map(x=>x.id)).size===5000);
 bench('بررسی اختیار',1000,()=>all.slice(0,1000).filter(x=>eligible(d,x,0)).length);
 bench('توزیع بار',10000,()=>roles.map((_,i)=>all.filter(x=>x.owner===i).length)[0]);
 bench('ارزیابی مسیر',10000,()=>all.map(x=>pathFor(g,x.value)).length);
 const graph=n=>({...g,nodes:['ثبت',...Array(n-2).fill('فعالیت'),'پایان'],edges:Array.from({length:n-1},(_,i)=>[i,i+1])});
 for(const n of [100,500,5001]){const v=graph(n);bench('کنترل گراف',n,()=>!issues(v).length)}
 bench('شبیه‌سازی رأی اول',10000,()=>{const t=sample();for(let i=0;i<10000;i++){t.items=[{...x,id:i,log:[]}];if(command(t,i,0,1,'approve')!=='ثبت شد')return false}return t.log.length===10000});
 bench('مهلت کاری',100000,()=>part.map(x=>dueAt(base,x.files*5,d.p)).length);
 bench('جست‌وجوی عنوان نامه',big.length,()=>big.filter((_,i)=>types[i%20].includes('نامه')).length);
 bench('جایگذاری متن',1000,()=>all.slice(0,1000).map(()=>renderText(d,d.letter.body)).length);
 bench('تاریخچه و انتخاب ۵۰ مورد',part.length,()=>part.filter(x=>x.id===125).slice(-50).length===50);
 bench('صف‌های معوق',big.length,()=>big.filter(x=>pending(x)&&x.due<=d.clock).length);
 bench('۲۰ شاخص',1000000,()=>metrics(big.concat(big),d).length===20);
 return rows;
 });
 console.table(perf);await writeFile(path('performance.json'),JSON.stringify({chrome:browser.version(),perf},null,2));
}finally{await browser.close()}
