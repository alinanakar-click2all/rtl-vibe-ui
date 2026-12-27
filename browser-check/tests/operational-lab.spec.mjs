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
  await expect(page.locator('#title')).not.toHaveAttribute('aria-describedby','title-error');
  await page.locator('#tab-notes').click();
  await expect(page.locator('#notes')).toHaveValue('یادداشت ساختگی برای آزمون');
  await page.locator('#submit-draft').click();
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
