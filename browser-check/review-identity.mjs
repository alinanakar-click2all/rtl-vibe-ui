import {chromium} from '@playwright/test';
import {writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const url=new URL('../skills/rtl-vibe-ui/examples/identity-lab.html',import.meta.url).href;
const out=new URL('../docs/identity-review/',import.meta.url);
mkdirSync(out,{recursive:true});
const b=await chromium.launch(process.env.CI ? {} : {channel:'chrome'});
try{
 const ctx=await b.newContext({viewport:{width:1280,height:890},reducedMotion:'reduce'});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(7500);
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);
 const results=[];
 const check=(id,v)=>{assert.ok(v,'case '+id);results.push(id)};
 const pick=(key,index)=>p.selectOption('#'+key,{index});
 const scene=i=>pick('scene',i);
 const click=id=>p.click('#'+id);
 const run=fn=>p.evaluate(fn);
 const text=id=>p.locator('#'+id).textContent();
 const shot=name=>p.screenshot({path:fileURLToPath(new URL(name+'.png',out)),fullPage:true});
 for(let i=0;i<3;i++){await pick('look',i);await shot('concept-'+i)}
 for(let i=0;i<3;i++){
  await scene(0);await pick('look',i);
  await p.focus('#loginId');
  for(let j=0;j<10&&!await run(()=>document.activeElement===$('enter'));j++)await p.keyboard.press('Tab');
  assert(await p.isVisible('#enter')&&await run(()=>document.activeElement===$('enter')),'identity-01');
  await p.keyboard.press('Enter');await p.waitForSelector('#actor');
 }
 await scene(0);
 await pick('look',0);
 for(let i=0;i<12;i++){
  await scene(i);
  if([2,6,9,11].includes(i))await shot('view-'+i);
  for(const width of [320,390,1280]){
   await p.setViewportSize({width,height:890});
   if(!i&&width===390)await shot('mobile');
   assert(await run(()=>document.documentElement.scrollWidth<=innerWidth+1),'width '+width+' scene '+i);
  }
 }
 await scene(0);await click('enter');check(1,await p.locator('#actor').isVisible());
 await scene(0);await p.fill('#secret','demo');await click('enter');check(2,(await text('status')).includes('انجام نشد'));
 await p.fill('#loginId','');await click('enter');check(3,(await text('status')).includes('کامل'));
 await scene(0);await p.fill('#loginId','آفتاب');await p.press('#secret','Enter');check(4,await run(()=>scene===5));
 for(const number of ['۰۹۰۰۰۰۰۰۱۲۵','٠٩٠٠٠٠٠٠١٢٥','09000000125']){
  await scene(0);await p.fill('#loginId',number);await click('enter');assert(await run(()=>scene===5));
 }
 check(5,true);
 await scene(0);await click('reveal');check(6,await run(()=>$('secret').type==='text'));await click('reveal');
 assert.equal(await p.getAttribute('#secret','type'),'password');
 check(7,await run(()=>$('secret').autocomplete==='current-password'&&$('loginId').autocomplete==='username'));
 check(8,await run(()=>{const n=logs.length,t=$('enter');t.click();t.click();return logs.length===n+1}));
 await scene(2);await p.fill('#code',await run(()=>otp()));await click('check');check(9,await run(()=>scene===5&&!!verify(otp())));
 await scene(2);await p.fill('#code','000000');await click('check');check(10,(await text('status')).includes('صحیح'));
 await click('expireCode');await click('check');check(11,(await text('status')).includes('معتبر'));
 await scene(2);
 const value=await run(()=>otp().replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]));
 await p.fill('#code','۰۰۱۲۰۰');assert.equal(await p.inputValue('#code'),'001200');await p.fill('#code','');
 await p.focus('#code');await p.keyboard.insertText(value);
 check(12,await run(()=>$('code').value===otp()&&$('code').autocomplete==='one-time-code'));
 const old=await run(()=>otp());await click('expireCode');await click('resend');check(13,old!==await run(()=>otp())&&await p.isDisabled('#resend'));
 const first=await run(()=>otp());await click('changeDest');check(14,await run(()=>destination===1&&otp())!==first&&(await text('panel')).includes('۳۲۱'));
 await p.fill('#code',first);await click('check');assert(await run(()=>scene===2&&!used&&$('status').innerText.includes('صحیح')),'identity-04');
 await scene(3);await click('start');await p.fill('#code',await run(()=>otp()));await click('check');check(15,await run(()=>mfa));
 await scene(4);await click('start');await p.fill('#code',await run(()=>otp()));await click('check');await click('finish');check(16,await run(()=>scene===0));
 await scene(10);await click('warn');check(17,await run(()=>remaining===1&&$('status').innerText.includes('رو به پایان')));
 await click('renew');check(18,await run(()=>remaining===config.minutes&&$('status').innerText.includes('تمدید')));
 await p.fill('#draft','00125');await click('timeout');assert(!await p.locator('#draft').count());await click('reauth');check(19,await p.inputValue('#draft')==='00125');
 await p.click('[data-device="1"]');check(20,await run(()=>devices.length===2));
 const q=await ctx.newPage();await q.goto(url);await q.waitForSelector('#enter');await click('logout');check(21,await run(()=>!session&&!devices.length));
 await q.waitForSelector('#reauth',{timeout:5000});check(22,true);await q.close();await click('reauth');
 await scene(6);await click('invite');await click('accept');check(23,await run(()=>users.length===7));
 await click('invite');await click('expireInvite');check(24,!await p.locator('#accept').count());
 await p.check('[data-user="2"]');await click('suspend');assert(await run(()=>!users[2].active));await p.check('[data-user="2"]');await click('activate');check(25,await run(()=>users[2].active));
 await scene(7);await scene(6);assert(await run(()=>$('list').querySelector('[data-user="2"]').closest('.member').innerText.includes('فعال')));
 await scene(5);await click('connect');await click('submitOrder');await pick('branch',1);assert(await run(()=>!order&&branch===1));await scene(7);await pick('unit',2);await click('saveUser');check(26,await run(()=>users[1].unit===2));
 await scene(7);await pick('userRole',2);await click('saveUser');check(27,await run(()=>users[1].role===2));
 await scene(6);
 const activeBefore=await run(()=>users.map(u=>u.active));
 await p.check('[data-user="4"]');await p.check('[data-user="5"]');await click('suspend');check(28,await run(()=>!users[4].active&&!users[5].active));
 assert(activeBefore[4]&&activeBefore[5]);
 assert.deepEqual(await run(()=>users.map(u=>u.active)),activeBefore.map((v,i)=>i===4||i===5?false:v));
 await scene(7);await pick('unit',0);await click('conflict');
 const latest=await run(()=>users[1]);await click('saveUser');check(29,(await text('status')).includes('نسخه'));
 assert.equal(latest.unit,2);assert.deepEqual(await run(()=>users[1]),latest);
 await click('reloadUser');await pick('exception',1);await click('saveUser');check(30,(await text('reason')).includes('مستقیم'));
 check(31,await run(()=>decide(users[1],13)[1]==='نقش بازبین'));
 await pick('userRole',1);await pick('secondary',1);await pick('exception',2);await click('saveUser');check(32,await run(()=>!decide(users[1],14)[0]&&users[1].secondary===0&&grants[0].includes(14)));
 check(33,await run(()=>!decide(users[0],0,{org:1,branch:1})[0]&&!decide(users[0],0,{org:0,branch:0})[0]));
 await p.reload();await scene(5);await click('fail');
 assert((await text('status')).includes('لغو')&&!await p.locator('#actor').count(),'identity-09');
 await click('connect');await click('submitOrder');assert((await text('panel')).includes('۰۰۱۲۵'));
 await pick('org',1);assert(await run(()=>org===1&&!order&&!$('panel').innerText.includes('۰۰۱۲۵')),'identity-10');
 await p.reload();await scene(9);
 await p.uncheck('[data-id="5"]');assert((await text('changes')).includes('علی'));await click('save');
 await scene(5);await click('connect');await click('submitOrder');check(34,!(await text('panel')).includes('شرکت سرو')&&await p.locator('#panel th').count()===2);
 check(35,await run(()=>!decide(users[2],2,{amount:500001})[0]&&decide(users[2],2,{amount:500000})[0]));
 await pick('actor',0);await click('approve');await pick('actor',2);
 const child=await ctx.newPage();
 for(const [id,print,exportId] of [['dashboard','print','csv'],['report','print','excel']]){
  await child.goto(await p.locator('#'+id).evaluate(a=>a.href));
  assert(await child.isVisible('#'+print)&&await child.isEnabled('#'+print));
  assert(!await child.isVisible('#'+exportId)||await child.isDisabled('#'+exportId));
 }
 await child.goto(await p.locator('#forms').evaluate(a=>a.href));assert(await child.isDisabled('#submit'));
 await child.goto(await p.locator('#navigation').evaluate(a=>a.href));assert(await child.evaluate(()=>!allowed(by.get('create'))&&search('ثبت فاکتور').length===0));
 check(36,true);await child.close();
 await scene(11);await click('request');await click('allow');assert(await run(()=>decide(users[1],14)[0]));await click('later');check(37,await run(()=>!decide(users[1],14)[0]));
 await click('delegate');assert(await run(()=>decide(users[1],14)[0]));await click('revoke');check(38,await run(()=>!decide(users[1],14)[0]));
 await scene(5);await click('connect');await pick('actor',1);assert(await p.locator('#dashboard').count());await click('revokeLive');
 check(39,!await p.locator('#dashboard').count()&&!await p.locator('#report').count());
 const salesTab=await ctx.newPage();await salesTab.goto(await p.locator("#navigation").evaluate(a=>a.href));assert(await salesTab.evaluate(()=>!allowed(by.get("report"))));await salesTab.close();
 check(40,await run(()=>!decide(users[1],10)[0]&&order.done&&decide(users[0],14)[0]&&!decide(users[2],14)[0]));
 await scene(8);await click('copy');await click('preview');assert((await text('changes')).includes('پیش‌نویس'));await click('undo');
 await scene(1);await click('step');await click('join');assert(await run(()=>scene===0));
 await click('passkey');assert.equal(await p.locator('#provider').inputValue(),'کلید عبور دستگاه');await click('fail');assert((await text('status')).includes('لغو'));
 assert.deepEqual(errors,[]);
 console.log(results.length,'cases');
 await p.reload();await p.addScriptTag({url:new URL('node_modules/axe-core/axe.min.js',import.meta.url).href});
 const axe=[];
 for(let i=0;i<12;i++){
  await scene(i);
  axe.push(await run(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>[v.id,v.nodes[0].target])}));
 }
 console.log('axe',JSON.stringify(axe));
 writeFileSync(new URL('cases.json',out),JSON.stringify({results,axe},null,2));
}finally{await b.close()}
