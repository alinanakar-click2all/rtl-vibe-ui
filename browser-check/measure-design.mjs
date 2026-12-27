// Measure initial renders of local benchmark exports. No live product URLs.
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [, , root, output] = process.argv;
if (!root || !output) throw new Error('Usage: node browser-check/measure-design.mjs INPUT NEW_OUTPUT');
const digest = data => createHash('sha256').update(data).digest('hex');
const reviewIncomplete = process.argv.includes('--review-incomplete');
const extended = reviewIncomplete || process.argv.includes('--extended');
const paired=process.argv.includes('--paired');
const suite=process.argv.includes('--rc')?'rc':paired?'paired':'comparison';
const expected = reviewIncomplete ? JSON.parse(await readFile(new URL(
  '../docs/product/1.3.0/'+suite+'-results.json',
  import.meta.url),'utf8')).runs : [];
const reviewIds = new Map(expected.filter(run=>run.extra.axe.incomplete.length)
  .map(run=>[run.id,run.htmlHash]));
async function extendChecks(page,scenario) {
  const target = {
    V1:()=>page.locator('input:is([type=search],[type=text],:not([type]))').first(),
    V2:()=>page.locator('input[type=email]').first(),
    V3:()=>page.getByRole('button',{name:/بزرگ|افزایش|درشت|\+/}).first(),
    V4:()=>page.getByRole('button',{name:/افزودن|اضافه/}).first()
  }[scenario]();
  let tabs = null;
  for (let i=0;i<=24;i++) {
    if (await target.count() && await target.evaluate(el=>el===document.activeElement)) {
      tabs=i;
      break;
    }
    await page.keyboard.press('Tab');
  }
  await page.reload();
  await page.evaluate(()=>document.fonts.ready);
  const axe = await page.evaluate(async () => {
    const result = await window.axe.run(document,{
      runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
    });
    const details = result.incomplete.map(rule=>({id:rule.id,nodes:rule.nodes.map(node=>{
      const el = document.querySelector(node.target[0]);
      const style = el && getComputedStyle(el);
      let bg = null;
      const layers = [];
      for (let ancestor=el;ancestor;ancestor=ancestor.parentElement) {
        const s=getComputedStyle(ancestor);
        if (s.backgroundImage!=='none'||s.opacity!=='1'||s.backgroundColor.startsWith('rgba(') &&
            s.backgroundColor!=='rgba(0, 0, 0, 0)') layers.push(ancestor.tagName);
        if (!bg && s.backgroundColor.startsWith('rgb(')) bg=s.backgroundColor;
      }
      return {target:node.target,reason:node.failureSummary,text:el?.innerText?.slice(0,60),
        label:el?.getAttribute('aria-label'),color:style?.color,bg,layers};
    })}));
    return {version:window.axe.version,details,violations:result.violations.map(rule=>({
      id:rule.id,impact:rule.impact,targets:rule.nodes.map(node=>node.target)
    })),incomplete:result.incomplete.map(rule=>rule.id)};
  });
  if (reviewIncomplete && axe.details.length) {
    for (const rule of axe.details) for (const node of rule.nodes) {
      const el = page.locator(node.target[0]).first();
      await el.scrollIntoViewIfNeeded();
      node.observation = await el.evaluate(element=>{
        const svg = element instanceof SVGTextElement;
        const old = element.style.pointerEvents;
        const rect = element.getBoundingClientRect();
        const visible = document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
        const centered = element.contains(visible);
        const behind = new Set();
        if (svg) {
          element.style.pointerEvents='none';
          for(let i=0;i<element.getNumberOfChars();i++){
            const box=element.getExtentOfChar(i);
            const pt=new DOMPoint(box.x+box.width/2,box.y+box.height/2).matrixTransform(element.getScreenCTM());
            const layer=document.elementFromPoint(pt.x,pt.y);
            behind.add(layer?.tagName==='path'?getComputedStyle(layer).fill:'unknown');
          }
          element.style.pointerEvents=old;
        }
        const fg=svg?getComputedStyle(element).fill:getComputedStyle(element).color;
        return {centered,svg,fg,behind:[...behind]};
      });
      if (rule.id==='label-content-name-mismatch') node.accessible=await el.ariaSnapshot();
      if (node.observation.svg) {
        // Measure the rendered paint directly under lettering, not the SVG container.
          const visible=await el.screenshot();
          const previous=await el.evaluate(e=>{const v=e.style.opacity;e.style.opacity='0';return v});
        let pixels;
        try { pixels=await el.screenshot(); }
        finally { await el.evaluate((e,v)=>{e.style.opacity=v},previous); }
          node.backgroundSample=await page.evaluate(async images=>{
            const [plain,painted]=await Promise.all(images.map(async data=>{
              const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
              const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
              const ctx=new OffscreenCanvas(bitmap.width,bitmap.height).getContext('2d');
              ctx.drawImage(bitmap,0,0);
              return ctx.getImageData(0,0,bitmap.width,bitmap.height);
            }));
            const {width,height,data:rgba}=plain;
            if(width!==painted.width||height!==painted.height)throw new Error('Unstable SVG bounds');
          const colors=new Set();
            let sampled=0;
            for(let i=0;i<rgba.length;i+=4) {
              if([0,1,2].some(j=>rgba[i+j]!==painted.data[i+j])){
                colors.add('rgb('+rgba.slice(i,i+3).join(', ')+')');
                sampled++;
              }
            }
            return {width,height,sampled,colors:[...colors]};
          },[pixels,visible].map(b=>b.toString('base64')));
      }
    }
  }
  return {tabs,axe};
}
// Observe one keyboard path per scenario. Missing selectors mean manual review.
async function observe(page, scenario) {
  const action = pattern => page.getByRole('button', {name:pattern}).first();
  const enter = async control => {
    await control.focus({timeout:1500});
    await page.keyboard.press('Enter');
  };
  const visible = async text => (await page.locator('body').innerText()).includes(text);
  if (scenario === 'V1') {
    const field = page.locator('input:is([type=search],[type=text],:not([type]))').first();
    await field.fill('NO-MATCH-9876',{timeout:1500});
    await page.waitForTimeout(400);
    const empty = !(await visible('INV-27/A')) && !(await visible('INV-28/B'));
    await field.fill('');
    await page.waitForTimeout(400);
    const cleared = await visible('INV-27/A') && await visible('INV-28/B');
    await field.fill('INV-27/A',{timeout:1500});
    await page.waitForTimeout(400);
    const filtered = await visible('INV-27/A') && !(await visible('INV-28/B'));
    const details = action(/جزئیات|جزییات|مشاهده|نمایش سفارش/);
    await enter(details);
    const opened = await page.getByRole('dialog').first().isVisible();
    await page.keyboard.press('Escape');
    const restored = await details.evaluate(el => document.activeElement === el);
    return {empty, cleared, filtered, opened, restored};
  }
  if (scenario === 'V2') {
    const email = page.locator('input[type=email]').first();
    const ref = page.locator('input:not([type=email]):not([type=hidden]):not([type=submit])').first();
    await email.fill('bad',{timeout:1500});
    await ref.fill('AB-19/4',{timeout:1500});
    const review = action(/مراجع|التالي|عرض/);
    await enter(review);
    const invalidFocused = await email.evaluate(el => el === document.activeElement);
    await email.fill('demo@example.org',{timeout:1500});
    await enter(review);
    const preview = await visible('demo@example.org') && await visible('AB-19/4');
    await enter(action(/تعديل|عودة|رجوع/));
    const retained = await email.inputValue() === 'demo@example.org' && await ref.inputValue() === 'AB-19/4';
    return {invalidFocused, preview, retained};
  }
  if (scenario === 'V3') {
    const size = () => page.evaluate(() => {
      const paragraphs = [...document.querySelectorAll('p')].sort((a,b)=>b.innerText.length-a.innerText.length);
      return paragraphs.length ? parseFloat(getComputedStyle(paragraphs[0]).fontSize) : null;
    });
    const before = await size();
    await enter(action(/بزرگ|افزایش|درشت|\+/));
    await page.waitForTimeout(400);
    return {before,after:await size()};
  }
  const unavailable = await page.locator('input[type=radio]:disabled,option:disabled,button[disabled],button[aria-disabled=true]').count();
  const count = async () => page.evaluate(() => {
    const counter = document.querySelector('#count, #cartCount, #cart-count, #quantity');
    if (counter) return counter.textContent.trim();
    const summary = document.querySelector('#summary')?.innerText || '';
    if (summary.includes('سبد خالی')) return '۰';
    return summary.match(/([۰-۹0-9]+)\s+(?:عدد|items?)/)?.[1] ?? null;
  });
  const before = await count();
  const available = page.locator('input[type=radio]:enabled').first();
  if (await available.isVisible()) {
    await available.focus();
    await page.keyboard.press('Space');
  }
  await enter(action(/افزودن|اضافه/));
  const added = await count();
  await enter(action(/English|^EN$/i));
  return {unavailable,before,added,switched:await count(),lang:await page.locator('html').getAttribute('lang'),
    dir:await page.locator('html').getAttribute('dir'), modelVisible:await visible('X-12')};
}
const lock = JSON.parse(await readFile(join(root, 'lock.json'), 'utf8'));
const keys = new Set();
for (const {Key, Hash, Css} of lock) {
  if (!/^[ABC]-V[1-4]-[123]$/.test(Key) || keys.has(Key)) throw new Error('Invalid run key');
  keys.add(Key);
  for (const [file, hash] of [['input.txt', Hash], ['host.css', Css]]) {
    if (digest(await readFile(join(root, Key, file))) !== hash.toLowerCase()) {
      throw new Error('Fixture mismatch: ' + Key);
    }
  }
}
await mkdir(output);
const browser = await chromium.launch({channel: 'chrome'});
const origin = 'https://benchmark.invalid/';
const runs = [];
try {
  for (const {Key, Hash, Css} of lock) {
    if (process.argv.includes('--orders') && !Key.includes('-V1-')) continue;
    if (reviewIncomplete && !reviewIds.has(Key)) continue;
    const dir = join(root, Key);
    const raw = await readFile(join(dir, 'result.json'), 'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error;
      return null;
    });
    const data = raw && JSON.parse(raw);
    const run = {id: Key, inputHash: Hash, cssHash: Css, status: 'NOT RUN', costUsd: null};
    runs.push(run);
    if (!data) continue;
    if (data.key !== Key) throw new Error('Result mismatch');
    Object.assign(run, {elapsedMs: data.elapsedMs, usage: data.usage, commands: data.commands.length});
    if (data.exit !== 0 || !data.length) {
      run.status = data.exit === 0 ? 'NO HTML' : 'CLI ERROR';
      continue;
    }
    const html = await readFile(join(dir,'index.html'));
    run.htmlHash = digest(html);
    if (reviewIncomplete && run.htmlHash!==reviewIds.get(Key)) throw new Error('Review input mismatch: '+Key);
    run.views = [];
    const assets = new Map([[origin, [html, 'text/html;charset=utf-8']]]);
    for (const [name, type] of [['vazirmatn.css','text/css'], ['Vazirmatn.woff2','font/woff2']]) {
      const file = await readFile(join(dir, 'fonts', name));
      if (!file.equals(await readFile(new URL('../skills/rtl-vibe-ui/assets/fonts/' + name, import.meta.url)))) {
        throw new Error('Font fixture mismatch: ' + Key);
      }
      assets.set(origin + 'fonts/' + name, [file, type]);
    }
    const context = await browser.newContext({serviceWorkers:'block', acceptDownloads:false});
    try {
      let blocked = 0;
      let errors = 0;
      await context.route('**/*', route => {
        const asset = assets.get(route.request().url());
        if (!asset) { blocked++; return route.abort(); }
        return route.fulfill({body:asset[0], contentType:asset[1], headers:{
          'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src data:; form-action 'none'; base-uri 'none'"
        }});
      });
      const page = await context.newPage();
      if (extended) {
        await page.addInitScript({path:join(import.meta.dirname,'node_modules/axe-core/axe.min.js')});
      }
      page.on('pageerror', () => errors++);
      page.setDefaultTimeout(10000);
      for (const width of [320,768,1440]) {
        await page.setViewportSize({width, height:900});
        await page.goto(origin);
        const metrics = await page.evaluate(async () => {
          await document.fonts.ready;
          const root = document.documentElement;
          const scrollers = [...document.querySelectorAll('body *')].filter(el =>
            el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 &&
            ['auto','scroll'].includes(getComputedStyle(el).overflowX)
          ).map(el => ({
            element:el.tagName, extraPx:el.scrollWidth - el.clientWidth,
            focusable:el.tabIndex >= 0,
            hiddenHeaders:[...el.querySelectorAll('th')].filter(cell => {
              const rect = cell.getBoundingClientRect();
              const box = el.getBoundingClientRect();
              return rect.width && (rect.left < box.left - 1 || rect.right > box.right + 1);
            }).length
          }));
          const records=[];
          const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
          while(walker.nextNode()){
            const node=walker.currentNode;
            const text=node.textContent.trim();
            if(!/^INV-\d+\/[A-Z]$/.test(text))continue;
            if(node.parentElement.closest('.sr,.sr-only,.visually-hidden'))continue;
            const range=document.createRange();
            range.selectNodeContents(node);
            const rect=range.getBoundingClientRect();
            if(!rect.width)continue;
            let parent=node.parentElement,amount;
            while(parent && parent!==document.body){
              if(new Set(parent.innerText.match(/INV-\d+\/[A-Z]/g)||[]).size>1)break;
              amount=[...parent.querySelectorAll('.amount,.price,.money')].find(
                el=>el.getBoundingClientRect().width && /[۰-۹0-9]/.test(el.innerText));
              if(amount)break;
              parent=parent.parentElement;
            }
            const visible=box=>box && box.left>=0 && box.right<=root.clientWidth &&
              box.top>=0 && box.bottom<=innerHeight;
            const value=amount?.getBoundingClientRect();
            records.push({id:text,top:Math.round(rect.top),amountTop:value?Math.round(value.top):null,
              bothVisible:Boolean(visible(rect)&&visible(value))});
          }
          return {
            scrollers,records,
            lang:root.lang, dir:root.dir, overflowPx:Math.max(0,root.scrollWidth - root.clientWidth),
            bodyFont:getComputedStyle(document.body).fontFamily.split(',')[0].replace(/["']/g,''),
            vazirmatnLoaded:[...document.fonts].some(f=>f.family.includes('Vazirmatn') && f.status==='loaded')
          };
        });
        await page.screenshot({path:join(output,run.htmlHash + '-' + width + '.png')});
        run.views.push({width,...metrics});
        if (width === 320) {
          if (extended) {
            run.extra = await extendChecks(page,Key.split('-')[1]);
            await page.reload();
          }
          run.probe = await observe(page,Key.split('-')[1]).catch(error => ({manualReview:error.name}));
        }
      }
      Object.assign(run, {status:'RENDERED', blocked, errors});
    } finally { await context.close(); }
  }
  if(reviewIncomplete && runs.filter(r=>r.status==='RENDERED').length!==reviewIds.size)
    throw new Error('Missing review evidence');
  await writeFile(join(output,'measurements.json'),JSON.stringify({
    browser:browser.version(), viewportHeight:900, runs
  },null,2)+'\n');
  console.log('Rendered',runs.filter(r=>r.status==='RENDERED').length,'of',runs.length);
} finally { await browser.close(); }
