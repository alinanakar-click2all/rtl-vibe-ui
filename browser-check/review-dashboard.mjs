import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const dir=new URL('../docs/images/dashboard-review/',import.meta.url);
mkdirSync(dir,{recursive:true});
const file=name=>fileURLToPath(new URL(name,dir));
const browser=await chromium.launch({channel:process.env.CI?undefined:'chrome'});
try{
 const page=await browser.newPage({locale:'fa-IR'});
 await page.goto(new URL('../skills/rtl-vibe-ui/examples/dashboard-lab.html',import.meta.url).href);
 await page.evaluate(()=>document.fonts.ready);
 await page.addScriptTag({path:fileURLToPath(new URL('./node_modules/axe-core/axe.min.js',import.meta.url))});
 async function audit(){
  const issues=await page.evaluate(async()=>{
   const {violations,incomplete}=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
   return {violations:violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)]),manual:incomplete.map(v=>v.id)};
  });
  console.log(JSON.stringify(issues));
 }
 for(const width of [390,1280]){
  await page.setViewportSize({width,height:width===390?1450:930});
  await page.screenshot({path:file('after-'+width+'.png')});
  if(width===390)await audit();
 }
 for(let i=1;i<5;i++){
  await page.locator('#tabs button').nth(i).click();
  if(i===1)await page.selectOption('#kind','bar');
  if(i===2)await page.click('#theme');
  if(i===3)await page.click('#theme');
  if(i===4)await page.selectOption('#month','3');
  await page.screenshot({path:file('view-'+i+'.png'),fullPage:true});
  if(i===2)await audit();
 }
 await page.pdf({path:file('orders.pdf'),preferCSSPageSize:true,printBackground:true});
 await page.reload();
 await page.evaluate(()=>document.fonts.ready);
 const result={browser:browser.version(),runs:[]};
 for(const n of [0,1,100,1000,10000,100000]){
  const stats=await page.evaluate(n=>{
   const records=[];
   function timed(fn){
    const t=performance.now();
    fn();
    void document.body.offsetHeight;
    return performance.now()-t;
   }
   $('count').value=n;
   for(let i=0;i<8;i++){
    $('branch').value='';order='id';sign=1;
    const build=timed(dataset);
    const renderAll=timed(render);
    const sort=timed(()=>{if(n)$('sort').click()});
    const filter=timed(()=>{$('branch').value='0';render()});
    if(i)records.push({build,renderAll,sort,filter});
   }
   const report={n};
   for(const k of Object.keys(records[0])){
    const values=records.map(row=>row[k]).sort((a,b)=>a-b);
    report[k]=[values[3],values[6]].map(v=>Number(v.toFixed(2)));
   }
   return report;
  },n);
  result.runs.push(stats);
 }
 console.log(JSON.stringify(result));
 writeFileSync(file('timing.json'),JSON.stringify(result,null,2)+'\n');
}finally{await browser.close()}
