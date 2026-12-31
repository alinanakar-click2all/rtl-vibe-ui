import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=new URL('../docs/images/navigation-review/',import.meta.url);
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:process.env.CI?undefined:'chrome'});
const url=new URL('../skills/rtl-vibe-ui/examples/navigation-lab.html',import.meta.url).href;
try{
 const p=await browser.newPage({locale:'fa-IR'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);
 const shot=name=>p.screenshot({path:fileURLToPath(new URL(name+'.png',dir)),fullPage:true});
 for(const width of [1280,390]){
  await p.setViewportSize({width,height:900});
  await shot('after-'+width);
 }
 await p.setViewportSize({width:1280,height:900});
 await p.addScriptTag({path:fileURLToPath(new URL('./node_modules/axe-core/axe.min.js',import.meta.url))});
 for(let i=0;i<8;i++){
  await p.selectOption('#pattern',String(i));
  if(i===3||i===7)await p.click('#menu');
  if(i===5)await p.evaluate(()=>{navigate('inv00125',false);navigate('inv00126',false)});
  if(i===7)await p.setViewportSize({width:390,height:844});
  const result=await p.evaluate(async()=>{
   const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
   return {issues:r.violations.map(v=>[v.id,v.nodes[0].target]),manual:r.incomplete.map(v=>[v.id,v.nodes[0].target])};
  });
  console.log(i,JSON.stringify(result));
  await shot('mode-'+i);
  if(await p.locator('#pop').isVisible())await p.keyboard.press('Escape');
 }
 await p.setViewportSize({width:1280,height:900});
 await p.selectOption('#pattern','2');
 await p.evaluate(()=>navigate('home',false));
 await p.click('#open');await p.fill('#query','فاکتور');await shot('search');await p.click('#close');
 for(const a of await p.locator('#content a[target=_blank]').all()){
  const popup=p.context().waitForEvent('page',{timeout:6000});await a.click();const linked=await popup;
  await linked.waitForLoadState();console.log(await linked.title());await linked.close();
 }
 if(await p.locator('#content a[target=_blank]').count()!==4)throw Error('lab count');
 await p.reload();await p.evaluate(()=>document.fonts.ready);
 const runs=await p.evaluate(async()=>{
  async function measure(name,fn){
   const times=[];
   for(let i=0;i<6;i++){
    const t=performance.now();
    const pass=await fn();void document.body.offsetHeight;
    if(!pass)throw Error(name);
    if(i)times.push(+(performance.now()-t).toFixed(2));
   }
   times.sort((a,b)=>a-b);
   return {name,median:times[2],max:times[4],times};
  }
  const metrics=[];
  const data=Array.from({length:100000},(_,i)=>({id:'s'+i,name:'سند فروش '+i,alias:'document',code:String(i),g:1,parent:i?'s'+Math.floor((i-1)/5):null}));
  for(const n of [20,100,500,1000]){
   const slice=data.slice(0,n);
   metrics.push(await measure('menu-'+n,()=>{
    $('links').innerHTML=slice.map(link).join('');
    return $('links').childElementCount===n;
   }));
  }
  const tree=data.slice(0,10000);
  metrics.push(await measure('tree-10000',()=>audit(tree).length===0&&search('۹۹۹۹',tree)[0].id==='s9999'));
  const start=performance.now(),indexed=indexTerms(data);
  const buildMs=+(performance.now()-start).toFixed(2);
  metrics.push({...await measure('search-100000',()=>search('۹۹۹۹۹',indexed)[0].id==='s99999'),buildMs});
  function reset(){tabs=['home'];state.clear();recent=[];active='home'}
  metrics.push(await measure('tabs-50',()=>{
   reset();for(const x of records.slice(0,49))navigate(x.id,false);
   return tabs.length===50&&$('tabs').childElementCount===50;
  }));
  metrics.push(await measure('switch-100',async()=>{
   reset();const tasks=[];
   for(let i=0;i<100;i++){
    const id=i%2?'stock':'customers';navigate(id,false);tasks.push(late(id,0));
   }
   const accepted=await Promise.all(tasks);
   return accepted.filter(Boolean).length===1&&accepted[99]&&$('reply').textContent.endsWith('موجودی کالا');
  }));
  return metrics;
 });
 if(errors.length)throw Error(errors.join('\n'));
 const out={browser:browser.version(),unit:'ms',runs};
 console.log(JSON.stringify(out));writeFileSync(new URL('timing.json',dir),JSON.stringify(out,null,2)+'\n');
}finally{await browser.close()}
