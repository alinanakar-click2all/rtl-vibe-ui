import {chromium,firefox,webkit} from '@playwright/test';
import {fileURLToPath} from 'node:url';
import {mkdir,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const dest=process.argv[2];
if(!dest)throw new Error('Provide new output folder');
await mkdir(dest);
for(const engine of [chromium,firefox,webkit]){
 const browser=await engine.launch(engine===chromium&&!process.env.CI?{channel:'chrome'}:{});
 try{
  const p=await browser.newPage();
  const errors=[];
  p.setDefaultTimeout(5000);
  p.on('pageerror',err=>errors.push(err.message));
  const origin='https://rtl-site.invalid/';
  const files=[...(await readdir(new URL('../site/media/',import.meta.url))).map(f=>'site/media/'+f),
    'site/en.html','site/audit.html','site/audit-en.html','site/identity.html','site/identity-en.html','site/mark-mono.svg','site/index.html','site/app.js','site/style.css','site/mark.svg','site/wordmark.svg',
    'skills/rtl-vibe-ui/assets/fonts/vazirmatn.css','skills/rtl-vibe-ui/assets/fonts/Vazirmatn.woff2'];
  await p.route('**/*',route=>{
    const file=files.find(name=>origin+name===route.request().url());
    if(!file){errors.push('unexpected request');return route.abort()}
    return route.fulfill({path:fileURLToPath(new URL('../'+file,import.meta.url))});
  });
  await p.goto(origin+'site/index.html');
  await p.evaluate(()=>document.fonts.ready);
  assert(await p.evaluate(()=>[...document.fonts].some(f=>f.family==='Vazirmatn'&&f.status==='loaded')));
  await p.addScriptTag({path:fileURLToPath(new URL('../browser-check/node_modules/axe-core/axe.min.js',import.meta.url))});
  async function audit(state){
    const rules=await p.evaluate(async()=>{
      const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
      return {violations:r.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),incomplete:r.incomplete.map(v=>[v.id,v.nodes.map(n=>n.target)])};
    });
    console.log(engine.name(),state,JSON.stringify(rules));
    if(rules.violations.length) errors.push(state+' violations');
  }
  for(const w of [1440,1024,768,390,320]){
    await p.setViewportSize({width:w,height:900});
    if(engine===chromium) await p.screenshot({path:join(dest,w+'.png'),fullPage:true});
    for(const lang of ['en','fa']){
      await p.locator('#'+lang).click();
      const metrics=await p.evaluate(()=>[document.documentElement.scrollWidth,
        document.querySelector('.window').scrollWidth-document.querySelector('.window').clientWidth,
        document.querySelector('#rows tr:nth-child(2)').getBoundingClientRect().bottom-document.querySelector('.stage').getBoundingClientRect().top]);
      if(metrics[0]>w||metrics[1]>0||metrics[2]>560)errors.push([w,lang,...metrics]);
    }
  }
  await audit('fa');
  await p.fill('#query','INV-۲۷');
  assert.equal(await p.locator('#rows tr').count(),2);
  const second=p.locator('#rows button').nth(1);
  await second.focus();
  await p.keyboard.press('Enter');
  assert.match(await p.locator('#detailTitle').innerText(),/INV-27\/B/);
  await audit('dialog');
  await p.keyboard.press('Escape');
  assert(await second.evaluate(el=>document.activeElement===el));
  await p.click('#en');
  assert.equal(await p.inputValue('#query'),'INV-۲۷');
  assert.equal(await p.locator('#rows tr').count(),2);
  await audit('english');
  await p.fill('#query','zzz');
  await audit('empty');
  await p.click('#clear');
  assert.equal(await p.locator('#rows tr').count(),4);
  assert(await p.locator('#query').evaluate(el=>document.activeElement===el));
  await p.click('[data-case="2"]');
  assert.match(await p.innerText('#request'),/INV-27\/A/);
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedText=text}}}));
  await p.click('#copy');
  assert.equal(await p.evaluate(()=>window.copiedText),await p.textContent('#request'));
  for(const name of ['index','en','audit','audit-en','identity','identity-en']){
    await p.goto(origin+'site/'+name+'.html');
    await p.evaluate(()=>document.fonts.ready);
    await p.addScriptTag({path:fileURLToPath(new URL('../browser-check/node_modules/axe-core/axe.min.js',import.meta.url))});
    for(const w of [320,390,768,1024,1440]){
      await p.setViewportSize({width:w,height:900});
      if(await p.evaluate(()=>document.documentElement.scrollWidth)>w)errors.push([name,w,'overflow']);
      if(engine===chromium&&[390,1440].includes(w))await p.screenshot({path:join(dest,name+w+'.png')});
    }
    await audit(name);
    if(!['index','en'].includes(name))continue;
    assert.equal(await p.getAttribute('#orders','dir'),name==='en'?'ltr':'rtl');
    assert.equal((await p.innerText('.actions a[href="#install"]')).trim(),name==='en'?'Install skill':'نصب اسکیل');
    assert.match(await p.innerText('.version'),name==='en'?/v1\.2\.0 stable/:/v1\.2\.0 پایدار/);
    assert.match(await p.getAttribute('#install a.primary','href'),/\/tag\/v1\.2\.0$/);
    assert.match(await p.getAttribute('.version a','href'),/\/tag\/v1\.3\.0-rc\.1$/);
    assert.equal(await p.getAttribute('footer a:first-of-type','href'),name==='en'?'identity-en.html':'identity.html');
    assert(!/undefined/.test(await p.innerText('body')));
    assert.equal(await p.textContent('#install code'),'~/.codex/skills/rtl-vibe-ui/SKILL.md');
    const feedback=new URL(await p.getAttribute('#feedback .secondary','href'));
    assert.equal(feedback.origin+feedback.pathname,'https://github.com/alinanakar-click2all/rtl-vibe-ui/issues/new');
    assert.match(feedback.searchParams.get('body'),name==='en'?/Observed/:/نتیجه/);
    await p.fill('#query','INV-27');
    assert.equal(await p.locator('#rows tr').count(),2);
    const choice=p.locator('#rows button').nth(1);
    await choice.focus();
    await p.keyboard.press('Enter');
    assert.match(await p.innerText('#detailTitle'),/INV-27\/B/);
    await p.keyboard.press('Escape');
    assert(await choice.evaluate(el=>document.activeElement===el));
    await p.click(name==='en'?'#fa':'#en');
    assert.equal(await p.inputValue('#query'),'INV-27');
    assert.deepEqual(await p.locator('#rows td:first-child bdi').allTextContents(),['INV-27/A','INV-27/B']);
    await p.fill('#query','');
    assert.equal(await p.locator('#rows tr').count(),4);
    for(const n of [1,2,3,4]){
      await p.click('[data-scene="'+n+'"]');
      for(const size of [320,768,1440]){
        await p.click('[data-size="'+size+'"]');
        await p.locator('.pair').scrollIntoViewIfNeeded();
        for(const v of ['rc','stable']){
          const shot=p.locator('[data-build="'+v+'"]');
          assert.equal(await shot.locator('img').getAttribute('src'),'media/v'+n+'-'+v+'-'+size+'.png');
          assert.equal(await shot.locator('img').evaluate(async img=>{await img.decode();return img.naturalWidth}),size);
        }
      }
    }
    const active=p.locator('.shot').first();
    await active.focus();
    await p.keyboard.press('Enter');
    await p.waitForSelector('#zoom[open]');
    await audit(name+' zoom');
    await p.keyboard.press('Escape');
    assert(await active.evaluate(el=>document.activeElement===el));
  }
  console.log(engine.name(),JSON.stringify(errors));
  if(errors.length)process.exitCode=1;
 }finally{await browser.close()}
}
