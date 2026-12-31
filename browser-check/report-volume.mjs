import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=new URL('../skills/rtl-vibe-ui/examples/',import.meta.url);
const out=new URL('../docs/report-review/',import.meta.url);
mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage();
 await p.goto(new URL('navigation-lab.html',root).href);
 await p.addScriptTag({path:fileURLToPath(new URL('report-xlsx.js',root))});
 const runs=[];
 for(const n of [100000,500000]){
 const dl=p.waitForEvent('download',{timeout:240000});
 const stats=await p.evaluate(async n=>{
 const t=performance.now(),rows=Array.from({length:n},(_,i)=>[String(i+1).padStart(18,'0'),'کالای آزمایشی',i%1000]);
 let heap=0;
 const blob=await workbook({title:'فروش آزمایشی',columns:['کد','شرح','تومان'],rows,sums:[2]},async()=>{heap=Math.max(heap,performance.memory.usedJSHeapSize);await new Promise(r=>setTimeout(r,0))});
 const link=document.createElement('a');link.download='load.xlsx';link.href=URL.createObjectURL(blob);link.click();
 return {n,ms:Math.round(performance.now()-t),heap,bytes:blob.size};
 },n);
 const d=await dl;
 console.log(stats);runs.push(stats);await d.saveAs(fileURLToPath(new URL(n+'.xlsx',out)));
 }
 writeFileSync(new URL('xlsx-times.json',out),JSON.stringify(runs));
}finally{await b.close()}
