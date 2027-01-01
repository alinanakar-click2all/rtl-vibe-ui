// Local visual evidence for the fictional lab. Never navigate to a live site.
import {chromium} from '@playwright/test';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

const phase=process.argv[2]??'current';
assert.ok(['before','after','current'].includes(phase));
const output=new URL('../docs/images/operational-review/',import.meta.url);
mkdirSync(output,{recursive:true});
const file=name=>fileURLToPath(new URL(name,output));
const origin='https://lab.invalid';
const root=new URL('../skills/rtl-vibe-ui/',import.meta.url);
// Optionally replay only the previous presentation against the same fixtures.
const revision=process.argv[3];
if(revision)assert.ok(phase==='before'&&/^[a-f0-9]{7,40}$/.test(revision));
const assets=new Set(['examples/operational-lab.html','examples/operational-lab.css',
  'examples/operational-lab.mjs','examples/operational-fixtures.mjs',
  'assets/fonts/vazirmatn.css','assets/fonts/Vazirmatn.woff2']);
const browser=await chromium.launch({channel:process.env.CI?undefined:'chrome'});
try{
  const report={browser:browser.version(),samples:[]};
  for(const [width,height,theme] of [[1440,940,'light'],[390,844,'light'],[1440,940,'dark'],[320,740,'light']]){
    const page=await browser.newPage({viewport:{width,height},locale:'fa-IR',deviceScaleFactor:1,reducedMotion:'reduce'});
    await page.route('**/*',route=>{
      const url=new URL(route.request().url()),path=url.pathname.slice(1);
      if(url.origin!==origin||!assets.has(path))return route.abort();
      if(revision&&/\.(css|html)$/.test(path)&&path.startsWith('examples/')){
        const body=execFileSync('git',['show',revision+':skills/rtl-vibe-ui/'+path],
          {cwd:fileURLToPath(root)});
        return route.fulfill({body,contentType:path.endsWith('html')?'text/html; charset=utf-8':'text/css'});
      }
      return route.fulfill({path:fileURLToPath(new URL(path,root))});
    });
    await page.goto(origin+'/examples/operational-lab.html');
    await page.waitForSelector('#list-status[data-state=ready]');
    if(theme==='dark')await page.click('#theme');
    const metrics=await page.evaluate(async()=>{
      await document.fonts.ready;
      const rect=sel=>document.querySelector(sel).getBoundingClientRect();
      const clipped=[...document.querySelectorAll('button,label,h1,h2')].filter(e=>
        e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.tagName);
      const headings=['#form-heading','#directory-heading'].map(rect);
      // Only for the lab's opaque sRGB search field and placeholder.
      function luminance(css){
        if(!/^rgb\(/.test(css))throw Error('Requires opaque RGB');
        const [r,g,b]=css.match(/\d+/g).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
        return .2126*r+.7152*g+.0722*b;
      }
      const input=document.querySelector('#search'),hint=getComputedStyle(input,'::placeholder');
      if(hint.opacity!=='1')throw Error('Requires opaque placeholder');
      const fg=luminance(hint.color),bg=luminance(getComputedStyle(input).backgroundColor);
      const panels=[...document.querySelectorAll('main>.card')].map(e=>{
        const s=getComputedStyle(e);
        return [s.backgroundColor,s.borderRadius,s.boxShadow].join('/');
      });
      return {
        hintContrast:+((Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)).toFixed(2),
        repeatedShell:panels.length>=3&&new Set(panels).size===1,
        font:[...document.fonts].some(f=>f.family.includes('Vazirmatn')&&f.status==='loaded'),
        overflow:document.documentElement.scrollWidth-innerWidth,clipped,
        headingOffset:innerWidth>=900?Math.round(Math.abs(headings[0].top-headings[1].top)):null,
        submitBottom:Math.ceil(rect('#submit-draft').bottom),
        rowsVisible:[...document.querySelectorAll('#rows tr')].filter(e=>e.getBoundingClientRect().bottom<=innerHeight).length,
        firstViewAction:rect('#submit-draft').bottom<=innerHeight
      };
    });
    report.samples.push({width,height,theme,...metrics});
    if(width!==320)await page.screenshot({path:file(phase+'-'+width+'-'+theme+'.png'),animations:'disabled'});
    // Alternative compositions are sketches, never changes to the installed example.
    if(phase==='after' && width===1440 && theme==='light'){
      const concepts={
        sequence:`
          .inventory .top {background:#292c40}
          .inventory .shipment {display:none}
          .inventory main {display:flex;flex-direction:column;max-width:62rem;align-items:stretch}
          .inventory .card {border:0;border-radius:0;border-inline-start:5px solid #c46a36}
          #draft {display:grid;grid-template-columns:1fr auto;gap:0 2rem;align-items:end}
          #draft .tabs {grid-column:1/-1}
          #form-status:empty {display:none}
        `,
        ledger:`
          .inventory .top {background:white;color:#192b2d;border-bottom:3px solid #145f60}
          .inventory .top :is(.eyebrow,#scope-status) {color:#145f60}
          .inventory .shipment {width:8rem}
          .inventory main {grid-template-columns:22rem minmax(0,1fr);max-width:82rem}
          .inventory .card {background:transparent;border:0;border-radius:0;padding:1rem}
          .inventory [aria-labelledby=directory-heading] {background:white;border-top:4px solid #145f60}
          .inventory .section-head {margin-bottom:0}
          .inventory td {padding-block:.25rem}
        `
      };
      for(const [name,content] of Object.entries(concepts)){
        const style=await page.addStyleTag({content});
        await page.screenshot({path:file('concept-'+name+'.png'),animations:'disabled'});
        await style.evaluate(el=>el.remove());
      }
    }
    await page.close();
  }
  console.table(report.samples);
  for(const s of report.samples){
    if(s.hintContrast<4.5) console.warn('Inspect search placeholder',s.width,s.theme);
    if(s.repeatedShell) console.warn('Review equal emphasis across different tasks',s.width,s.theme);
  }
  if(phase==='after'&&existsSync(file('before.json'))){
    const baseline=JSON.parse(readFileSync(file('before.json')));
    assert.equal(report.samples.length,baseline.samples.length);
    assert.equal(report.browser,baseline.browser,'Recapture both states with the same browser');
    for(const [i,s] of report.samples.entries()){
      const old=baseline.samples[i];
      for(const key of ['width','height','theme'])assert.equal(s[key],old[key]);
      s.lostAction=Boolean(old.firstViewAction&&!s.firstViewAction);
      s.lostRows=Math.max(0,old.rowsVisible-s.rowsVisible);
      if(s.lostAction||s.lostRows)
        console.warn('Review lost first-screen content',s.width,s.theme);
    }
  }
  writeFileSync(file(phase+'.json'),JSON.stringify(report,null,2)+'\n');
  for(const s of report.samples){
    assert.ok(s.font);assert.equal(s.overflow,0);assert.deepEqual(s.clipped,[]);
    if(phase!=='before')assert.ok(s.hintContrast>=4.5);
  }
}finally{await browser.close()}
