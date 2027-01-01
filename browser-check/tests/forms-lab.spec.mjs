import {test,expect} from '@playwright/test';
import {fileURLToPath} from 'node:url';
const url=new URL('../../skills/rtl-vibe-ui/examples/forms-lab.html',import.meta.url).href;
const open=(p,i)=>p.locator('nav button').nth(i).click();
const role=(p,index)=>p.selectOption('#role',{index});
const sample=p=>p.click('#sample');
const send=async p=>{await p.click('#submit');await expect(p.locator('#phase')).toContainText('بررسی مدیر')};
const filled=async(p,i)=>{await open(p,i);await sample(p)};
const check=(n,name,fn)=>test('EF-'+n+' '+name,async({page})=>fn(page));
test.beforeEach(async({page})=>{await page.goto(url);await page.evaluate(()=>document.fonts.ready)});
check(1,'empty blocks writes',async p=>{
 await p.click('#submit');await expect(p.locator('#buyer')).toBeFocused();
 expect(await p.evaluate(()=>doc().logs.length)).toBe(0);
});
for(const [n,value] of [[2,'۱۲۳۴۵'],[3,'١٢٣٤٥']])check(n,'localized digits '+n,async p=>{
 await filled(p,3);await p.fill('#amount',value);
 await expect(p.locator('#amountView')).toContainText('۱۲٬۳۴۵');await send(p);
});
check(4,'mixed text and ZWNJ',async p=>{
 const s='می‌خواهم PR-0012';await p.fill('#buyer',s);
 await open(p,0);await open(p,2);await expect(p.locator('#buyer')).toHaveValue(s);
 await filled(p,0);await p.fill('#name','علی‌رضا');await send(p);
 await expect(p.locator('#name')).toHaveValue('علی‌رضا');
 await expect(p.locator('#code')).toHaveValue('۰۰۱۲۵');
});
check(5,'leading zero barcode',async p=>{
 await filled(p,4);await p.fill('#barcode','000012');await send(p);
 await expect(p.locator('#barcode')).toHaveValue('000012');
});
check(6,'exact large total',async p=>{
 await sample(p);await p.fill('#price1','9007199254740993');await p.fill('#discount1','0');
 await expect(p.locator('#total')).toContainText('۱۸٬۰۱۴٬۳۹۸٬۵۰۹٬۴۸۱٬۹۸۶');
});
check(7,'negative denied',async p=>{
 await filled(p,6);await p.fill('#amount','-5');await p.click('#submit');
 await expect(p.locator('#amount')).toHaveAttribute('aria-invalid','true');
});
check(8,'fractional units',async p=>{
 await sample(p);await p.fill('#qty1','۱٫۲۵');await p.fill('#discount1','۲٫۵');
 await expect(p.locator('#total')).toContainText('۶۰۹٬۳۷۵');
});
check(9,'invalid date and reversed range',async p=>{
 await filled(p,5);await p.fill('#start','۱۴۰۲/۱۲/۳۰');await p.click('#submit');await expect(p.locator('#start')).toBeFocused();
 await p.fill('#start','۱۴۰۴/۰۱/۰۴');await p.click('#submit');await expect(p.locator('#end')).toBeFocused();
});
check(10,'leap Esfand',async p=>{await filled(p,5);await send(p)});
check(11,'conditional branch',async p=>{
 await filled(p,0);await p.selectOption('#type','org');await p.click('#submit');
 await expect(p.locator('#company')).toBeFocused();await expect(p.locator('#code')).toHaveCount(0);
 await p.selectOption('#type','person');await expect(p.locator('#code')).toHaveValue('۰۰۱۲۵');
 await p.fill('#code','');await p.selectOption('#type','org');await sample(p);await send(p);
 expect(await p.evaluate(()=>active())).toEqual(['company','reg','phone']);
});
check(26,'forms-09 conditional customer request excludes inactive draft fields',async p=>{
 // The test host alone forwards the unmodified event body. No network leaves Playwright.
 const host='https://forms.invalid',requests=[];
 await p.route('**/*',route=>{
  const req=route.request();
  if(req.url()===host+'/customer'&&req.method()==='POST'){
   requests.push(req.postDataJSON());return route.fulfill({status:204});
  }
  if(req.url()===host+'/form')return route.fulfill({path:fileURLToPath(url),contentType:'text/html; charset=utf-8'});
  return route.abort();
 });
 await p.addInitScript(()=>document.addEventListener('customer-submitted',e=>{
  fetch('/customer',{method:'POST',headers:{'Content-Type':'application/json'},body:e.detail});
 },true));
 await p.goto(host+'/form');await filled(p,0);
 await p.fill('#name','علی‌رضا');await p.selectOption('#type','org');
 await p.click('#submit');await expect(p.locator('#company')).toBeFocused();
 await p.fill('#company','آفتاب');await p.fill('#reg','۰۰۲۳');await p.fill('#note','نمونه');
 await p.selectOption('#type','person');await expect(p.locator('#name')).toHaveValue('علی‌رضا');
 await p.selectOption('#type','org');await expect(p.locator('#company')).toHaveValue('آفتاب');
 await send(p);await expect.poll(()=>requests.length).toBe(1);
 expect(requests[0]).toEqual({type:'org',company:'آفتاب',reg:'۰۰۲۳',phone:'۰۹۰۰۰۰۰۰۰۰۰',note:'نمونه'});
 await role(p,1);await p.fill('#reason','بازبینی');await p.click('#revise');await role(p,0);
 await p.selectOption('#type','person');await send(p);await expect.poll(()=>requests.length).toBe(2);
 expect(requests[1]).toEqual({type:'person',name:'علی‌رضا',code:'۰۰۱۲۵',phone:'۰۹۰۰۰۰۰۰۰۰۰',note:'نمونه'});
});
check(12,'middle deletion',async p=>{
 await p.click('#add');await p.click('#add');await p.fill('#item3','آخر');await p.fill('#price3','۴۲۰۰۰');
 await p.click('[data-del="2"]');await expect(p.locator('#item3')).toHaveValue('آخر');await expect(p.locator('#item2')).toHaveCount(0);
 await expect(p.locator('#price3')).toHaveValue('۴۲۰۰۰');
});
check(13,'invoice recalculation',async p=>{
 await p.click('#add');await sample(p);await p.fill('#qty2','۳');await p.fill('#price2','200000');await p.fill('#discount2','۰');
 await expect(p.locator('#total')).toHaveText('۱٬۵۰۰٬۰۰۰ تومان');
});
check(14,'double submission',async p=>{
 await sample(p);await p.evaluate(()=>{document.querySelector('#submit').click();document.querySelector('#submit').click()});
 await expect(p.locator('#phase')).toContainText('بررسی مدیر');expect(await p.evaluate(()=>doc().logs.length)).toBe(1);
});
check(15,'offline preserves draft',async p=>{
 await sample(p);await p.click('#settings summary');await p.check('#offline');await p.click('#submit');
 await expect(p.locator('#err')).toContainText('قطع');await expect(p.locator('#buyer')).toHaveValue('شرکت نقش آبی');
});
check(16,'refresh',async p=>{
 const scoped=id=>url+'?demoSales=11111&demoScope='+id;
 await p.goto(scoped('A'));
 await p.fill('#note','پیش‌نویس');await p.reload();await expect(p.locator('#note')).toHaveValue('پیش‌نویس');
 await p.goto(scoped('B'));await expect(p.locator('#note')).toHaveValue('');
 await p.goto(scoped('A'));await expect(p.locator('#note')).toHaveValue('پیش‌نویس');
});
check(17,'late reply after changing form',async p=>{
 await sample(p);await p.click('#settings summary');await p.check('#delay');await p.click('#submit');await open(p,1);
 await p.fill('#note','فرم دوم');
 await p.waitForTimeout(1000);
 expect(await p.evaluate(()=>[index,docs[2].state,doc().state,doc().logs.length])).toEqual([1,0,0,0]);
 await expect(p.locator('#note')).toHaveValue('فرم دوم');
});
check(18,'conflict alternatives',async p=>{
 await p.fill('#note','من');await p.click('#conflict');await p.click('#mine');await expect(p.locator('#note')).toHaveValue('من');
 await p.click('#conflict');await p.click('#theirs');await expect(p.locator('#note')).toHaveValue('نیاز به بازبینی');
});
check(19,'role guard',async p=>{
 await sample(p);await send(p);await role(p,1);
 await expect(p.locator('#queue button')).toHaveCount(1);await expect(p.locator('#approve')).toBeVisible();
 await role(p,2);await expect(p.locator('#queue button')).toHaveCount(0);
 expect(await p.evaluate(()=>transition(3))).toBe(false);await expect(p.locator('#approve')).toBeHidden();
});
check(20,'reason and rejection',async p=>{
 await sample(p);await send(p);await role(p,1);await p.click('#reject');await expect(p.locator('#reason')).toBeFocused();
 await p.fill('#reason','مغایرت');await p.click('#reject');await expect(p.locator('#history')).toContainText('مغایرت');
 expect(await p.evaluate(()=>doc().logs.at(-1))).toMatch(/مدیر.*مغایرت/);
});
check(21,'rework preserves draft and revision',async p=>{
 await sample(p);await send(p);await role(p,1);await p.fill('#reason','تعداد');await p.click('#revise');await role(p,0);
 await expect(p.locator('#qty1')).toHaveValue('۲');await p.fill('#qty1','۳');await send(p);await expect(p.locator('#phase')).toContainText('نسخهٔ ۲');
});
check(22,'route at threshold and above',async p=>{
 await filled(p,3);await send(p);await role(p,1);await p.click('#approve');await expect(p.locator('#phase')).toContainText('بررسی مالی');
 await role(p,2);await p.click('#approve');await expect(p.locator('#phase')).toContainText('تأیید نهایی');
 await role(p,0);p.once('dialog',d=>d.accept());await p.click('#again');await sample(p);await p.fill('#amount','1000000');await send(p);
 await role(p,1);await p.click('#approve');await expect(p.locator('#phase')).toContainText('تأیید نهایی');
 for(const amount of ['999999','1000001']){
  await role(p,0);p.once('dialog',d=>d.accept());await p.click('#again');await sample(p);
  await p.fill('#amount',amount);await send(p);await role(p,1);await p.click('#approve');
  await expect(p.locator('#phase')).toContainText(amount==='999999'?'تأیید نهایی':'بررسی مالی');
 }
});
check(23,'CSV duplicate and invalid quantity',async p=>{
 await open(p,7);await p.fill('#csv','001,الف,۳\n۰۰۱,تکرار,4\n002,کالا,-1');await p.click('#submit');
 await expect(p.locator('#err')).toContainText('۲، ۳');await p.fill('#csv','001\tالف\t۳');await send(p);
});
check(24,'only keyboard from document start',async p=>{
 const key=k=>p.keyboard.press(k);
 for(let i=0;i<30&&!(await p.locator('#buyer').evaluate(e=>e===document.activeElement));i++)await key('Tab');
 await expect(p.locator('#buyer')).toBeFocused();await p.keyboard.insertText('خریدار');await key('Tab');await p.keyboard.insertText('1403/12/30');
 for(let i=0;i<15&&!(await p.locator('[data-pick]').evaluate(e=>e===document.activeElement));i++)await key('Tab');
 await key('Enter');await p.keyboard.insertText('P-10000');await key('ArrowDown');await key('Enter');
 await expect(p.locator('#item1')).toHaveValue(/10000/);
 await expect(p.locator('[data-pick]').first()).toBeFocused();
 await key('Shift+Tab');await key('Shift+Tab');await key('Shift+Tab');await expect(p.locator('#price1')).toBeFocused();
 await p.keyboard.insertText('100');await key('Enter');await expect(p.locator('#phase')).toContainText('بررسی مدیر');
});
check(25,'narrow viewport and reduced height',async p=>{
 await p.setViewportSize({width:320,height:680});await filled(p,1);await p.setViewportSize({width:320,height:340});
 for(let i=0;i<8;i++){
  await open(p,i);expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await p.locator('nav button').nth(i).click({trial:true});
  await p.locator('#submit').click({trial:true});
 }
 await open(p,1);await p.fill('#note','نمونه');await send(p);
});
