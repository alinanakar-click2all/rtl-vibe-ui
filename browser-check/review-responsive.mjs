import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here,'..');
const base = join(root,'skills/rtl-vibe-ui/examples');
const origin = 'http://rtl-vibe-lab.test';
const files = {
  '/assets/fonts/vazirmatn.css': ['../assets/fonts/vazirmatn.css','text/css'],
  '/assets/fonts/Vazirmatn.woff2': ['../assets/fonts/Vazirmatn.woff2','font/woff2'],
  '/': ['operational-lab.html','text/html; charset=utf-8'],
  '/operational-lab.css': ['operational-lab.css','text/css; charset=utf-8'],
  '/operational-lab.mjs': ['operational-lab.mjs','text/javascript; charset=utf-8'],
  '/operational-fixtures.mjs': ['operational-fixtures.mjs','text/javascript; charset=utf-8'],
};

// Serve only allowlisted local fixtures with interception. No ERP API, network
// service, external font, or local HTTP server is required for these tests.
async function openLab(page, width=1440) {
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    const item=url.origin===origin && files[url.pathname];
    if(!item) { await route.abort(); return; }
    await route.fulfill({status:200,contentType:item[1],body:item[0]==='operational-lab.css'?css:readFileSync(join(base,item[0]))});
  });
  await page.goto(origin+'/');

  await page.waitForSelector('#list-status[data-state=ready]');
  return errors;
}

const dir=join(root,'docs/images/responsive-review');
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:process.env.CI?undefined:'chrome'});
const current=readFileSync(join(base,'operational-lab.css'),'utf8');
let css;
try{
 for(const mode of ['before','after']){
  css=mode==='before'?current.split('/* Adaptive picker */')[0]:current;
  for(const [width,height] of [[390,844],[844,390],[1280,900]]){
   const page=await browser.newPage();
   const errors=await openLab(page,width);
   await page.setViewportSize({width,height});
   await page.click('#tab-notes');
   await page.click('#open-picker');
   await page.waitForSelector('#picker-results button');
   await page.evaluate(()=>document.fonts.ready);
   const rect=await page.locator('#picker').boundingBox();
   console.log(mode,width,rect,errors);
   await page.screenshot({path:join(dir,mode+'-'+width+'.png')});
   await page.close();
  }
 }
 const touch=await browser.newPage({hasTouch:true,isMobile:true});
 const errors=await openLab(touch,390);
 await touch.tap('#tab-notes');
 await touch.tap('#open-picker');
 await touch.waitForSelector('#picker-results button');
 await touch.fill('#picker-search','PR-00109');
 const result=touch.locator('#picker-results button').filter({hasText:'PR-00109'}).first();
 await result.waitFor();
 for(const w of [320,360,375,390,412,430,600,768,1024,1280,1440,1920,2560]){
  const h=w<600?844:w<1000?1024:900;
  for(const [width,height] of [[w,h],[h,w]]){
   await touch.setViewportSize({width,height});
   await touch.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const fits=await touch.evaluate(()=>{
    const dialog=document.querySelector('#picker');
    const box=dialog.getBoundingClientRect();
    return box.top>=-1 && box.bottom<=innerHeight+1 &&
      dialog.scrollWidth<=dialog.clientWidth+1 &&
      document.documentElement.scrollWidth<=innerWidth+1 &&
      document.querySelector('#picker-search').value==='PR-00109';
   });
   if(!fits)throw Error('Picker failed at '+width+'x'+height);
  }
 }
 await result.tap();
 if(await touch.locator('#picker').isVisible()||errors.length)throw Error('Picker selection failed '+errors);
 console.log('Picker passed 26 sizes and touch selection');
 await touch.close();
 const preview=await browser.newPage();
 await preview.goto(new URL('../skills/rtl-vibe-ui/examples/responsive-lab.html',import.meta.url).href);
 await preview.evaluate(()=>document.fonts.ready);
 for(const width of [390,1280]){
  await preview.setViewportSize({width,height:900});
  await preview.screenshot({path:join(dir,'shop-'+width+'.png'),fullPage:true});
 }
 for(const scale of ['1','2']){
  await preview.selectOption('#scale',scale);
  const changes=await preview.evaluate(()=>{
   const device=document.querySelector('#device'), view=document.querySelector('#view');
   const product=document.querySelector('#product');
   const transitions=[];
   let previous;
   for(let width=320;width<=1440;width++){
    device.style.width=width+'px';
    const columns=getComputedStyle(product).gridTemplateColumns.split(' ').length;
    const overflow=view.scrollWidth>view.clientWidth+1;
    const state=columns+'-'+overflow;
    if(state!==previous)transitions.push({width,columns,overflow});
    previous=state;
   }
   return transitions;
  });
  console.log({scale,changes});
  if(changes.some(c=>c.overflow))throw Error('Catalog overflow');
 }
}finally{await browser.close()}
