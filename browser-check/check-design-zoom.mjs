// Isolated Chrome profiles. Verify effective zoom before measuring any result.
import {chromium} from '@playwright/test';
import {mkdtemp, mkdir, writeFile, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const [root,results,output] = process.argv.slice(2);
if (!output) throw new Error('Usage: node browser-check/check-design-zoom.mjs INPUT MEASUREMENTS NEW_JSON');
const {runs}=JSON.parse(await readFile(results,'utf8'));
const measurements=[];
let normal;
for(const zoom of [1,2]){
  const dir=await mkdtemp(join(tmpdir(),'rtl-zoom-'));
  await mkdir(join(dir,'Default'));
  const preferences={partition:{default_zoom_level:{x:Math.log(zoom)/Math.log(1.2)}}};
  await writeFile(join(dir,'Default','Preferences'),JSON.stringify(preferences));
  const context=await chromium.launchPersistentContext(dir,{
    channel:'chrome',headless:true,viewport:null,acceptDownloads:false,serviceWorkers:'block',
    args:['--window-size=1440,960','--force-device-scale-factor=1']
  });
  try {
    const assets=new Map();
    const headers={'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src data:; form-action 'none'; base-uri 'none'"};
    await context.route('**/*',route=>{
      const asset=assets.get(route.request().url());
      return asset?route.fulfill({...asset,headers}):route.abort();
    });
    for(const run of runs){
      assert.match(run.id,/^[ABC]-V[1-4]-[123]$/);
      const html=await readFile(join(root,run.id,'index.html'));
      assert.equal(createHash('sha256').update(html).digest('hex'),run.htmlHash);
      const origin='https://'+run.id.toLowerCase()+'.invalid/';
      assets.clear();
      assets.set(origin,{body:html,contentType:'text/html;charset=utf-8'});
      for(const [name,type] of [['vazirmatn.css','text/css'],['Vazirmatn.woff2','font/woff2']]){
        assets.set(origin+'fonts/'+name,{body:await readFile(new URL('../skills/rtl-vibe-ui/assets/fonts/'+name,import.meta.url)),contentType:type});
      }
      const page=await context.newPage();
      try{
        await page.goto(origin);
        const info=await page.evaluate(async()=>{
          await document.fonts.ready;
          const root=document.documentElement;
          const hiddenLinks=[...document.querySelectorAll('a')].filter(el=>
            getComputedStyle(el).clipPath!=='none');
          const revealed=[];
          for(const link of hiddenLinks){
            link.focus();
            const box=link.getBoundingClientRect();
            revealed.push(document.activeElement===link && box.width>1 && box.height>1 &&
              box.top>=0 && box.bottom<=innerHeight && box.left>=0 && box.right<=root.clientWidth &&
              getComputedStyle(link).clipPath==='none');
          }
          const clipped=[...document.querySelectorAll('button, h1, label, a')].filter(el=>
            el.clientWidth && el.scrollWidth>el.clientWidth+1 &&
            ['clip','hidden'].includes(getComputedStyle(el).overflowX)
          ).map(el=>el.tagName);
          return {outer:outerWidth,width:innerWidth,ratio:devicePixelRatio,revealed,
            overflow:Math.max(0,root.scrollWidth-root.clientWidth),clipped};
        });
        if(zoom===1) normal??=info;
        assert.equal(info.outer,normal.outer);
        assert.equal(info.ratio,zoom);
        assert.ok(Math.abs(info.width*zoom-normal.width)<=1);
        measurements.push({id:run.id,zoom,...info});
      }finally{await page.close()}
    }
  }finally{await context.close()}
}
await writeFile(output,JSON.stringify(measurements,null,2)+'\n',{flag:'wx'});
console.log('Views',measurements.length,'review',measurements.filter(v=>v.overflow||v.clipped.length||v.revealed.includes(false)));
