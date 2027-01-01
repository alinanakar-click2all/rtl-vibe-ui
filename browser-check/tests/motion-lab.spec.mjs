import {test,expect} from '@playwright/test';
const url=new URL('../../skills/rtl-vibe-ui/examples/motion-lab.html',import.meta.url).href;
async function open(page,width=1280){
  await page.setViewportSize({width,height:860});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
}
const scene=(page,name)=>page.locator('[data-scene='+name+']').click();
const count=page=>page.evaluate(()=>document.getAnimations().length);
test('motion lab preserves the outcome with system or local reduced motion',async({page})=>{
  await open(page);
  await page.locator('#level').selectOption('4');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('#mode')).toContainText('دستگاه');
  await page.selectOption('#curve','linear');
  await page.selectOption('#level','3');
  await page.click('#play');
  expect(await count(page)).toBe(0);
  await scene(page,'chart');
  await page.locator('#period').click();
  await expect(page.locator('#total')).toContainText('۳۵۴');
  expect(await count(page)).toBe(0);
  await page.locator('#reduce').check();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await scene(page,'shop');
  await page.locator('#add').click();
  await expect(page.locator('#basket')).toHaveText('سبد ۱');
  expect(await count(page)).toBe(0);
});
test('motion lab switches logical travel, keeps totals final and supports history',async({page})=>{
  await open(page);
  await page.locator('#rate').evaluate(el=>{el.value='.5';el.dispatchEvent(new Event('change'));});
  for(const rtl of [true,false]){
    if(!rtl)await page.locator('#dir').click();
    await scene(page,'chart');
    await expect(page.locator('#chart')).toBeVisible();
    const x=await page.locator('#chart').evaluate(el=>{
      const a=el.getAnimations()[0];a.pause();a.currentTime=0;
      return new DOMMatrix(getComputedStyle(el).transform).m41;
    });
    expect(Math.sign(x)).toBe(rtl?-1:1);
    await expect(page.locator('#total')).toContainText('۴۱۸');
    const bars=()=>page.locator('#chart .bar').evaluateAll(nodes=>nodes.map(n=>[
      n.querySelector('b').textContent,n.querySelector('i').style.height
    ]));
    const initial=await bars();
    expect(initial).toEqual([38,54,42,68,57,73,86].map(n=>[n.toLocaleString('fa-IR'),n+'%']));
    await page.evaluate(()=>document.getAnimations().forEach(a=>a.finish()));
    expect(await bars()).toEqual(initial);
    await expect(page.locator('#total')).toContainText('۴۱۸');
    await page.goBack();
    await expect(page.locator('#hero')).toBeVisible();
  }
});
test('motion lab handles drag, cancellation and equivalent keyboard choice',async({page})=>{
  await open(page);
  await scene(page,'shop');
  await page.locator('#level').selectOption('0');
  const pot=page.locator('#product');
  const {x,y,width,height}=await pot.boundingBox();
  await page.mouse.move(x+width/2,y+height/2);
  await page.mouse.down();
  await page.mouse.move(x+width/2+50,y+height/2,{steps:5});
  await page.mouse.up();
  await expect(page.locator('#note')).toHaveText('رنگ فیروزه‌ای');
  await page.mouse.down();
  await page.mouse.move(x+width/2-45,y+height/2);
  await page.mouse.up();
  await expect(page.locator('#note')).toHaveText('رنگ سفالی');
  await page.locator('#level').selectOption('3');
  await pot.evaluate(el=>el.addEventListener('pointerdown',e=>el.dataset.pointer=e.pointerId,{once:true}));
  await page.mouse.down();
  await page.mouse.move(x+width/2+60,y+height/2);
  await pot.evaluate(el=>el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:Number(el.dataset.pointer)})));
  await page.mouse.up();
  await expect(pot).toHaveCSS('transform','none');
  await expect(page.locator('#note')).toHaveText('رنگ سفالی');
  await page.locator('#pick').press('Enter');
  await expect(page.locator('#note')).toHaveText('رنگ فیروزه‌ای');
  await expect(page.locator('#basket')).toHaveText('سبد ۰');
});
test('motion lab suppresses pointer and scroll effects on reduction',async({page})=>{
  await open(page,1100);
  await page.setViewportSize({width:1100,height:660});
  await page.locator('#art').hover({position:{x:60,y:90}});
  await expect(page.locator('#art')).not.toHaveCSS('transform','none');
  const light=page.locator('#art .light');
  await expect(light).toHaveCSS('opacity','1');
  await page.mouse.move(0,0);
  await expect(light).toHaveCSS('opacity','0');
  await expect(page.locator('#art')).toHaveCSS('transform','none');
  await page.evaluate(()=>scrollTo(0,120));
  await expect(page.locator('#ridges')).not.toHaveCSS('transform','none');
  await page.locator('#reduce').check();
  await page.locator('#art').hover({position:{x:60,y:90}});
  await expect(light).toHaveCSS('opacity','0');
  for(const id of ['art','ridges'])await expect(page.locator('#'+id)).toHaveCSS('transform','none');
  await page.locator('#phone').click();
  expect((await page.locator('#stage').boundingBox()).width).toBe(390);
});
test('motion lab reflows all scenes and interrupts playback without hiding content',async({page})=>{
  await open(page,320);
  for(const dir of ['rtl','ltr']){
    if(dir==='ltr')await page.locator('#dir').click();
    for(const name of ['hero','chart','shop']){
      await scene(page,name);
      const card=page.locator('#'+name);
      await expect(card).toBeVisible();
      await page.locator('#play').click();
      await page.locator('#level').selectOption('0');
      expect(await count(page)).toBe(0);
      const heading=card.locator('h2');
      await expect(heading).toBeVisible();
      // Glyphs can extend beyond the line box. Check the text against actual clipping ancestors.
      expect(await heading.evaluate(h=>{
        const range=document.createRange();range.selectNodeContents(h);
        const text=range.getBoundingClientRect();
        if(!/\p{Script=Arabic}/u.test(h.innerText)||!text.height||text.left< -1||text.right>innerWidth+1)return false;
        for(let el=h;el;el=el.parentElement){
          const style=getComputedStyle(el),box=el.getBoundingClientRect();
          if(style.opacity==='0'||style.visibility==='hidden')return false;
          if(style.overflowY!=='visible'&&(text.top<box.top-1||text.bottom>box.bottom+1))return false;
          if(style.overflowX!=='visible'&&(text.left<box.left-1||text.right>box.right+1))return false;
        }
        return true;
      })).toBe(true);
      expect(await card.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
      await page.locator('#level').selectOption('4');
    }
  }
});
