// Run from the repository root. Measures rAF scheduling in a local synthetic scene.
import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const folder=new URL('../docs/images/motion-review/',import.meta.url);
mkdirSync(folder,{recursive:true});
const file=name=>fileURLToPath(new URL(name,folder));
const browser=await chromium.launch({channel:process.env.CI?undefined:'chrome'});
const result={browser:browser.version(),unit:'ms between requestAnimationFrame callbacks',runs:[]};
try{
  for(const width of [1280,390]){
    const page=await browser.newPage({viewport:{width,height:900},locale:'fa-IR',reducedMotion:'no-preference'});
    await page.goto(new URL('../skills/rtl-vibe-ui/examples/motion-lab.html',import.meta.url).href);
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().map(a=>a.finished));});
    const shot=name=>page.screenshot({path:file(name+'.png'),fullPage:true});
    await shot('hero-'+width);
    for(const reduced of [false,true]){
      await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
      for(const ms of [0,480,980]){
        await page.evaluate(t=>{play();for(const a of document.getAnimations()){a.pause();a.currentTime=t;}},ms);
        await page.locator('#stage').screenshot({path:file([width,reduced?'reduced':'motion',ms].join('-')+'.png')});
      }
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
    for(const id of ['hero','chart','shop']){
      await page.locator('[data-scene='+id+']').click();
      await page.locator('#'+id).waitFor();
      const stats=await page.evaluate(async()=>{
        const intervals=[];
        for(let i=0;i<4;i++){
          play();
          await Promise.all(document.getAnimations().map(a=>a.finished));
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
          if(i)intervals.push(...samples);
        }
        intervals.sort((a,b)=>a-b);
        const p=q=>Number(intervals[Math.floor(q*(intervals.length-1))].toFixed(1));
        return {n:intervals.length,median:p(.5),p95:p(.95),over50:intervals.filter(t=>t>50).length};
      });
      result.runs.push({width,id,...stats});
      if(id!=='hero')await shot(id+'-'+width);
    }
    await page.close();
  }
  console.table(result.runs);
  writeFileSync(file('timing.json'),JSON.stringify(result,null,2)+'\n');
}finally{await browser.close()}
