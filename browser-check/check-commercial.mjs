import {chromium,firefox,webkit} from '@playwright/test';
import {resolve,join} from 'node:path';
import {access} from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

const site=resolve(process.argv[2]);
const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js');
for(const engine of [chromium,firefox,webkit]){
 const browser=await engine.launch(engine===chromium&&!process.env.CI?{channel:'chrome'}:{});
 try{
  const p=await browser.newPage();
  const errors=[];
  const origin='https://commercial.invalid/';
  await p.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin+'/'!==origin)return route.abort();
   const path=url.pathname.slice(1);
   if(!/^[a-zA-Z0-9._/-]+$/.test(path)||path.includes('..'))return route.abort();
   await route.fulfill({path:join(site,path)});
  });
  p.on('pageerror',e=>errors.push(e.message));
  for(const file of ['audit.html','audit-en.html','pro/pricing.html']){
   await p.goto(origin+file);
   await p.evaluate(()=>document.fonts.ready);
   assert(await p.evaluate(()=>Array.from(document.fonts).some(f=>f.status==='loaded'&&f.family.includes('Vazirmatn'))),file+' font');
   for(const width of [320,768,1440]){
    await p.setViewportSize({width,height:900});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file+' overflow '+width);
   }
   if(file.startsWith('pro/')){
    assert.equal(await p.locator('a[href="../audit.html#enterprise"]').count(),1);
    continue;
   }
   assert.equal(await p.locator('a[href*="issues/new"]').count(),0);
   for(const href of await p.locator('#plans a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))){
    const [path,id]=href.split('#');
    assert(!path.includes('..'));
    await access(join(site,path.split('?')[0]||file));
    if(!path)assert.equal(await p.locator('#'+id).count(),1);
   }
   for(const [i,tier] of ['Standard','Enterprise'].entries()){
    const link=p.locator('#quote a').nth(i);
    await link.focus();
    assert(await link.evaluate(el=>document.activeElement===el));
    const mail=new URL(await link.getAttribute('href'));
    assert.equal(mail.protocol,'mailto:');
    assert.equal(mail.pathname,'ali.nanakar@gmail.com');
    assert.equal(mail.searchParams.get('subject'),'RTL Audit '+tier);
    assert(mail.searchParams.get('body').includes('…'));
   }
   await p.addScriptTag({path:axe});
   const issues=await p.evaluate(async()=> (await window.axe.run('#main',{runOnly:['wcag2a','wcag2aa','wcag21aa']})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
   assert.deepEqual(issues,[],file+' '+JSON.stringify(issues));
  }
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'passed');
 }finally{await browser.close()}
}
