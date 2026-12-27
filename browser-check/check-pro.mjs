import {chromium} from '@playwright/test';
import {collect,compare} from './pro.mjs';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join,resolve,extname,sep} from 'node:path';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const [site,output]=process.argv.slice(2);
const root=resolve(site);
await mkdir(output);
const old=execFileSync('git',['show','31cf96b:site/extension.html'],{encoding:'utf8'}).replace('../skills/rtl-vibe-ui/assets/fonts/','fonts/').replace('../extension/store/privacy.html','extension-privacy.html').replace('../audit/index.html','audit/index.html');
const server=createServer(async(req,res)=>{
 try{
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  if(!path.startsWith(root+sep))throw Error();
  const data=req.url==='/previous.html'?old:await readFile(path);
  res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'})[extname(path)]||'application/octet-stream');
  res.end(data);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const host='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({channel:'chromium'});
try{
 const sample=host+'extension-test.html';
 const demo=await collect(browser,sample,sample,{prepare:async(page,side)=>{
  if(side==='after')await page.getByRole('button').click();
 }});
 assert.equal(demo.rows[0].before.excess,86);
 assert.equal(demo.rows[0].after.excess,0);
 assert.equal(demo.rows[0].changes.find(c=>c.rule==='contrast').fixed,1);
 assert.deepEqual(compare([['contrast','p'],['contrast','q']],[['contrast','p'],['contrast','z']]),[{rule:'contrast',new:1,same:1,fixed:1}]);
 const script='window.proDemo='+JSON.stringify(demo)+';\n';
 await writeFile(join(output,'demo.js'),script);
 await writeFile(join(site,'pro/demo.js'),script);
 const result=await collect(browser,host+'previous.html',host+'extension.html',{evidence:true});
 assert(result.rows.every(r=>r.pixelChange>0));
 assert(demo.rows.every(r=>!r.before.image&&!r.after.image));
 assert(!JSON.stringify(result).includes(host));
 await writeFile(join(output,'comparison.json'),JSON.stringify(result));
 console.table(result.rows.map(r=>[r.width,r.before.score,r.after.score,r.changes.length]));
 const page=await browser.newPage({viewport:{width:1360,height:960}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(5000);
 await page.goto(host+'pro/index.html');
 await page.evaluate(()=>document.fonts.ready);
 assert.match(await page.locator('#findings').innerText(),/کنتراست/);
 await page.screenshot({path:join(output,'dashboard.png'),fullPage:true});
 await page.goto(host+'pro/index.html?check=1#scan='+encodeURIComponent(JSON.stringify({
  score:56,width:1280,height:800,excess:12,groups:[['contrast',2]]
 })));
 await page.locator('#snapshot').waitFor();
 assert(!page.url().includes('#'));
 assert.match(await page.locator('#scanStats').innerText(),/56/);
 assert(await page.locator('.layout').isHidden());
 await page.locator('#manage').click();
 await page.locator('#alias').fill('sample');
 await page.locator('#saveProject').click();
 await page.reload();
 await page.locator('#manage').click();
 await page.locator('#records summary').click();
 await page.getByText('باز کردن',{exact:true}).click();
 assert(await page.locator('#snapshot').isVisible());
 await page.locator('#reset').click();
 await page.locator('#manage').click();
 await page.locator('#filter').selectOption('new');
 assert.match(await page.locator('#findings').innerText(),/ثبت نشده/);
 await page.locator('#widths button').last().click();
 await page.locator('#file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await page.locator('#error').getByText(/نامعتبر/).waitFor();
 await page.locator('#file').setInputFiles(join(output,'comparison.json'));
 await page.locator('#source').getByText(/واردشده/).waitFor();
 assert.equal(await page.locator('#photos img').count(),2);
 await page.locator('#name').fill('RTL Vibe UI');
 await page.locator('#title').fill('صفحهٔ معرفی افزونهٔ کروم');
 await page.locator('#color').fill('#006954');
 await page.locator('#upload').setInputFiles('extension/icons/128.png');
 await page.locator('#logo').waitFor();
 await page.locator('#manage').click();
 await page.locator('#saveProject').click();
 const stored=await page.evaluate(()=>localStorage.getItem('rtl-audit.projects.v1'));
 assert.equal(JSON.parse(stored).length,2);
 assert.doesNotMatch(stored,/base64|RTL Vibe UI|data:image/);
 await page.locator('#records summary').click();
 page.once('dialog',dialog=>dialog.accept());
 await page.getByText('حذف نتیجه',{exact:true}).first().click();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('rtl-audit.projects.v1')).length),1);
 await page.emulateMedia({media:'print'});
 await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())));
 await page.pdf({path:join(output,'client.pdf'),printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font:10px Arial;width:100%;text-align:center">RTL Audit Pro &nbsp; · &nbsp; <span class="pageNumber"></span> / <span class="totalPages"></span></div>'});
 await page.emulateMedia({media:'screen'});
 for(const file of ['index.html','pricing.html']){
  await page.goto(host+'pro/'+file);
  for(const width of [320,768,1440]){
   await page.setViewportSize({width,height:900});
   await page.evaluate(()=>document.fonts.ready);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file+' overflow '+width);
  }
 }
 await page.locator('form button').click();
 assert(await page.locator('#preview').isHidden());
 for(const s of await page.locator('select:not(#channel)').all())await s.selectOption({index:1});
 await page.locator('#channel').selectOption('github');
 await page.locator('[type="checkbox"]').check();
 await page.locator('form button').click();
 const url=new URL(await page.locator('#send').getAttribute('href'));
 assert.equal(url.origin+url.pathname,'https://github.com/alinanakar-click2all/rtl-vibe-ui/issues/new');
 assert.match(url.searchParams.get('body'),/توسعه‌دهنده/);
 await page.locator('[type="checkbox"]').uncheck();
 assert(await page.locator('#preview').isHidden());
 if(await page.locator('#channel option[value=mail]').isEnabled()){
  await page.locator('#channel').selectOption('mail');
  await page.locator('[type="checkbox"]').check();
  await page.locator('form button').click();
  assert.match(await page.locator('#send').getAttribute('href'),/^mailto:[^?]+@[^?]+\?subject=/);
 }
 await page.screenshot({path:join(output,'pricing.png'),fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('Dashboard, pricing, trial, evidence and print passed');
}finally{await browser.close();server.close()}
