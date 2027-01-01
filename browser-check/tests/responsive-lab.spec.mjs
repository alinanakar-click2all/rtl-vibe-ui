import {test,expect} from '@playwright/test';
const url=new URL('../../skills/rtl-vibe-ui/examples/responsive-lab.html',import.meta.url).href;
async function check(page){
 const faults=await page.evaluate(()=>{
  const v=document.querySelector('#view');
  const errors=[];
  if(v.scrollWidth>v.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)errors.push('horizontal overflow');
  const targets=[...v.querySelectorAll('input,button,select,summary')].filter(e=>e.offsetWidth);
  for(const [index,el] of targets.entries()){
   const a=el.getBoundingClientRect();
   if(a.width<44||a.height<44||el.scrollWidth>el.clientWidth+1)errors.push(el.id||el.tagName);
   for(const other of targets.slice(index+1)){
    const b=other.getBoundingClientRect();
    if(a.right>b.left+1&&a.left<b.right-1&&a.bottom>b.top+1&&a.top<b.bottom-1)errors.push('overlap '+el.id+' '+other.id);
   }
  }
  return errors;
 });
 expect(faults).toEqual([]);
}
for(const w of [320,360,375,390,412,430,600,768,1024,1280,1440,1920,2560]){
 test('purchase and rotate at '+w,async({page})=>{
  const h=w<600?844:w<1000?1024:900;
  await page.setViewportSize({width:w,height:h});
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  await check(page);
  await page.fill('#find','سرو');
  await page.selectOption('#filter','city');
  await expect(page.locator('#empty')).toBeVisible();
  await page.selectOption('#filter','nature');
  await page.click('summary');
  await page.selectOption('#paper',{label:'سفید'});
  await page.click('#add');
  await page.click('#submit');
  await expect(page.locator('#address')).toBeFocused();
  await page.fill('#address','خیابان نمونه ۱۲');
  await page.selectOption('#shipping','50000');
  await check(page);
  await page.setViewportSize({width:h,height:w});
  await expect(page.locator('#view')).toHaveCSS('width',h+'px');
  await expect(page.locator('#address')).toHaveValue('خیابان نمونه ۱۲');
  await expect(page.locator('#total')).toContainText('۵۳۰٬۰۰۰');
  await check(page);
  await page.click('#back');
  await expect(page.locator('#paper')).toHaveValue('سفید');
  await check(page);
  await page.click('#add');
  await page.click('#submit');
  await expect(page.locator('#receipt')).toContainText('۵۳۰٬۰۰۰');
  await check(page);
  await page.click('#return');
  await expect(page.locator('#find')).toHaveValue('سرو');
  await expect(page.locator('#address')).toHaveValue('');
 });
}
test('manual simulation and enlarged text',async({page})=>{
 await page.goto(url);
 await page.selectOption('#widths','320');
 await page.selectOption('#scale','2');
 for(const id of ['inset','debug','theme','keyboard'])await page.check('#'+id);
 await page.selectOption('#reach','left');
 await expect(page.locator('#map')).toBeVisible();
 await page.click('#direction');
 await check(page);
 await page.click('#add');
 await check(page);
 await page.fill('#address','نشانی آزمایشی ۱۲');
 await page.click('#rotate');
 await expect(page.locator('#device')).toHaveCSS('width','844px');
 await expect(page.locator('#address')).toHaveValue('نشانی آزمایشی ۱۲');
 await check(page);
 await page.click('#submit');
 await expect(page.locator('#receipt')).toBeVisible();
});
