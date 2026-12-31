import { test, expect } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here,'../..');
const base = join(root,'skills/rtl-vibe-ui/examples');
const origin = 'http://rtl-vibe-lab.test';
const files = {
  '/assets/fonts/vazirmatn.css': ['../assets/fonts/vazirmatn.css','text/css'],
  '/assets/fonts/Vazirmatn.woff2': ['../assets/fonts/Vazirmatn.woff2','font/woff2'],
  '/': ['operational-lab.html','text/html; charset=utf-8'],
  '/operational-lab.css': ['operational-lab.css','text/css; charset=utf-8'],
  '/operational-lab.mjs': ['operational-lab.mjs','text/javascript; charset=utf-8'],
  '/operational-fixtures.mjs': ['operational-fixtures.mjs','text/javascript; charset=utf-8'],
};

// Serve only allowlisted local fixtures with interception. No ERP API, network
// service, external font, or local HTTP server is required for these tests.
async function openLab(page, width=1440) {
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    const item=url.origin===origin && files[url.pathname];
    if(!item) { await route.abort(); return; }
    await route.fulfill({status:200,contentType:item[1],body:readFileSync(join(base,item[0]))});
  });
  await page.goto(origin+'/');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready','true');
  await expect(page.locator('#list-status')).toHaveAttribute('data-state','ready');
  return errors;
}
const rowIds=page=>page.locator('#rows tr').evaluateAll(rows=>rows.map(r=>r.dataset.rowId));
const hold=async(page,kind)=>page.evaluate(k=>window.operationalLab.holdNext(k),kind);
const pendingId=async(page,kind)=>{
  await expect.poll(()=>page.evaluate(k=>window.operationalLab.pending().filter(x=>x.kind===k).length,kind)).toBe(1);
  return page.evaluate(k=>window.operationalLab.pending().find(x=>x.kind===k).id,kind);
};
const release=async(page,id)=>page.evaluate(id=>window.operationalLab.release(id),id);
const writes=page=>page.evaluate(()=>window.operationalLab.writes());

test.describe('mobile RTL table interaction', () => {
  test.use({hasTouch:true, isMobile:true});
  test('native horizontal pan stays local and cancelled touch does not activate a row', async ({page, browserName}) => {
    test.skip(browserName !== 'chromium', 'Touch sequences use the Chromium protocol');
    const errors = await openLab(page,375);
    await page.evaluate(() => document.fonts.ready);
    const panel = page.locator('.table-wrap');
    const action = page.locator('[data-row-action="PR-00109"]');
    const status = page.locator('#row-status');
    await panel.evaluate(el => el.scrollIntoView({block:'center'}));
    const client = await page.context().newCDPSession(page);
    const touch = (type,x,y) => client.send('Input.dispatchTouchEvent',{
      type, touchPoints:x === undefined ? [] : [{x,y,id:1}]
    });
    const bounds = await panel.boundingBox();
    const y = bounds.y + bounds.height / 2;
    const start = await action.boundingBox();
    expect(start.x).toBeLessThan(bounds.x);
    // Drag toward the right to reveal inline-end. No programmatic scrollLeft.
    for (let pass=0; pass<3; pass++) {
      await touch('touchStart',bounds.x + 15,y);
      for (let i=1;i<=8;i++) await touch('touchMove',bounds.x + 15 + i*(bounds.width-30)/8,y);
      await touch('touchEnd');
      if ((await action.boundingBox()).x >= bounds.x) break;
    }
    await expect(action).toBeInViewport({ratio:0.99});
    await noRootOverflow(page);
    await expect(status).toBeEmpty();
    const box = await action.boundingBox();
    const x = box.x + box.width/2, cy = box.y + box.height/2;
    expect(await action.evaluate((el,[x,y])=>el.contains(document.elementFromPoint(x,y)),[x,cy])).toBe(true);
    await action.evaluate(el => {
      el.dataset.clicks = '0';
      el.addEventListener('click', () => { el.dataset.clicks = String(Number(el.dataset.clicks)+1); });
    });
    await touch('touchStart',x,cy);
    await expect(status).toBeEmpty();
    await touch('touchCancel');
    await expect(status).toBeEmpty();
    await expect(action).toHaveAttribute('data-clicks','0');
    await action.tap();
    await expect(action).toHaveAttribute('data-clicks','1');
    await expect(status).toHaveAttribute('data-record-id','PR-00109');
    await action.press('Enter');
    await expect(action).toHaveAttribute('data-clicks','2');
    expect(await writes(page)).toBe(0);
    expect(errors).toEqual([]);
  });
});

