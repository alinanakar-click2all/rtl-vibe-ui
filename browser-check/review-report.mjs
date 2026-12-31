import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=new URL('../skills/rtl-vibe-ui/examples/',import.meta.url);
const dir=new URL('../docs/report-review/',import.meta.url);
mkdirSync(dir,{recursive:true});
const path=name=>fileURLToPath(new URL(name,dir));
const b=await chromium.launch(process.env.CI ? {} : {channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:1280,height:940}});
 p.setDefaultTimeout(12000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const pick=(key,index)=>p.selectOption('#'+key,{index});
 await p.goto(new URL('report-lab.html',root).href);await p.evaluate(()=>document.fonts.ready);
 async function exportBoth(name){
  const download=p.waitForEvent('download');await p.click('#excel');await (await download).saveAs(path(name+'.xlsx'));
  await p.evaluate(()=>prepare());
  assert(await p.locator('article').count(),name+' overflow');
  await p.pdf({path:path(name+'.pdf'),printBackground:true,preferCSSPageSize:true,tagged:true,outline:true});
  await p.evaluate(()=>show());
 }
 await p.screenshot({path:path('after.png')});
 await exportBoth('invoice');
 const sizes=[];
 for(let i=0;i<10;i++){
  await pick('kind',i);
  const x=await p.evaluate(()=>{prepare();const a=document.querySelector('article');return [current.title,!!a,a?.clientHeight,a?.scrollHeight]});
  console.log(x);assert(x[1]);await p.evaluate(()=>show());
 }
 for(const i of [0,1,2,3,4,5,6,7,8]){
  await pick('kind',i===8?9:i>=6?8:0);await pick('size',i);
  const size=await p.evaluate(()=>{prepare();return [val('size'),document.querySelectorAll('article').length]});
  console.log(size);assert(size[1]);
  await p.pdf({path:path('size-'+i+'.pdf'),printBackground:true,preferCSSPageSize:true,tagged:true});
  sizes.push(size);
 }
 await pick('kind',4);await pick('count',1);await pick('group',1);
 await p.screenshot({path:path('group.png')});
 await exportBoth('sales');
 const runs=[];
 for(const n of [100,1000,10000,100000]){
  const r=await p.evaluate(n=>{
   const start=performance.now();$('count').value=String(n);refresh();
   return {n,ms:performance.now()-start,height:$('pages').offsetHeight,rows:current.rows.length,pages:current.blocks.length,total:current.totals.at(-1),heap:performance.memory.usedJSHeapSize}
  },n);assert.equal(r.rows,n);runs.push(r);console.log(r);
 }
 await pick('group',0);await pick('count',0);
 for(const n of [100,500]){
  const t=Date.now();
  const stats=await p.evaluate(n=>{
   current=model(4,n*19);current.blocks=plan(current);current.totals=current.columns.map((_,j)=>current.sums.includes(j)?sum(current.rows,j):null);
   prepare();return [current.blocks.length,document.querySelectorAll('article').length]
  },n);console.log(stats);assert.equal(stats[1],n);
  const pdf=await p.pdf({path:path('pages-'+n+'.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true});
  runs.push({pages:n,ms:Date.now()-t,bytes:pdf.length});console.log(runs.at(-1));
 }
 writeFileSync(path('times.json'),JSON.stringify({browser:b.version(),sizes,runs},null,2));
 assert.deepEqual(errors,[]);
}finally{await b.close()}
