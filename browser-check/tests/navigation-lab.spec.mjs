import {test,expect} from '@playwright/test';
const url=new URL('../../skills/rtl-vibe-ui/examples/navigation-lab.html',import.meta.url).href;
const mode=(p,n)=>p.selectOption('#pattern',String(n));
const go=(p,id)=>p.evaluate(id=>navigate(id),id);
const active=(p,id)=>expect(p.locator('#tabs [aria-current=page]')).toHaveAttribute('data-go',id);
const check=(n,name,fn)=>test('NAV-'+n+' '+name,async({page})=>fn(page));
test.beforeEach(async({page})=>{await page.goto(url);await page.waitForSelector('#content article');await page.evaluate(()=>document.fonts.ready)});
const fits=async p=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
check(1,'collapse and reopen',async p=>{
 await go(p,'stock');
 await mode(p,1);await p.click('#menu');await expect(p.locator('#side')).toBeHidden();await p.click('#menu');await expect(p.locator('#side')).toBeVisible()
 await active(p,'stock');
});
check(2,'icon rail',async p=>{
 await mode(p,1);await expect(p.locator('#rail span').first()).toBeHidden();await p.click('#groups [aria-label="فروش"]');await expect(p.locator('#links [data-go=create]')).toBeVisible()
});
check(3,'active branch',async p=>{
 await mode(p,1);
 await p.click('#groups [aria-label="فروش"]');
 await expect(p.locator('#links [data-go=create]')).toBeVisible();
 await p.locator('#groups button').first().click();
 await expect(p.locator('#links [data-go=create]')).toBeHidden();
 await mode(p,6);await p.locator('#links summary').nth(1).click();await p.click('#links [data-go=create]');await expect(p.locator('#links details[open] [aria-current]')).toHaveAttribute('data-go','create')
});
check(4,'context placement',async p=>{
 await p.setViewportSize({width:320,height:480});await p.click('#actions');const b=await p.locator('#pop').boundingBox();
 expect(b.x>=0&&b.y>=0&&b.x+b.width<=321&&b.y+b.height<=481).toBe(true);
 await p.keyboard.press('Escape');await expect(p.locator('#actions')).toBeFocused();
 await p.keyboard.press('Enter');await expect(p.locator('#pop')).toBeVisible();
 await p.keyboard.press('Escape');await expect(p.locator('#actions')).toBeFocused();
 await p.keyboard.press('Shift+F10');await expect(p.locator('#pop')).toBeVisible();
 await p.click('#close');await expect(p.locator('#actions')).toBeFocused();
});
check(5,'long label',async p=>{
 await go(p,'transfer');await fits(p);await expect(p.locator('#title')).toContainText('مراکز توزیع')
});
check(6,'mixed code',async p=>{
 await go(p,'inv00125');await expect(p.locator('#content bdi[dir=ltr]')).toHaveText('INV-00125')
 for(const dir of ['rtl','ltr']){
  await expect(p.locator('html')).toHaveAttribute('dir',dir);
  const code=p.locator('#content bdi[dir=ltr]');
  await expect(code).toBeVisible();
  expect(await code.evaluate(el=>{
   const selection=getSelection();selection.selectAllChildren(el);return selection.toString();
  })).toBe('INV-00125');
  if(dir==='rtl')await p.click('#dir');
 }
});
// Opt in only on an isolated runner. Never change the workstation clipboard
// during a normal local test run.
if(process.env.Q03_ISOLATED_CLIPBOARD==='1'){
 test('navigation-18 native copy and paste in both directions',async({page:p})=>{
  await go(p,'inv00125');
  for(const dir of ['rtl','ltr']){
   await expect(p.locator('html')).toHaveAttribute('dir',dir);
   const code=p.locator('#content bdi[dir=ltr]');
   await code.click();
   await code.evaluate(el=>getSelection().selectAllChildren(el));
   await p.keyboard.press('ControlOrMeta+c');
   const note=p.locator('#note');
   await note.fill('');
   await note.focus();
   await p.keyboard.press('ControlOrMeta+v');
   await expect(note).toHaveValue('INV-00125');
   await note.fill('');
   if(dir==='rtl')await p.click('#dir');
  }
 });
}
check(7,'direction',async p=>{
 const x=()=>p.locator('#rail').evaluate(el=>el.getBoundingClientRect().x);
 expect(await x()).toBeGreaterThan(500);await p.click('#dir');expect(await x()).toBe(0)
});
check(8,'theme and current item',async p=>{
 await p.click('#theme');await expect(p.locator('html')).toHaveClass('dark');await expect(p.locator('#links [aria-current]')).toHaveCount(1)
});
for(const [n,q,id] of [[9,'مشتری','customers'],[10,'كالا','stock'],[11,'٠٠۱۲۵','inv00125'],[12,'پیش فاکتور','pre']]){
 check(n,'match '+q,async p=>{
  await p.click('#open');await p.fill('#query',q);await p.click('#items [data-go="'+id+'"]');await active(p,id)
 });
}
check(13,'command',async p=>{
 await p.keyboard.press('Control+k');await p.fill('#query','سنجاق');await p.press('#query','Enter');await expect(p.locator('#star')).toHaveAttribute('aria-pressed','true')
});
check(14,'keyboard destination',async p=>{
 await p.keyboard.press('Control+k');await p.fill('#query','حسابداری');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await active(p,'ledger')
 await p.click('#more summary');await p.uncheck('#shortcut');await p.keyboard.press('Control+k');
 await expect(p.locator('#pop')).toBeHidden();await p.click('#open');await expect(p.locator('#query')).toBeVisible();
});
check(15,'escape focus',async p=>{
 await p.focus('#open');await p.keyboard.press('Enter');await p.fill('#query','فاکتور');await p.keyboard.press('Escape');await expect(p.locator('#open')).toBeFocused()
});
check(16,'independent document drafts',async p=>{
 await mode(p,5);await go(p,'inv00125');await p.fill('#note','الف');await go(p,'inv00126');await p.fill('#note','ب');
 await p.click('#tabs [data-go=inv00125]');await expect(p.locator('#note')).toHaveValue('الف');await expect(p.locator('#tabs .tab')).toHaveCount(3)
 await p.click('#keep');await p.click('[data-close=inv00125]');await p.click('#more summary');await p.click('#undo');
 await expect(p.locator('#note')).toHaveValue('الف');
 await p.click('#tabs [data-go=inv00126]');await expect(p.locator('#note')).toHaveValue('ب');
});
check(17,'cancel close',async p=>{
 await go(p,'stock');await p.fill('#note','حفظ شود');p.once('dialog',d=>d.dismiss());await p.click('[data-close=stock]');await expect(p.locator('#note')).toHaveValue('حفظ شود')
});
check(18,'reopen',async p=>{
 await go(p,'stock');await p.fill('#note','قطعی');await p.click('#keep');await p.click('[data-close=stock]');await p.click('#more summary');await p.click('#undo');await expect(p.locator('#note')).toHaveValue('قطعی')
});
check(19,'list back and focus',async p=>{
 await go(p,'orders');await p.fill('#filter','۰۰');await p.click('#list [data-go=inv00175]');
 await p.goBack();await expect(p.locator('#filter')).toHaveValue('۰۰');await expect(p.locator('#list [data-go=inv00175]')).toBeFocused();expect(await p.locator('#list').evaluate(e=>e.scrollTop)).toBeGreaterThan(0)
});
check(20,'reload',async p=>{await go(p,'orders');await p.reload();await active(p,'orders')});
check(21,'deep link and denied link',async p=>{
 await p.goto(url+'#ledger');await active(p,'ledger');await p.selectOption('#role',{index:1});await p.goto(url+'#ledger');await expect(p.locator('#msg')).toContainText('دسترس')
});
check(22,'role change',async p=>{
 await p.selectOption('#role',{index:2});await expect(p.locator('#groups [data-group="1"]')).toHaveCount(0);await p.click('#open');await p.fill('#query','فاکتور');await expect(p.locator('#items a')).toHaveCount(0)
});
check(23,'permission revoked',async p=>{
 await go(p,'inv00125');await p.click('#star');await p.click('#more summary');await p.click('#revoke');
 await expect(p.locator('#tabs [data-go=inv00125]')).toHaveCount(0);await expect(p.locator('#content')).not.toContainText('00125');await p.reload();await expect(p.locator('#groups [data-group="1"]')).toHaveCount(0)
 await p.goto(url+'#inv00125');await expect(p.locator('#msg')).toContainText('دسترس');
 await expect(p.locator('#content')).not.toContainText('INV-00125');
});
check(24,'company boundary',async p=>{
 await go(p,'stock');await p.fill('#note','محرمانه');await p.click('#keep');await p.click('#star');await p.selectOption('#org',{index:1});await go(p,'stock');
 await expect(p.locator('#note')).toHaveValue('');await expect(p.locator('#star')).toHaveAttribute('aria-pressed','false')
 for(const k of ['branch','year']){
  await p.fill('#note','خصوصی '+k);await p.click('#keep');await p.selectOption('#'+k,{index:1});await go(p,'stock');
  await expect(p.locator('#note')).toHaveValue('');
 }
});
check(25,'branch and year',async p=>{
 for(const k of ['branch','year']){await go(p,'orders');await p.selectOption('#'+k,{index:1});await expect(p.locator('#title')).toHaveText('مرکز کار')}
});
check(26,'scoped favorite',async p=>{
 await go(p,'customers');await p.click('#star');await p.reload();await expect(p.locator('#star')).toHaveAttribute('aria-pressed','true')
});
check(27,'stale route and graph',async p=>{
 await go(p,'stock');
 await expect(p.locator('#content article')).toBeVisible();
 await p.evaluate(()=>{
  window.oldReply=late('stock',0);
  const org=document.querySelector('#org');
  org.selectedIndex=1;
  org.dispatchEvent(new Event('change',{bubbles:true}));
  navigate('stock');
  document.querySelector('#reply').textContent='زمینهٔ جدید';
 });
 expect(await p.evaluate(()=>window.oldReply)).toBe(false);
 await expect(p.locator('#reply')).toHaveText('زمینهٔ جدید');
 expect(await p.evaluate(()=>late('stock',0))).toBe(true);
 await p.goto(url+'#removed');await expect(p.locator('#msg')).toContainText('دسترس');
 const findings=await p.evaluate(()=>audit([{id:'a',parent:'a'},{id:'b',parent:'missing'},{id:'b'}]));
 expect(findings.sort()).toEqual(['cycle','duplicate','orphan'])
});
test.describe('touch',()=>{
 test.use({hasTouch:true,viewport:{width:390,height:844}});
 check(28,'drawer touch',async p=>{
  await mode(p,7);await p.tap('#menu');await p.tap('#items [data-go=inbox]');await active(p,'inbox');await expect(p.locator('#pop')).toBeHidden()
 });
});
check(29,'eight modes and 200% text',async p=>{
 await mode(p,4);await p.click('#content .grid [data-go=stock]');await active(p,'stock');
 await mode(p,3);await p.click('#menu');await p.click('#items [data-go=customers]');await active(p,'customers');
 await p.evaluate(()=>document.documentElement.style.fontSize='200%');
 for(const width of [320,1280]){
  await p.setViewportSize({width,height:900});
  for(let i=0;i<8;i++){await mode(p,i);await fits(p)}
 }
});
check(30,'customer to invoice to approval and report',async p=>{
 await p.click('#content [data-go=customers]');await p.click('#customer');await p.selectOption('#product',{index:1});await p.fill('#amount','۱۲۵۰۰۰');await p.click('#send');await p.click('#approve');
 await expect(p.locator('#content')).toContainText('فروش تأییدشده ۱۲۵٬۰۰۰ تومان');
 await p.selectOption('#org',{index:1});await go(p,'report');await expect(p.locator('#content')).toContainText('فروش تأییدشده ۰ تومان')
});
