import {chromium} from '@playwright/test';
import {writeFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const url=new URL('../skills/rtl-vibe-ui/examples/communication-lab.html',import.meta.url).href;
const out=name=>fileURLToPath(new URL('../docs/communication-review/'+name,import.meta.url));
const browser=await chromium.launch(process.env.CI ? {} : {channel:'chrome'});
try{
const ctx=await browser.newContext({viewport:{width:1280,height:940}});
const errors=[];
await ctx.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
const p=await ctx.newPage();
p.on('pageerror',e=>errors.push(e.message));
await p.goto(url);await p.evaluate(()=>document.fonts.ready);
const snap=name=>p.screenshot({path:out(name+'.png'),fullPage:true});
for(let i=0;i<3;i++){
 await p.selectOption('#style',{index:i});await p.evaluate(()=>navigate(3));await snap('after-'+i);
 await p.evaluate(()=>{navigate(8);if(store().chats[2].length===1){$('message').value='تخفیف نمایشگاه است. مبلغ نهایی ۹۰۰٬۰۰۰ تومان است.';send(false)}});
 await snap('chat-'+i);
}
await p.selectOption('#style',{index:0});
await p.evaluate(()=>navigate(3));await p.setViewportSize({width:375,height:812});await snap('mobile');
for(const width of [320,768,1280]){
 await p.setViewportSize({width,height:940});
 await p.evaluate(()=>{for(let i=0;i<=15;i++){navigate(i);if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+scene+' '+innerWidth)}});
}
await p.reload();
console.log(await p.evaluate(async()=>{
 const ok=(i,v)=>{if(!v)throw Error('case '+i)};
 const click=id=>$(id).click(),act=(a,id=1)=>document.querySelector('[data-act="'+a+'"][data-key="'+id+'"]').click();
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).dispatchEvent(new Event('change',{bubbles:true}))};
 const wait=t=>new Promise(r=>setTimeout(r,t));
 navigate(0);act('demo',0);ok(1,$('status').textContent.includes('ثبت'));
 act('demo',3);ok(2,$('inline').textContent);
 const field=$('doc'),error=$('inline');
 ok('communication-01',document.activeElement===field&&field.getAttribute('aria-describedby')===error.id&&
  field.closest('label').nextElementSibling===error&&error.offsetHeight>0&&error.getBoundingClientRect().top-field.getBoundingClientRect().bottom<60);
 act('demo',2);navigate(1);ok(3,$('banner').textContent);click('clear');
 dispatch(1);ok('communication-06',store().removed);click('restore');ok(4,!store().removed);
 for(let i=0;i<5;i++){
  toast('ثبت');ok('communication-02',$('stack').childElementCount<=3);
 }
 ok(5,$('stack').childElementCount===3);
 navigate(3);click('burst');click('burst');ok(6,store().items.length===7&&store().items[0].count===80&&store().dupes===80);
 navigate(14);ok('communication-28',$('stack').childElementCount<=3&&$('view').innerText.includes('حجم زیاد'));navigate(3);
 policy.life=45;toast('مکث');const el=$('stack').lastChild;el.dispatchEvent(new Event('mouseenter'));await wait(90);ok(7,el.isConnected);el.dispatchEvent(new Event('mouseleave'));await wait(90);ok(7,!el.isConnected);
 policy.life=5000;navigate(1);$('confirm').focus();click('confirm');ok(8,document.activeElement===$('close'));click('close');ok(8,document.activeElement===$('confirm'));
 dispatch(5);ok(9,$('status').textContent.length>80&&$('stack').scrollWidth<innerWidth);
 ok(10,$('status').textContent.includes('AB-00125')&&fold('۰۰1٢۵')==='00125');
 stores.clear();navigate(3);ok(11,$('badge').textContent==='۴');
 ok('communication-05',$('approve')&&can()&&!store().approved);
 navigate(5);click('channel1');navigate(3);act('read',2);
 change('role',1);ok('communication-10',!$('approve')&&pref().channels.has(1)&&!pref().read.has(2));
 change('role',0);ok('communication-10-return',!pref().channels.has(1)&&pref().read.has(2));
 navigate(13);click('revoke');ok('communication-29',!$('approve')&&!can());navigate(13);click('revoke');
 stores.clear();navigate(3);
 act('read');ok(12,unread()===3&&!store().done.has(1));click('mark');ok(13,!unread());act('read');ok(14,unread()===1);
 act('archive');ok(15,!unread());change('filter',4);act('archive');ok(15,unread()===1);
 change('filter',0);$('search').value='فاكتور 00125';$('search').dispatchEvent(new Event('input',{bubbles:true}));ok(16,$('list').childElementCount===1&&$('approve'));
 $('search').value='۰۰۱۲۵';$('search').dispatchEvent(new Event('input',{bubbles:true}));
 ok('communication-07',$('list').childElementCount===1&&$('approve'));
 change('filter',1);change('priority',3);ok(17,!$('approve'));change('priority',2);ok(17,$('approve'));
 act('star');change('filter',3);ok(18,$('approve'));act('later');ok(19,!unread()&&!$('approve'));click('advance');ok(19,$('approve'));act('open');ok(20,scene===8&&pref().read.has(1)&&!store().done.has(1));
 const post=t=>{$('message').value=t;click('send')},last=()=>store().chats[scene-6].at(-1);
 navigate(6);post('سلام');ok(21,last().text==='سلام');navigate(7);post('گروه');ok(22,last().text==='گروه');
 ok('communication-14',store().chats[0].at(-1).text==='سلام'&&!store().chats[0].some(m=>m.text==='گروه'));
 act('reply');post('پاسخ');ok(23,last().reply===1);click('mention');
 ok('communication-17',$('message').value.trim()==='@علی');click('send');ok(24,last().text==='@علی');
 act('react',4);ok(25,last().like);act('edit',4);post('اصلاح');ok(26,last().text==='اصلاح');act('delete',4);ok(27,last().deleted);
 const filename=$('attach').querySelector('bdi[dir=ltr]').innerText;
 click('attach');ok(28,$('pop').open&&$('body').textContent.includes('۰۰۱۲۵'));
 const shown=$('body').querySelector('bdi[dir=ltr]');
 ok('communication-19',filename==='invoice-00125.pdf'&&shown.innerText===filename&&shown.getBoundingClientRect().width>0);
 click('close');navigate(8);post('سند');ok(29,last().text==='سند'&&store().chats[1].length===4);
 act('task');act('task');ok(30,store().tasks.length===1);
 ok('communication-15',store().chats.slice(0,2).every(thread=>!thread.some(m=>m.text==='سند')));
 change('role',1);ok(31,!$('approve')&&!download());change('role',0);change('org',1);ok(32,!store().tasks.length);change('branch',1);ok(32,scope()==='1-1');
 navigate(9);click('schedule');ok(33,!$('seen'));
 ok('communication-25-before',!store().events.some(e=>e.key==='reminder'));
 click('advance');ok(33,$('seen'));
 ok('communication-25',store().events.some(e=>e.key==='reminder'&&e.admin&&e.at-store().started===policy.wait));
 navigate(5);click('quiet');ok(34,quiet()&&route({p:3})[0]===9&&route({p:1})[0]===0);click('digest');ok(35,$('body').textContent.includes('بخشنامه'));click('close');
 navigate(9);ok('communication-21',!$('ack'));click('seen');ok(36,!store().notice.ack.size);click('ack');ok(36,store().notice.ack.size===1);
 change('role',1);navigate(9);ok('communication-22',!$('ack')&&store().notice.ack.has(0));
 click('seen');click('ack');ok('communication-22-both',store().notice.ack.size===2&&store().notice.ack.has(1));
 change('role',0);navigate(9);
 click('day');click('day');ok(37,!$('seen')&&$('view').textContent.includes('منقضی'));
 ok(38,store().events.filter(e=>e.key==='reminder').length===1);
 navigate(10);change('category',8);change('sample',9);ok(39,$('preview').querySelectorAll('article').length===10&&!$('preview').querySelectorAll('article')[2].textContent.includes('۹۰۰')&&new Set(messages.flatMap(a=>a.slice(1))).size===120&&messages.every(a=>a.length===11&&a.slice(1).every(t=>compose(t))));
 $('tpl').value='{ناشناخته}';$('tpl').dispatchEvent(new Event('input',{bubbles:true}));ok(40,$('preview').querySelector('[role=alert]'));
 ok('communication-04',$('preview').innerText.includes('متغیر ناشناخته')&&$('preview').querySelector('[role=alert]').offsetHeight>0);
 ok('communication-23',!$('preview').querySelector('article'));
 navigate(6);$('message').value='آفلاین';click('network');click('send');ok(41,last().state==='در صف');click('network');ok(42,last().state==='ارسال شد');
 navigate(13);const previousDupes=store().dupes;click('packets');ok(43,store().dupes===previousDupes+1);ok(44,store().items[0].key==='wire2');
 navigate(3);ok('communication-30',$('list').querySelector('strong').innerText.includes('پیام ۲'));
 change('org',0);change('branch',0);read(2,false);
 return '1–44';
}));
const night=await ctx.newPage();
await night.goto(url);
await night.evaluate(()=>{
 navigate(5);
 if(!quiet())$('quiet').click();
 if(!quiet())throw Error('communication-03: quiet hours inactive');
 receive([event('q03-high','پیگیری فوری',1),event('q03-normal','پیگیری روزانه',3)]);
 navigate(3);
});
for(const [title,label] of [['پیگیری فوری','بسیار مهم'],['پیگیری روزانه','عادی']]){
 const badge=night.locator('#list article').filter({hasText:title}).locator('.line small');
 assert.ok(await badge.isVisible()&&(await badge.innerText()).endsWith(label),'communication-03 '+label);
}
await night.close();
const q=await ctx.newPage();await q.goto(url);
await p.evaluate(()=>read(2,true));await q.waitForFunction(()=>pref().read.has(2),null,{timeout:3000});await q.close();
await p.evaluate(()=>{
 navigate(13);$('timeout').click();if(unread()||$('list'))throw Error('46');
 $('resume').click();navigate(13);$('revoke').click();if($('approve')||download())throw Error('47');
 navigate(13);$('revoke').click();navigate(12);$('start').click();toast('خصوصی');$('org').selectedIndex=1;$('org').onchange();
 if($('stack').childElementCount||$('status').textContent)throw Error('48');
});
await p.waitForTimeout(1400);assert.equal(await p.evaluate(()=>store().events.some(e=>e.key.startsWith('file'))),false);
await p.reload();await p.evaluate(()=>navigate(1));await p.focus('#confirm');await p.keyboard.press('Enter');await snap('confirm');
await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.id),'confirm');
await p.addScriptTag({url:new URL('node_modules/axe-core/axe.min.js',import.meta.url).href});
const violations=await p.evaluate(async()=>{
 const issues=[];
 for(let i=0;i<=15;i++){
  navigate(i);
  const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
  for(const v of a.violations)issues.push([i,v.id,v.nodes[0].target]);
 }
 return issues;
});
console.log('axe',violations);
const dl=p.waitForEvent('download',{timeout:10000});
for(let i=0;i<15;i++)await p.click('#step',{timeout:3000});
await (await dl).saveAs(out('payam.xlsx'));
assert.ok((await stat(out('payam.xlsx'))).size>1000);
assert.deepEqual(await p.evaluate(()=>[store().step,store().approved,store().total,store().chats[2].length,store().done.size]),[15,true,900000,3,2]);
await snap('flow');assert.deepEqual(errors,[]);assert.deepEqual(violations,[]);console.log('45–50 passed');
const perf=await p.evaluate(()=>{
 const rows=[],make=n=>Array.from({length:n},(_,i)=>event('test'+i,'پیام فروش '+i,3,7,{id:i,at:i}));
 const bench=(name,n,f)=>{
  f();const times=[];
  for(let i=0;i<5;i++){const start=performance.now();if(!f())throw Error(name);times.push(+(performance.now()-start).toFixed(2))}
  times.sort((a,b)=>a-b);rows.push({name,n,median:times[2],max:times[4]});
 };
 stores.clear();navigate(3);
 for(const n of [100,1000,10000]){
  store().items=make(n);
  bench('filter + render 50',n,()=>{$('list').innerHTML=store().items.filter(matches).slice(0,50).map(r=>card(r)).join('');return $('list').offsetHeight});
 }
 const data=make(100000);store().items=data;query='فروش۹۹۹۹۹';
 bench('Persian search',data.length,()=>data.filter(matches).length===1);query='';
 const grouped=make(10000).map(r=>({...r,group:'test'}));
 bench('aggregate',10000,()=>{stores.clear();receive(grouped);return store().items[0].count===10000});
 const burst=make(1000);
 bench('burst',1000,()=>{stores.clear();receive(burst);return store().events.length===1000});
 bench('history page',100000,()=>{store().chats[0]=data.slice(-50).map(x=>({text:x.title,author:'سارا',id:x.id,state:'ارسال شد'}));navigate(6);return $('view').offsetHeight});
 const threads=data.slice(0,5000);
 bench('thread order',5000,()=>[...threads].sort((a,b)=>b.at-a.at)[0].id===4999);
 bench('mention lookup',data.length,()=>data.find(r=>fold(r.title)==='پیامفروش99999'));
 store().items=data;bench('unread',data.length,()=>unread()===99998);
 bench('routing',10000,()=>grouped.map(r=>route(r)).length===10000);
 const lost=data.slice(0,5000);
 bench('offline replay',5000,()=>{stores.clear();online=false;receive(lost);switchNetwork();return store().events.length===5000});
 return rows;
});
console.table(perf);await writeFile(out('performance.json'),JSON.stringify({chrome:browser.version(),perf},null,2));
}finally{await browser.close()}
