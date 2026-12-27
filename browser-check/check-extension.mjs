import {chromium} from '@playwright/test';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const path=resolve(process.argv[2]);
const manifest=JSON.parse(await readFile(resolve(path,'manifest.json'),'utf8'));
assert.deepEqual(manifest.permissions,['activeTab','scripting','storage']);
assert(!manifest.host_permissions&&!manifest.content_scripts);
const ctx=await chromium.launchPersistentContext('',{
 channel:'chromium',headless:true,
 args:['--enable-unsafe-extension-debugging','--disable-extensions-except='+path,'--load-extension='+path]
});
try{
 const page=ctx.pages()[0];
 const cdp=await ctx.browser().newBrowserCDPSession();
 const extensions=(await cdp.send('Extensions.getExtensions')).extensions;
 const ext=extensions.find(e=>e.name===manifest.name);
 assert(ext,'Extension missing');
 const external=[];
 await ctx.route(/^https?:/,route=>{
  if(route.request().url()!=='https://rtl-fixture.invalid/'){external.push(route.request().url());return route.abort()}
  return route.fulfill({contentType:'text/html',body:'<html lang="fa"><body><h1>RTL Audit</h1><input type="email" value="private@example.invalid"><button tabindex="2">Test</button><p style="color:#aaa;background:white;width:1600px">Contrast</p><div style="overflow:hidden;width:40px"><button style="width:120px">Submit</button></div><div style="height:1300px"></div><input type="tel"></body></html>'});
 });
 await page.goto('https://rtl-fixture.invalid/');
 const visual=await readFile(resolve(path,'visual.js'),'utf8');
 await page.setContent('<!doctype html><html dir="rtl"><meta name="viewport" content="width=device-width"><body style="margin:0"><section style="width:400px">sample</section><div style="overflow:auto"><div style="width:1700px;background:linear-gradient(red,blue)">skip</div></div></body></html>');
 await page.addScriptTag({content:visual});
 for(const width of [320,768,1440]){
  await page.setViewportSize({width,height:800});
  const v=await page.evaluate(()=>rtlVisual.check(document,()=>{}));
  assert.equal(v.width,width);
  assert.equal(v.skipped,1);
  assert.equal(v.excess,Math.max(0,400-width));
  assert.deepEqual(v.groups,width===320?[{rule:'overflow',count:1}]:[]);
 }
 await page.goto('https://rtl-fixture.invalid/');
 const tabs=await cdp.send('Target.getTargets',{filter:[{type:'tab'}]});
 assert.equal(tabs.targetInfos.length,1);
 const {targetId}=tabs.targetInfos[0];
 await cdp.send('Extensions.triggerAction',{id:ext.id,targetId});
 let popup;
 for(let i=0;i<50&&!popup;i++){
  await new Promise(resolve=>setTimeout(resolve,100));
  popup=(await cdp.send('Target.getTargets')).targetInfos.find(t=>t.url==='chrome-extension://'+ext.id+'/popup.html');
 }
 assert(popup,'Missing popup');
 await new Promise(resolve=>setTimeout(resolve,900));
 const {sessionId}=await cdp.send('Target.attachToTarget',{targetId:popup.targetId});
 const received=new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Popup timeout')),25000);
  cdp.on('Target.receivedMessageFromTarget',event=>{
   if(event.sessionId!==sessionId)return;
   const msg=JSON.parse(event.message);
   if(msg.id!==1)return;
   clearTimeout(timer);
   if(msg.error||msg.result.exceptionDetails)return reject(Error(JSON.stringify(msg)));
   resolve(msg.result.result.value);
  });
 });
 async function checkPopup(){
  if(!document.getElementById('run'))throw Error(document.URL+' '+document.readyState+' '+document.body?.innerText.slice(0,200));
  const click=id=>document.getElementById(id).click();
  async function scan(){
   click('run');
   for(let i=0;i<80&&document.querySelector('#run').disabled;i++)await new Promise(r=>setTimeout(r,50));
   return document.body.innerText;
  }
  const first=await scan();
  if((await chrome.storage.local.get('history')).history)throw Error('History enabled by default');
  const settled=async()=>{while(document.getElementById('save').disabled)await new Promise(r=>setTimeout(r,25))};
  click('history');click('save');await settled();click('audit');
  click('lang');
  const second=await scan();
  for(let i=0;i<20;i++)await scan();
  const saved=(await chrome.storage.local.get('history')).history;
  click('history');click('erase');await settled();
  if((await chrome.storage.local.get('history')).history.length)throw Error('Clear failed');
  click('save');await settled();
  if((await chrome.storage.local.get('history')).history)throw Error('Disable failed');
  click('audit');
  const locate=document.querySelector('[data-rule="input-direction-review"]');
  const wait=async()=>{
   for(let i=0;i<80;i++){
    if(document.getElementById('location').textContent.includes('6 seconds'))return;
    await new Promise(r=>setTimeout(r,50));
   }
   throw Error(document.getElementById('location').textContent);
  };
  locate.click();await wait();
  click('dismiss');
  for(let i=0;i<80&&!document.getElementById('dismiss').hidden;i++)await new Promise(r=>setTimeout(r,50));
  locate.click();await wait();
  return {first,second,saved,bridge:document.getElementById('openPro')?.href,rules:Array.from(document.querySelectorAll('[data-rule]'),b=>b.dataset.rule),overflow:document.documentElement.scrollWidth>innerWidth};
 }
 const params={expression:'('+checkPopup.toString()+')()',awaitPromise:true,returnByValue:true};
 await cdp.send('Target.sendMessageToTarget',{sessionId,message:JSON.stringify({id:1,method:'Runtime.evaluate',params})});
 const result=await received;
 if(manifest.version==='0.3.1'){
  const link=new URL(result.bridge);
  assert.equal(link.origin+link.pathname+link.search,'https://alinanakar-click2all.github.io/rtl-vibe-ui/pro/index.html');
  const payload=JSON.parse(decodeURIComponent(link.hash.slice(6)));
  assert.deepEqual(Object.keys(payload).sort(),['excess','groups','height','score','width']);
  assert.equal(payload.score,56);
  assert.equal(payload.groups.length,7);
  assert.doesNotMatch(JSON.stringify(payload),/private|fixture|example|https/);
 }
 assert.match(result.first,/56/);
 assert.equal(result.rules.length,7);
 assert.equal(result.overflow,false);
 for(const rule of ['contrast','viewport','overflow','clipped'])assert(result.rules.includes(rule));
 assert.equal(result.saved.length,20);
 assert.deepEqual(Object.keys(result.saved[0]).sort(),['at','height','score','staticCount','visualCount','width']);
 assert.equal(result.saved[0].visualCount,4);
 assert.match(result.second,/Static score 56/);
 const marker=page.locator('[data-rtl-audit-marker]');
 await marker.waitFor();
 assert.equal(await marker.count(),1);
 const bounds=await marker.boundingBox(),field=await page.locator('input').last().boundingBox();
 assert(Math.abs(bounds.y-field.y+3)<1);
 assert(Math.abs(bounds.x-field.x+3)<1);
 assert.equal(await marker.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
 await page.evaluate(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})));
 assert.equal(await marker.count(),0);
 assert.doesNotMatch(result.first+result.second,/private@/);
 assert.deepEqual(external,[]);
 assert.equal(await page.inputValue('input[type=email]'),'private@example.invalid');
 console.log('Chrome extension verified',ctx.browser().version(),result.rules);
}finally{await ctx.close()}
