import {chromium,firefox,webkit} from '@playwright/test';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const dir=process.argv[2];
if(!dir)throw Error('Provide built audit directory');
for(const engine of [chromium,firefox,webkit]){
 const browser=await engine.launch(engine===chromium&&!process.env.CI?{channel:'chrome'}:{});
 try{
  const page=await browser.newPage();
  page.setDefaultTimeout(5000);
  const external=[],errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.route(/^https?:/,route=>{external.push(route.request().url());return route.abort()});
  await page.goto(pathToFileURL(join(dir,'index.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  assert(await page.evaluate(()=>[...document.fonts].some(f=>f.family==='Vazirmatn'&&f.status==='loaded')));
  await page.evaluate(await readFile(new URL('./node_modules/axe-core/axe.min.js',import.meta.url),'utf8'));
  const check=async text=>{await page.fill('#source',text);await page.click('#run')};
  for(const lang of ['fa','en']){
   if(lang==='en')await page.click('#language');
   assert.equal(await page.locator('article').count(),4);
   for(const width of [320,768,1440]){
    await page.setViewportSize({width,height:960});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(engine===chromium)await page.screenshot({path:join(dir,'..','pilot-'+lang+'-'+width+'.png')});
   }
   const violations=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
   assert.deepEqual(violations,[]);
   await page.click('#pin');
   await page.click('#fixed');
   assert.equal(await page.locator('article').count(),0);
   assert.equal(await page.locator('#changes tbody tr').count(),4);
   assert.match(await page.innerText('#metrics'),/\+30|\+۳۰/);
   for(const width of [320,1440]){
    await page.setViewportSize({width,height:960});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
   assert.equal(await page.locator('#paper tbody tr').count(),4);
   assert.doesNotMatch(await page.textContent('#paper'),/INV-27|<html/);
   await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   if(engine===chromium)await page.pdf({path:join(dir,'..','comparison-'+lang+'.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true});
   await page.click('#unpin');
   await page.click('#sample');
   if(engine===chromium)await page.pdf({path:join(dir,'..','findings-'+lang+'.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true});
   assert.equal(await page.locator('article').count(),4);
   assert.equal(new URL(await page.getAttribute('#feedback','href')).hostname,'github.com');
   await page.fill('#source','<html lang="fa">'+('<input type="email">'.repeat(120))+'</html>');
   await page.click('#run');
   assert.equal(await page.locator('article').count(),100);
   await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
   assert.equal(await page.locator('#paper article').count(),121);
   await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   await page.focus('#items');
   await page.keyboard.press('PageDown');
   await page.waitForFunction(()=>document.querySelector('#items').scrollTop>0);
   await page.click('#sample');
  }
  await check('<html lang="fa" dir="rtl"><body><input type="email" dir="ltr"><table><tr><th scope="col">ID</th></tr></table><button>OK</button></body></html>');
  assert.equal(await page.locator('article').count(),0);
  assert(await page.isEnabled('#save'));
  await check('<html lang="ar" dir="ltr"><body><script>window.injected=true</script><img src="https://invalid.example/test"><iframe src="https://invalid.example"></iframe><p>abc&#x202e;xyz</p></body></html>');
  assert.equal(await page.locator('article').count(),2);
  assert(!await page.evaluate(()=>window.injected));
  await check('not html');
  assert(await page.isDisabled('#save'));
  assert(await page.isDisabled('#pdf'));
  const json={scanned:1,changedFiles:0,errors:0,warnings:1,findings:[{file:'secret.css',line:9,column:2,rule:'css-physical-value',severity:'warning',message:'private'}]};
  await page.setInputFiles('#file',{name:'secret.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(json))});
  await page.waitForSelector('article');
  await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
  assert.doesNotMatch(await page.textContent('#paper'),/secret|private/);
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
  const data=await readFile(await download.path(),'utf8');
  assert.doesNotMatch(data,/secret|private/);
  assert.equal(JSON.parse(data).findings[0].line,9);
  await page.click('#clear');
  assert(await page.isDisabled('#save'));
  assert.equal(await page.inputValue('#source'),'');
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  console.log(engine.name(),'passed');
 }finally{await browser.close()}
}
