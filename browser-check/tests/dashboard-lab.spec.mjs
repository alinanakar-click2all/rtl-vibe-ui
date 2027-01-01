import {test,expect} from '@playwright/test';
const url=new URL('../../skills/rtl-vibe-ui/examples/dashboard-lab.html',import.meta.url).href;
test.beforeEach(async({page:p})=>{
 await p.goto(url);
 await p.evaluate(()=>document.fonts.ready);
 await p.click('#lab summary');
});
for(const n of [0,1,100,1000,10000,100000]){
 test('bounded rows and independent total '+n,async({page:p})=>{
  await p.selectOption('#count',String(n));
  await expect(p.locator('#rows tr')).toHaveCount(Math.min(n,20));
  if(!n)return expect(p.locator('#result')).toBeHidden();
  const total=await p.evaluate(()=>data.reduce((s,r)=>s+r.sales,0).toLocaleString('fa-IR'));
  await expect(p.locator('[data-metric=sales]')).toHaveText(total);
  await p.click('#sort');
  if(n>20){
   await p.click('#next');
   await p.locator('#rows button').first().click();
   await expect(p.locator('#record')).toContainText(await p.locator('#rows td').first().innerText());
   await p.keyboard.press('Escape');
   await expect(p.locator('#rows button').first()).toBeFocused();
  }
 });
}
test('zero, loss, large, missing, error and stale',async({page:p})=>{
 const scenario=v=>p.selectOption('#mode',v);
 await scenario('zero');
 await expect(p.locator('[data-metric=sales]')).toHaveText('۰');
 await p.selectOption('#month','1');
 await expect(p.locator('article').first()).toContainText('پایه');
 await expect(p.locator('article').first()).not.toContainText(/[%٪]/);
 await p.click('#reset');
 await scenario('loss');
 await p.locator('nav button').nth(2).click();
 await expect(p.locator('[data-metric=profit]')).toContainText('−');
 const profit=p.locator('[data-metric=profit]');
 // Firefox may omit the leading LRM from innerText but retain it in textContent.
 const displayedLoss=async ()=>(await profit.innerText()).replace(/^\u200e/,'');
 const loss=await displayedLoss();
 expect(loss).toMatch(/^−[۰-۹٬]+$/);
 for(const dir of ['ltr','rtl']){
  await p.click('#dir');
  await expect(p.locator('html')).toHaveAttribute('dir',dir);
  expect(await displayedLoss()).toBe(loss);
  await expect(profit).toHaveCSS('direction','ltr');
  expect(await profit.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await expect(p.locator('[data-m] span')).toHaveText(['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور']);
 }
 await scenario('big');
 await p.selectOption('#count','1');
 await expect(p.locator('[data-metric=sales]')).toHaveText('۸۱۲٬۳۴۵٬۶۷۸٬۹۰۱٬۲۳۴');
 await p.selectOption('#count','100');
 await scenario('partial');
 await expect(p.locator('[data-metric=profit]')).toHaveText('—');
 await expect(p.locator('#plot circle')).toHaveCount(5);
 await scenario('error');
 await expect(p.locator('#result')).toBeHidden();
 const failure=await p.locator('#status').innerText();
 await scenario('ok');await p.selectOption('#count','0');
 await expect(p.locator('#result')).toBeHidden();
 const empty=await p.locator('#status').innerText();
 expect(empty.trim()).toBeTruthy();expect(failure.trim()).toBeTruthy();expect(empty).not.toBe(failure);
 await p.selectOption('#count','100');
 await scenario('stale');
 await expect(p.locator('#status')).toContainText('قدیمی');
});
test('filters, drill, reconciliation and mismatch detection',async({page:p})=>{
 await p.click('#load');
 await p.fill('#min','۵۰۰۰۰۰');
 await p.selectOption('#group','1');
 await p.selectOption('#state','0');
 await p.click('[data-b="0"]');
 await p.click('[data-m="1"]');
 await p.click('.plots summary');
 await expect(p.locator('#pivot')).toBeVisible();
 await p.waitForTimeout(750);
 const consistent=()=>p.evaluate(()=>{
  const records=data.filter(r=>r.sales>=500000&&r.g===1&&r.s===0&&r.b===0&&r.m===1);
  const total=records.reduce((s,r)=>s+r.sales,0).toLocaleString('fa-IR');
  return records.length>0 && document.querySelector('[data-metric=sales]').innerText===total &&
   document.querySelector('#pivot tbody tr:nth-child(2) td:last-child').innerText===total &&
   document.querySelector('[data-m="1"]').title===total+' تومان' &&
   document.querySelector('#rows td').innerText==='OR-'+String(records[0].id+1).padStart(6,'0');
 });
 expect(await consistent()).toBe(true);
 const firstOrder=await p.locator('#rows td').first().innerText();
 await p.locator('#rows button[data-id]').first().click();
 await expect(p.locator('#record')).toContainText(firstOrder);
 await expect(p.locator('#facts')).toContainText('اردیبهشت');
 await expect(p.locator('#facts')).toContainText('تهران');
 await p.click('#dialog button');
 await p.locator('[data-m="1"]').evaluate(e=>e.title='bad');
 expect(await consistent()).toBe(false);
 await p.click('#reset');
 for(const id of ['month','branch','group','state','min'])await expect(p.locator('#'+id)).toHaveValue('');
 await expect(p.locator('[data-metric=sales]')).toHaveText(await p.evaluate(()=>data.reduce((s,r)=>s+r.sales,0).toLocaleString('fa-IR')));
});
test('all five views, mobile, long labels, theme, direction and 200% text',async({page:p})=>{
 await expect(p.locator('#tabs button')).toHaveCount(5);
 await p.selectOption('#mode','loss');await p.locator('#tabs button').nth(2).click();
 const loss=p.locator('[data-metric=profit]');
 const value=await loss.innerText();
 expect(value).toContain('−');
 await p.click('#theme');await expect(loss).toBeVisible();expect(await loss.innerText()).toBe(value);
 await p.click('#theme');
 await p.selectOption('#mode','long');
 await p.selectOption('#kind','bar');
 await p.click('#theme');await p.click('#dir');
 await p.evaluate(()=>document.documentElement.style.fontSize='200%');
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:850});
  for(const btn of await p.locator('#tabs button').all()){
   await btn.click();
   expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
   await expect(p.locator('#plot rect')).toHaveCount(6);
  }
 }
});
test('independent balances, selection across pages and reset',async({page:p})=>{
 await p.locator('#tabs button').nth(3).click();
 await expect(p.locator('#balances tr')).toHaveCount(12);
 await p.selectOption('#group','1');
 await expect(p.locator('#balances tr')).toHaveCount(4);
 await p.locator('#rows input').first().check();
 await p.click('#next');
 await p.locator('#rows input').first().check();
 await expect(p.locator('#picked')).toContainText('۲');
 await p.click('#prev');
 await expect(p.locator('#rows input').first()).toBeChecked();
 await p.selectOption('#month','0');
 await expect(p.locator('#picked')).toBeDisabled();
 expect(await p.evaluate(()=>chosen.size)).toBe(0);
});
test('CSV includes all filtered rows beyond the visible page',async({page:p})=>{
 await p.selectOption('#branch','1');
 await p.click('#next');
 const download=p.waitForEvent('download');
 await p.click('#csv');
 const stream=await (await download).createReadStream();
 let csv='';stream.setEncoding('utf8');
 for await(const chunk of stream)csv+=chunk;
 const lines=csv.trim().split(/\r?\n/).slice(2);
 expect(lines.length).toBe(await p.evaluate(()=>data.filter(r=>r.b===1).length));
 expect(lines.every(l=>l.includes('شیراز'))).toBe(true);
 const ids=await p.evaluate(()=>data.filter(r=>r.b===1).map(r=>codes(r.id)));
 expect(ids.length).toBeGreaterThan(20);
 expect(lines.map(line=>line.match(/OR-\d+/)?.[0]).sort()).toEqual(ids.sort());
});
