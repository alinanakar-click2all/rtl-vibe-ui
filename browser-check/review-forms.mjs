import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=new URL('../docs/images/forms-review/',import.meta.url);
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:process.env.CI?undefined:'chrome'});
const url=new URL('../skills/rtl-vibe-ui/examples/forms-lab.html',import.meta.url).href;
try{
 const p=await browser.newPage({locale:'fa-IR'});
 await p.goto(url);
 await p.evaluate(()=>document.fonts.ready);
 await p.click('#sample');await p.click('#add');await p.click('#sample');
 await p.fill('#qty2','۳');await p.fill('#price2','۲۰۰۰۰۰');await p.fill('#discount2','۰');
 for(const width of [1280,390]){
  await p.setViewportSize({width,height:900});
  await p.screenshot({path:fileURLToPath(new URL('after-'+width+'.png',dir)),fullPage:true});
 }
 await p.setViewportSize({width:1280,height:900});
 await p.addScriptTag({path:fileURLToPath(new URL('./node_modules/axe-core/axe.min.js',import.meta.url))});
 for(let i=0;i<8;i++){
  await p.locator('nav button').nth(i).click();
  await p.click('#sample');
  const issues=await p.evaluate(async()=>{
   const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
   return {issues:r.violations.map(v=>[v.id,v.nodes[0].target]),manual:r.incomplete.map(v=>v.id)};
  });
  console.log(i,JSON.stringify(issues));
 }
 await p.locator('nav button').nth(3).click();
 await p.click('#submit');await p.waitForFunction(()=>doc().state===1);
 await p.selectOption('#role',{index:1});
 await p.screenshot({path:fileURLToPath(new URL('approval.png',dir)),fullPage:true});
 await p.selectOption('#role',{index:0});
 await p.locator('nav button').nth(2).click();
 const runs=await p.evaluate(()=>{
  function measure(name,fn){
   const times=[];
   for(let i=0;i<6;i++){
    const t=performance.now();
    const actual=fn();
    void document.body.offsetHeight;
    if(actual!==true)throw Error(name);
    if(i)times.push(+(performance.now()-t).toFixed(2));
   }
   times.sort((a,b)=>a-b);
   return {name,median:times[2],max:times[4],times};
  }
  const records=[];
  const host=document.createElement('section');document.body.append(host);
  for(const n of [10,50,100,500]){
   records.push(measure('fields-'+n,()=>{
    host.innerHTML=Array.from({length:n},(_,i)=>'<label>مقدار '+i+'<input value="۱۲۳"></label>').join('');
    return Array.from(host.querySelectorAll('input')).filter(el=>scaled(el.value)===12300n).length===n;
   }));
  }
  host.remove();
  doc().lines=Array.from({length:1000},(_,i)=>({...line(i+1),item:'کالا',price:'1000'}));
  draw();
  records.push(measure('invoice-edit-1000',()=>{
   const input=$('qty500');input.value=input.value==='2'?'3':'2';
   input.dispatchEvent(new Event('input',{bubbles:true}));
   return $('total').textContent===money(BigInt(999+Number(input.value))*1000n);
  }));
  records.push(measure('lookup-10000',()=>search('P-10000')[0]?.startsWith('P-10000')));
  const csv=Array.from({length:100000},(_,i)=>i+',نمونه,۳').join('\n');
  records.push(measure('csv-100000',()=>{
   const r=parseRows(csv);return r.count===100000&&r.errors.length===0;
  }));
  return records;
 });
 const out={browser:browser.version(),unit:'ms',runs};
 console.log(JSON.stringify(out));writeFileSync(new URL('timing.json',dir),JSON.stringify(out,null,2)+'\n');
}finally{await browser.close()}
