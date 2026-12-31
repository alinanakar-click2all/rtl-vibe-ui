// Independent browser journeys using only synthetic fixtures from the skill under test.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = process.env.SKILL_ROOT || fileURLToPath(new URL('../skills/rtl-vibe-ui/', import.meta.url));
const lab = name => pathToFileURL(join(root, 'examples', name + '-lab.html')).href;
const browser = await chromium.launch(process.env.CI ? {} : {channel:'chrome'});
const issues = [];
try {
  const ctx = await browser.newContext({locale:'fa-IR', reducedMotion:'reduce', viewport:{width:1280,height:890}});
  ctx.setDefaultTimeout(5000);
  await ctx.route(/^https?:/, route => {
    issues.push(route.request().url());
    return route.abort();
  });
  const p = await ctx.newPage(), q = await ctx.newPage();
  for (const page of [p,q]) page.on('pageerror', e => issues.push(e.message));
  const select = (page, id, index) => page.selectOption('#'+id,{index});
  const follow = async (from, selector, target=q) => {
    const link = from.locator(selector);
    assert(await link.isVisible(), selector);
    await target.goto(await link.evaluate(a=>a.href));
  };
  async function audit(page, name) {
    await page.bringToFront();
    await page.addScriptTag({url:new URL('node_modules/axe-core/axe.min.js',import.meta.url).href});
    for (const width of [320,1280]) {
      await page.setViewportSize({width,height:820});
      const result = await page.evaluate(async () => {
        await document.fonts.ready;
        const html = document.documentElement;
        const {violations} = await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
        return [html.lang.split('-')[0], getComputedStyle(document.body).direction,
          html.scrollWidth-innerWidth, violations.map(v=>[v.id,v.nodes[0].target])];
      });
      if (JSON.stringify(result)!==JSON.stringify(['fa','rtl',0,[]])) issues.push([name,width,result]);
      console.log(name,width,JSON.stringify(result));
    }
  }

  await p.goto(lab('identity'));
  await select(p,'scene',5);
  await p.click('#connect');
  await audit(p,'identity');
  await p.setViewportSize({width:375,height:790});
  await p.evaluate(()=>window.scrollTo(0,0));
  const status = await p.locator('#status').boundingBox();
  const submitButton = await p.locator('#submitOrder').boundingBox();
  if (!status.height || status.y+status.height>submitButton.y) issues.push('status covers workspace action');
  await p.setViewportSize({width:1280,height:890});
  await follow(p,'#forms');
  const draft = 'پیش‌نویس آزمایشی فروش';
  await q.fill('#buyer',draft);
  await q.reload();
  assert.equal(await q.inputValue('#buyer'),draft);
  await follow(p,'#navigation');
  await q.click('#star');
  const pinned = () => q.getAttribute('#star','aria-pressed');
  assert.equal(await pinned(),'true');
  for (const [field,index,initial] of [['actor',2,1],['actor',4,1],['branch',1,0],['org',1,0]]) {
    await select(p,field,index);
    await follow(p,'#forms');
    assert.equal(await q.inputValue('#buyer'),'',field+' '+index+' exposed a different draft');
    if (index===2) assert(await q.isDisabled('#submit'));
    await follow(p,'#navigation');
    assert.equal(await pinned(),'false',field+' '+index+' inherited a pin');
    if (field!=='actor') {
      assert(await q.isDisabled('#'+field));
      assert.equal(await q.locator('#'+field).evaluate(s=>s.selectedIndex),index);
    }
    if (index===2) {
      assert(await q.evaluate(()=>!allowed(by.get('create')) && search('ثبت فاکتور').length===0));
      await audit(q,'navigation');
    }
    await select(p,field,initial);
  }
  await follow(p,'#navigation');
  assert.equal(await pinned(),'true');
  await follow(p,'#forms');
  assert.equal(await q.inputValue('#buyer'),draft);
  await p.click('#submitOrder');
  assert(await p.isHidden('#approve'));
  await select(p,'actor',0);
  await p.click('#approve');
  await select(p,'actor',2);
  await follow(p,'#report');
  assert.match(await q.innerText('#view'),/۱۲۵٬۰۰۰/);
  assert(await q.isEnabled('#print'));
  assert(await q.isDisabled('#excel') || await q.isHidden('#excel'));
  await follow(p,'#dashboard');
  assert(await q.isHidden('#csv'));
  await select(p,'actor',1);
  await p.click('#revokeLive');
  assert(await p.isHidden('#dashboard') && await p.isHidden('#report'));
  await follow(p,'#navigation');
  assert(await q.evaluate(()=>!allowed(by.get('report'))));
  await select(p,'actor',0);
  await p.click('#revokeLive');
  await follow(p,'#forms');
  await q.click('#sample');
  await q.click('#submit');
  await q.waitForFunction(()=>document.querySelector('#phase').innerText.includes('بررسی مدیر'));
  await select(q,'role',1);
  await q.click('#approve');
  assert.match(await q.innerText('#phase'),/تأیید نهایی/);
  assert(await q.isHidden('#reportDemo'));
  console.log('identity snapshots, role changes and navigation OK');

  await p.goto(lab('forms'));
  await p.click('#sample');
  const submit = async () => {
    await p.click('#submit');
    await p.waitForFunction(()=>document.querySelector('#phase').innerText.includes('بررسی مدیر'));
  };
  await submit();
  await select(p,'role',1);
  await p.fill('#reason','بازبینی تعداد');
  await p.click('#revise');
  await select(p,'role',0);
  assert.equal(await p.inputValue('#qty1'),'۲');
  await submit();
  assert.match(await p.innerText('#phase'),/نسخهٔ ۲/);
  await select(p,'role',1);
  await p.click('#approve');
  assert.match(await p.innerText('#phase'),/تأیید نهایی/);
  await audit(p,'forms');
  await follow(p,'#reportDemo');
  await follow(q,'#sampleInvoice a');
  assert.match(await q.innerText('#view'),/۹۰۰٬۰۰۰/);
  console.log('revision, approval and sample report link OK');

  await p.goto(lab('communication'));
  await q.goto(lab('communication'));
  await p.evaluate(()=>read(2,true));
  await q.waitForFunction(()=>pref().read.has(2));
  await q.close();
  await p.click('#journey');
  for (let step=1;step<=15;step++) {
    const pending = step===14 && p.waitForEvent('download');
    await p.click('#step');
    await p.waitForFunction(i=>store().step===i,step);
    if (pending) {
      const file = await pending;
      assert.match(file.suggestedFilename(),/\.xlsx$/i);
      const chunks = [];
      for await (const chunk of await file.createReadStream()) chunks.push(chunk);
      assert.equal(Buffer.concat(chunks).subarray(0,2).toString(),'PK');
    }
  }
  assert.deepEqual(await p.evaluate(()=>[store().total,store().approved,store().done.has(1),store().step]),[900000,true,true,15]);
  await audit(p,'communication');
  await select(p,'org',1);
  assert.equal(await p.evaluate(()=>store().step),0);
  console.log('two-tab read, 15 stages and download signature OK');

  await p.goto(lab('archive'));
  await p.focus('#preview');
  await p.keyboard.press('Enter');
  const focus = () => p.evaluate(()=>document.activeElement.id);
  assert.equal(await focus(),'close');
  await p.keyboard.press('Escape');
  assert.equal(await focus(),'preview');
  await p.click('[data-go="18"]');
  for (let step=1;step<=20;step++) {
    await p.click('#step');
    await p.waitForFunction(i=>db().steps.length===i,step);
  }
  assert.deepEqual(await p.evaluate(()=>[db().steps.length,db().total,db().messages.length,db().bindings['فاکتور ۰۰۱۲۵'].length]),[20,900000,2,3]);
  await audit(p,'archive');
  await select(p,'role',1);
  assert(await p.evaluate(()=>!manager()&&!document.querySelector('#delete')));
  await select(p,'org',1);
  assert.equal(await p.evaluate(()=>db().steps.length),0);
  console.log('keyboard preview, 20 archive stages and scope switch OK');
  assert.deepEqual(issues,[]);
} finally {
  await browser.close();
}
