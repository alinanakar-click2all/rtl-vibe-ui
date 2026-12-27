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

 const output=resolve(process.argv[3]);
 const font=(await readFile(resolve(path,'fonts/Vazirmatn.woff2'))).toString('base64');
 const css='<style>@font-face{font-family:Vazirmatn;src:url(data:font/woff2;base64,'+font+')}body{font-family:Vazirmatn;color:#103934;margin:0}</style>';
 const logo=await readFile(new URL('../extension/mark.svg',import.meta.url),'utf8');
 await page.setViewportSize({width:1280,height:800});
 await ctx.route(/^https?:/,route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html dir="rtl" lang="fa"><meta charset="utf-8"><meta name="viewport" content="width=device-width">${css}
 <style>body{background:#e2f1e9}main{margin:90px auto 0 90px;width:540px;padding:48px 56px;border-radius:26px;background:white}b{color:#12624d;font-size:19px}h1{font-size:38px;margin:32px 0 4px}p{font-size:20px;margin:0 0 36px;color:#999}label{font-size:18px}input,button{box-sizing:border-box;font:inherit;width:100%;border:1px solid #819e92;border-radius:10px;padding:14px;margin:8px 0 20px}button{background:#075544;color:white;font-weight:700}</style>
 <main><b>فضای کار  /  حساب نمونه</b><h1>دعوت از همکار</h1><p>برای ارسال دعوت‌نامه، ایمیل همکار خود را وارد کنید.</p>
 <label>نام همکار<input placeholder="نام و نام خانوادگی"></label><label>ایمیل کاری<input type="email" placeholder="name@example.com"></label><button tabindex="2">ارسال دعوت‌نامه</button></main>`}));
 await page.goto('https://rtl-fixture.invalid/');
 await page.evaluate(()=>document.fonts.ready);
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

 let seq=0;
 function command(method,params={}){
  const id=++seq;
  return new Promise((ok,fail)=>{
   const timer=setTimeout(()=>fail(Error('Timeout '+method)),8000);
   function read(event){
    const msg=JSON.parse(event.message);
    if(event.sessionId!==sessionId||msg.id!==id)return;
    clearTimeout(timer);
    cdp.off('Target.receivedMessageFromTarget',read);
    if(msg.error||msg.result.exceptionDetails)fail(Error(JSON.stringify(msg)));
    else ok(msg.result);
   }
   cdp.on('Target.receivedMessageFromTarget',read);
   cdp.send('Target.sendMessageToTarget',{sessionId,message:JSON.stringify({id,method,params})}).catch(fail);
  });
 }
 const shots=[];
 for(const lang of ['fa','en']){
  await command('Runtime.evaluate',{expression:lang==='fa'?'document.querySelector("#run").click()':'document.querySelector("#lang").click()'});
  await page.waitForTimeout(500);
  await command('Runtime.evaluate',{expression:'document.querySelector("[data-rule=contrast]").click()'});
  await page.locator('[data-rtl-audit-marker]').waitFor({timeout:3000});
  await page.waitForTimeout(350);
  const popupImage=await command('Page.captureScreenshot',{format:'png'});
  shots.push({lang,screen:(await page.screenshot()).toString('base64'),panel:popupImage.data});
 }
 const canvas=await ctx.newPage();
 await canvas.setViewportSize({width:1280,height:800});
 for(const shot of shots){
  await canvas.setContent('<style>body{margin:0}img{position:absolute}img+img{right:60px;top:80px;border-radius:14px;box-shadow:0 22px 65px #003d3338}</style><img src="data:image/png;base64,'+shot.screen+'"><img src="data:image/png;base64,'+shot.panel+'">');
  await canvas.screenshot({path:resolve(output,shot.lang+'.png')});
 }
 await canvas.setViewportSize({width:440,height:280});
 await canvas.setContent(css+'<style>body{text-align:center;background:#073e39;color:#fff;font-size:48px;font-weight:800;letter-spacing:-2px}svg{display:block;width:105px;margin:39px auto 0}small{display:block;font:600 16px Vazirmatn;color:#bff7d4;letter-spacing:1px}</style>'+logo+'RTL Audit<small>Direction · Contrast · Layout</small>');
 await canvas.screenshot({path:resolve(output,'promo.png')});
 await canvas.setViewportSize({width:128,height:128});
 await canvas.setContent('<style>body{margin:16px}svg{width:96px}</style>'+logo);
 await canvas.screenshot({path:resolve(output,'icon.png'),omitBackground:true});
}finally{await ctx.close()}
