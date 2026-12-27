import {chromium} from '@playwright/test';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const path=resolve(process.argv[2]);
const manifest=JSON.parse(await readFile(resolve(path,'manifest.json'),'utf8'));
assert.deepEqual(manifest.permissions,['activeTab','scripting']);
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
  return route.fulfill({contentType:'text/html',body:'<html lang="fa"><body><input type="email" value="private@example.invalid"><button tabindex="2">Test</button></body></html>'});
 });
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
  const timer=setTimeout(()=>reject(Error('Popup timeout')),8000);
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
  click('lang');
  const second=await scan();
  return {first,second,count:document.querySelectorAll('li').length};
 }
 const params={expression:'('+checkPopup.toString()+')()',awaitPromise:true,returnByValue:true};
 await cdp.send('Target.sendMessageToTarget',{sessionId,message:JSON.stringify({id:1,method:'Runtime.evaluate',params})});
 const result=await received;
 assert.match(result.first,/60/);
 assert.equal(result.count,3);
 assert.match(result.second,/Static score 60/);
 assert.doesNotMatch(result.first+result.second,/private@/);
 assert.deepEqual(external,[]);
 assert.equal(await page.inputValue('input'),'private@example.invalid');
 console.log('Chrome extension verified',ctx.browser().version(),result.count);
}finally{await ctx.close()}