for (const width of [320, 1440]) {
  test(`boundary fields keep RTL row actions reachable at ${width}px`, async ({page}) => {
    const errors = await openLab(page, width);
    const panel = page.locator('.table-wrap');
    const cell = page.locator('[data-row-id="PR-00109"] td:nth-child(2)');
    const original = await cell.textContent();
    // Constrain the real scroll region independently of the desktop viewport.
    await panel.evaluate(el => { el.style.maxInlineSize = '320px'; });
    await page.evaluate(() => document.fonts.ready);
    for (const name of [original, 'مُؤسّسهٔ پژوهش‌های بین‌رشته‌ای ' + 'Alpha'.repeat(20), original]) {
      // Exercise rendered geometry only. Keep the fixture IDs and event handlers.
      await cell.evaluate((el, value) => { el.textContent = value; }, name);
      expect(await panel.evaluate(el => el.clientWidth <= 320 && el.scrollWidth > el.clientWidth)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await cell.evaluate(el => el.scrollHeight <= el.clientHeight + 1 &&
        el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      const first = page.locator('[data-row-action="00072"]');
      const second = page.locator('[data-row-action="PR-00109"]');
      await first.click();
      await expect(page.locator('#row-status')).toHaveAttribute('data-record-id','00072');
      await page.keyboard.press('Tab');
      await expect(second).toBeFocused();
      await expect(second).toBeInViewport({ratio:0.99});
      await page.keyboard.press('Enter');
      await expect(page.locator('#row-status')).toHaveAttribute('data-record-id','PR-00109');
    }
    expect(await writes(page)).toBe(0);
    expect(errors).toEqual([]);
  });
}
const ignored=page=>page.evaluate(()=>window.operationalLab.ignored());
async function evidence(page,name) {
  const dir=resolve(here,'../artifacts');
  mkdirSync(dir,{recursive:true});
  await page.screenshot({path:join(dir,name),fullPage:true,animations:'disabled'});
}
async function noRootOverflow(page) {
  const m=await page.evaluate(()=>({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));
  expect(m.s).toBeLessThanOrEqual(m.w+1);
}

for (const kind of ['list','picker']) {
  test('OP-03 IME commits one Persian search in '+kind,async({page})=>{
    const errors=await openLab(page,400);
    if(kind==='picker'){
      await page.locator('#tab-notes').click();
      await page.locator('#open-picker').click();
    }
    const input=page.locator(kind==='picker'?'#picker-search':'#search');
    const status=page.locator('#'+kind+'-status');
    await expect(status).toHaveAttribute('data-state','ready');
    const initial=await status.textContent();
    await input.focus();
    await hold(page,kind);
    await input.evaluate(el=>{
      el.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
      el.value='۰۰۰';
      el.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));
    });
    expect(await page.evaluate(()=>window.operationalLab.pending())).toEqual([]);
    await expect(status).toHaveText(initial);
    await input.evaluate(el=>{
      el.value='۰۰۰۷۲';
      el.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:el.value}));
      el.dispatchEvent(new InputEvent('input',{bubbles:true}));
    });
    const id=await pendingId(page,kind);
    await expect(status).toHaveAttribute('data-state','loading');
    await release(page,id);
    await expect(status).toHaveAttribute('data-state','ready');
    await expect(page.locator(kind==='picker'?'[data-picker-id]':'#rows tr')).toHaveCount(1);
    await expect(page.locator(kind==='picker'?'[data-picker-id="00072"]':'[data-row-id="00072"]')).toBeVisible();
    await expect(input).toHaveValue('۰۰۰۷۲');
    await expect(input).toBeFocused();
    if(kind==='picker'){
      await page.keyboard.press('Escape');
      await page.locator('#open-picker').click();
      await expect(input).toHaveValue('');
      await input.fill('۰۰۰۷۲');
      await expect(page.locator('[data-picker-id]')).toHaveCount(1);
      await expect(page.locator('[data-picker-id="00072"]')).toBeVisible();
    }
    expect(await writes(page)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('OP-03 invalid hidden tab is revealed and focused; notes survive and invalid submit does not write',async({page})=>{
  const errors=await openLab(page);
  await page.locator('#tab-notes').click();
  await page.locator('#notes').fill('یادداشت ساختگی برای آزمون');
  await page.locator('#submit-draft').click();
  await expect(page.locator('#tab-info')).toHaveAttribute('aria-selected','true');
  await expect(page.locator('#title')).toBeFocused();
  await expect(page.locator('#title')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#title')).toHaveAttribute('aria-describedby','title-error');
  await expect(page.locator('#title-error')).toBeVisible();
  expect(await writes(page)).toBe(0);
  await page.locator('#title').fill('درخواست نمونه');
  await expect(page.locator('#title-error')).toBeHidden();
  await expect(page.locator('#form-status')).toBeEmpty();
  await expect(page.locator('#title')).not.toHaveAttribute('aria-describedby','title-error');
  await page.locator('#tab-notes').click();
  await expect(page.locator('#notes')).toHaveValue('یادداشت ساختگی برای آزمون');
  await page.locator('#submit-draft').click();
  expect(await writes(page)).toBe(1);
  await expect(page.locator('#form-status')).toContainText('دریافت شد');
  await page.locator('#notes').fill('ویرایش پس از ارسال');
  await expect(page.locator('#form-status')).toBeEmpty();
  expect(await writes(page)).toBe(1);
  expect(errors).toEqual([]);
});

test('OP-03 picker keyboard containment, Escape and cancel preserve draft and perform zero writes',async({page})=>{
  await openLab(page,400);
  await page.locator('#tab-notes').click();
  await page.locator('#notes').fill('یادداشت محفوظ');
  await page.locator('#open-picker').click();
  await expect(page.locator('#picker')).toBeVisible();
  await expect(page.locator('#picker-search')).toBeFocused();
  for(const key of ['Tab','Tab','Tab','Shift+Tab','Shift+Tab']){
    await page.keyboard.press(key);
    expect(await page.locator('#picker').evaluate(el=>el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#open-picker')).toBeFocused();
  await expect(page.locator('#notes')).toHaveValue('یادداشت محفوظ');
  await page.locator('#open-picker').click();
  await page.locator('#cancel-picker').click();
  await expect(page.locator('#open-picker')).toBeFocused();
  expect(await writes(page)).toBe(0);
});

test('OP-03 picker searches normalized codes, pages, selects and preserves notes',async({page})=>{
  await openLab(page);
  await page.locator('#tab-notes').click();
  await page.locator('#notes').fill('متن بدون تغییر');
  await page.locator('#open-picker').click();
  await expect(page.locator('#picker-status')).toHaveAttribute('data-state','ready');
  await page.locator('#picker-next').click();
  await expect(page.locator('[data-picker-id="PR-00210"]')).toBeVisible();
  await page.locator('#picker-search').fill('۰۰۰۷۲');
  await expect(page.locator('[data-picker-id="00072"]')).toBeVisible();
  await page.locator('[data-picker-id="00072"]').click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#selected')).toHaveValue(/00072/);
  await expect(page.locator('#notes')).toHaveValue('متن بدون تغییر');
  await expect(page.locator('#open-picker')).toBeFocused();
  expect(await writes(page)).toBe(0);
});

test('OP-07 stale picker response after close/reopen cannot replace current results',async({page})=>{
  await openLab(page);
  await page.locator('#tab-notes').click();
  await page.locator('#open-picker').click();
  await expect(page.locator('#picker-status')).toHaveAttribute('data-state','ready');
  await hold(page,'picker');
  await page.locator('#picker-search').fill('00072');
  const id=await pendingId(page,'picker');
  await expect(page.locator('#picker-search')).toHaveValue('00072');
  await page.keyboard.press('Escape');
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#open-picker')).toBeFocused();
  await page.locator('#open-picker').click();
  await expect(page.locator('#picker')).toBeVisible();
  await page.locator('#picker-search').fill('PR-00310');
  await expect(page.locator('[data-picker-id="PR-00310"]')).toBeVisible();
  await release(page,id);
  await expect.poll(()=>ignored(page)).toBe(1);
  await expect(page.locator('[data-picker-id="00072"]')).toHaveCount(0);
  await page.locator('[data-picker-id="PR-00310"]').click();
  await expect(page.locator('#selected')).toHaveValue(/PR-00310/);
});

test('OP-07 returning to A keeps the new search when the earlier A response arrives', async ({page})=>{
  await openLab(page);
  const search = page.locator('#search');
  await hold(page,'list');
  await search.fill('00072');
  const old = await pendingId(page,'list');
  await page.locator('#scope').selectOption('B');
  await expect(page.locator('[data-row-id="PR-00420"]')).toBeVisible();
  await page.locator('#scope').selectOption('A');
  await expect(page.locator('[data-row-id="00072"]')).toBeVisible();
  await search.fill('PR-00310');
  await expect(page.locator('[data-row-id="PR-00310"]')).toBeVisible();
  await release(page,old);
  await expect.poll(()=>ignored(page)).toBe(1);
  await expect(search).toHaveValue('PR-00310');
  expect(await rowIds(page)).toEqual(['PR-00310']);
  await page.locator('[data-row-action="PR-00310"]').click();
  await expect(page.locator('#row-status')).toHaveAttribute('data-record-id','PR-00310');
});

test('OP-01/07 scope change isolates drafts and rejects an old list response',async({page})=>{
  const errors=await openLab(page);
  await page.locator('#title').fill('پیش‌نویس الف');
  await page.locator('#tab-notes').click();
  await page.locator('#notes').fill('یادداشت الف');
  await hold(page,'list');
  await page.locator('#refresh').click();
  const id=await pendingId(page,'list');
  await page.locator('#scope').selectOption('B');
  await expect(page.locator('#title')).toHaveValue('');
  await expect(page.locator('#rows tr').first()).toHaveAttribute('data-row-id','PR-00420');
  await release(page,id);
  await expect.poll(()=>ignored(page)).toBe(1);
  expect(await rowIds(page)).toEqual(['PR-00420','PR-00520']);
  await page.locator('#title').fill('پیش‌نویس ب');
  await page.locator('#scope').selectOption('A');
  await expect(page.locator('#title')).toHaveValue('پیش‌نویس الف');
  await page.locator('#tab-notes').click();
  await expect(page.locator('#notes')).toHaveValue('یادداشت الف');
  await page.locator('#scope').selectOption('B');
  await expect(page.locator('#title')).toHaveValue('پیش‌نویس ب');
  expect(await writes(page)).toBe(0);
  expect(errors).toEqual([]);
});

test('OP-02/07 out-of-order search and paging ignore obsolete row controls',async({page})=>{
  await openLab(page);
  const old=await page.locator('[data-row-action="00072"]').elementHandle();
  await hold(page,'list');
  await page.locator('#next').click();
  const id=await pendingId(page,'list');
  await page.locator('#search').fill('PR-00310');
  await expect(page.locator('#rows tr')).toHaveCount(1);
  expect(await rowIds(page)).toEqual(['PR-00310']);
  await release(page,id);
  await expect.poll(()=>ignored(page)).toBe(1);
  expect(await rowIds(page)).toEqual(['PR-00310']);
  await old.evaluate(el=>el.click());
  await expect(page.locator('#row-status')).toBeEmpty();
  await page.locator('[data-row-action="PR-00310"]').click();
  await expect(page.locator('#row-status')).toHaveAttribute('data-record-id','PR-00310');
});

test('OP-02 normalized search, code sort, paging, empty and failed refresh',async({page})=>{
  await openLab(page);
  await page.locator('#search').fill('کتاب یادداشت');
  expect(await rowIds(page)).toEqual(['00072']);
  await expect(page.locator('#rows bdi')).toHaveText('00072');
  await expect(page.locator('#rows bdi')).toHaveAttribute('dir','ltr');
  await expect(page.locator('#rows td').nth(3)).toHaveText('۰');
  await page.locator('#search').fill('۰۰۰۷۲');
  await expect(page.locator('#rows tr')).toHaveCount(1);
  await page.locator('#search').fill('');
  await page.locator('#sort-code').click();
  await expect(page.locator('#code-header')).toHaveAttribute('aria-sort','ascending');
  await expect(page.locator('#rows tr').first()).toHaveAttribute('data-row-id','00072');
  await page.locator('#sort-code').click();
  await expect(page.locator('#code-header')).toHaveAttribute('aria-sort','descending');
  await expect(page.locator('#rows tr').first()).toHaveAttribute('data-row-id','PR-00310');
  await expect(page.locator('#rows td').nth(8)).toHaveText('نامشخص');
  await page.locator('#search').fill('NO-MATCH-XYZ');
  await expect(page.locator('#list-status')).toHaveAttribute('data-state','empty');
  await expect(page.locator('#rows tr')).toHaveCount(0);
  await page.locator('#search').fill('');
  await page.evaluate(()=>window.operationalLab.failNextList());
  await page.locator('#refresh').click();
  await expect(page.locator('#list-status')).toHaveAttribute('data-state','error');
  await expect(page.locator('#next')).toBeDisabled();
  await page.locator('#refresh').click();
  await expect(page.locator('#list-status')).toHaveAttribute('data-state','ready');
});

for (const width of [320,400]) {
  test('OP-02 contained mobile table, visible last column and stable image at '+width+'px',async({page})=>{
    const errors=await openLab(page,width);
    await noRootOverflow(page);
    const scroller=page.locator('.table-wrap');
    expect(await scroller.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
    await scroller.focus();
    await expect(scroller).toBeFocused();
    const row=page.locator('[data-row-id="PR-00109"]');
    const action=row.locator('button');
    const slot=row.locator('.thumb');
    await expect(slot).toHaveAttribute('data-state','pending');
    // Keyboard focus scrolls the action into the visible table region in RTL.
    await action.focus();
    await expect(action).toBeFocused();
    expect(await action.evaluate(el=>{
      const r=el.getBoundingClientRect(),s=el.closest('.table-wrap').getBoundingClientRect();
      return r.left>=s.left-1 && r.right<=s.right+1;
    })).toBe(true);
    const before=await slot.boundingBox();
    const actionBefore=await action.boundingBox();
    expect(await page.evaluate(()=>window.operationalLab.resolveImage('PR-00109'))).toBe(true);
    await expect(slot).toHaveAttribute('data-state','ready');
    await expect(action).toBeFocused();
    const after=await slot.boundingBox();
    const actionAfter=await action.boundingBox();
    expect(after.width).toBe(before.width);
    expect(after.height).toBe(before.height);
    expect(Math.abs(actionAfter.x-actionBefore.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(actionAfter.y-actionBefore.y)).toBeLessThanOrEqual(1);
    await action.click();
    await expect(page.locator('#row-status')).toHaveAttribute('data-record-id','PR-00109');
    await noRootOverflow(page);
    await evidence(page,'operational-lab-mobile-'+width+'.png');
    expect(errors).toEqual([]);
  });
}

test('OP-02 desktop, error image fallback, dark/LTR and contained layout',async({page})=>{
  const errors=await openLab(page);
  await evidence(page,'operational-lab-desktop.png');
  await page.locator('#next').click();
  await expect(page.locator('[data-image-id="PR-00210"]')).toHaveAttribute('data-state','missing');
  await expect(page.locator('[data-image-id="PR-00310"]')).toHaveAttribute('data-state','error');
  await page.locator('#theme').click();
  await page.locator('#direction').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('html')).toHaveAttribute('dir','ltr');
  await noRootOverflow(page);
  await page.locator('#tab-notes').click();
  await page.locator('#open-picker').click();
  await evidence(page,'operational-lab-dark-ltr-picker.png');
  await page.keyboard.press('Escape');
  await expect(page.locator('#open-picker')).toBeFocused();
  expect(errors).toEqual([]);
});

test('polish: mobile scroll affordance and distinct zero are accessible',async({page})=>{
  const errors=await openLab(page,320);
  await expect(page.locator('#scroll-hint')).toBeVisible();
  await expect(page.locator('.table-wrap')).toHaveAttribute('aria-describedby','scroll-hint');
  await expect(page.locator('[data-row-id="00072"] .quantity-zero')).toHaveText('۰');
  await expect(page.locator('[data-row-id="00072"] .quantity-zero')).toHaveCSS('font-weight','700');
  await page.locator('#next').click();
  await expect(page.locator('[data-row-id="PR-00210"]')).toContainText('نامشخص');
  await expect(page.locator('[data-row-id="PR-00210"] .quantity-zero')).toHaveCount(0);
  await noRootOverflow(page);
  expect(errors).toEqual([]);
});
