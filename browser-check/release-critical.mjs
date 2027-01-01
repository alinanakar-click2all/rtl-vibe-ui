import {chromium} from '@playwright/test';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
const root=process.env.SKILL_ROOT||fileURLToPath(new URL('../skills/rtl-vibe-ui',import.meta.url));
const dir=resolve(process.env.EVIDENCE_DIR||'browser-check/artifacts/critical');
await mkdir(dir,{recursive:true});
const b=await chromium.launch({channel:process.env.CI?undefined:'chrome'});
const results=[],errors=[];
function check(id,ok,detail){results.push({id,ok,detail});console.log(ok?'PASS':'FAIL',id,detail??'')}
try{
 const c=await b.newContext({locale:'fa-IR',viewport:{width:1280,height:800}});
 await c.route(/^https?:/,r=>{errors.push('unexpected HTTP');return r.abort()});
 c.on('page',t=>t.on('pageerror',e=>errors.push(e.message)));
 const p=await c.newPage();p.setDefaultTimeout(7500);
 const open=n=>p.goto(pathToFileURL(join(root,'examples',n+'-lab.html')).href);
 const click=id=>p.click('#'+id),nav=i=>p.click('nav [data-page="'+i+'"]'),role=i=>p.selectOption('#role',{index:i});
 await open('office');
 for(const n of [1999,2000,2001,4000]){
  const ok=await p.evaluate(async n=>{
   try{return (await workbook({title:'آزمون',columns:['کد','نام','مبلغ'],rows:Array.from({length:n},(_,i)=>[String(i),'قلم',i]),sums:[2]})).size>0}
   catch(e){return e.message}
  },n);check('X1-'+n,ok===true,ok);
 }
 check('W2-initial',await p.evaluate(()=>total(db())===db().items[0].value));
 await nav(16);await click('sign');await click('sign');
 await role(1);await click('withdraw');await p.fill('#revised','۴۲۰۰۰۰۰۰');await click('fix');
 await role(0);await nav(16);await click('register');
 check('W1-invalidated',await p.evaluate(()=>!db().letter.number&&db().letter.sign===0));
 const changed=await p.evaluate(()=>[db().items[0].value,total(db())]);
 check('W2-revised',changed.every(x=>x===42000000),changed);
 await click('sign');await click('sign');await click('register');
 check('W1-renewed',await p.evaluate(()=>!!db().letter.number&&db().letters.length===1&&db().letter.body.includes('۴۲٬۰۰۰٬۰۰۰')));
 const preview=p.locator('#view .letter');
 check('W2-preview',await preview.isVisible()&&(await preview.innerText()).includes('۴۲٬۰۰۰٬۰۰۰'));
 const dl=p.waitForEvent('download');await click('excel');await (await dl).saveAs(join(dir,'revised.xlsx'));
 await p.reload();await click('pause');await nav(20);await click('day');await nav(1);await click('resume');
 const due=await p.evaluate(()=>{const d=db(),x=d.items[0];return [Math.floor(x.due/1440)-base,x.due%1440,work(d.p,Math.floor(x.due/1440))]});
 check('W3-working-time',due[0]===4&&due[1]===600&&due[2]===8,due);
 await nav(21);check('W4-active',await p.locator('[data-op=open][data-id="131"]').count()===0&&await p.locator('[data-op=open][data-id="125"]').first().isVisible());
 await p.reload();await click('star');await role(1);check('W5-private',await p.evaluate(()=>!list(4).some(x=>x.id===125)));
 await role(0);check('W5-restored',await p.evaluate(()=>list(4).some(x=>x.id===125)));
 for(const limit of [150000000,250000000]){
  await p.reload();await nav(13);await p.fill('#r2',String(limit));await click('rules');await click('publish');
  await p.click('header [data-page="25"]');
  const q=await c.newPage();await q.goto(await p.locator('a[href^="calendar-lab"]').evaluate(a=>a.href));await p.bringToFront();
  for(let i=1;i<=30;i++)await click('step');
  const model=await p.evaluate(()=>{const d=db();return [d.stage,d.committee,d.letters[0]?.body.includes('مصوبهٔ کمیته'),d.payment,d.items[0].plan.rules[2]]});
  const want=limit<185000000;
  check('W6-policy-'+limit,JSON.stringify(model)===JSON.stringify([30,want,want,185000000,limit]),model);
  await q.bringToFront();
  const events=await q.evaluate(()=>db().events.filter(x=>x.title.includes('روند')).length);
  check('W6-calendar-'+limit,events===Number(want),events);await q.close();
 }
 await open('calendar');
 const ids=await p.evaluate(()=>{
  const a={start:base*1440+540,end:base*1440+600,id:'a',room:1,title:'بررسی، نمونه'};
  return [a,{...a,id:'b',room:2},{...a,start:a.start+1}].map(v=>readEvent(ics(v)).uid);
 });
 check('C1',ids[0]!==ids[1]&&ids[0]===ids[2],ids);
 await open('report');await p.evaluate(()=>document.fonts.ready);
 await p.addScriptTag({url:new URL('node_modules/axe-core/axe.min.js',import.meta.url).href});
 const issues=await p.evaluate(async()=> (await axe.run(document,{runOnly:['scrollable-region-focusable']})).violations.map(v=>v.id));
 await p.focus('#view');await p.keyboard.press('PageDown');
 await p.waitForFunction(()=>document.getElementById('view').scrollTop>0,null,{timeout:1200}).catch(()=>{});
 check('A1',!issues.length&&await p.evaluate(()=>document.activeElement.id==='view'&&document.activeElement.scrollTop>0),issues);
 check('runtime',errors.length===0,errors);
} finally {await writeFile(join(dir,'critical.json'),JSON.stringify(results,null,2));await b.close()}
if(results.some(x=>!x.ok)) process.exitCode=1;
