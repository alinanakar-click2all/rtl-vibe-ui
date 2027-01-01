import {test,expect} from '@playwright/test'

const lab=name=>new URL('../../skills/rtl-vibe-ui/examples/'+name+'-lab.html',import.meta.url).href
const nav=async(p,id)=>{
  await p.goto(lab('navigation')+'#'+id)
  await expect(p.locator('#tabs [aria-current]')).toHaveAttribute('data-go',id)
}
test('forms-14 | local attachment names and byte counts survive editing',async({page:p})=>{
  await p.goto(lab('forms'))
  for(const i of [1,6]){
    await p.locator('#nav button').nth(i).click()
    await p.setInputFiles('#attach',['سند A-12.txt','نامه.txt'].map((name,k)=>({name,mimeType:'text/plain',buffer:Buffer.alloc(k+2)})))
    await expect(p.locator('#files')).toHaveText('سند A-12.txt • ۲ بایت، نامه.txt • ۳ بایت')
    await expect(p.locator('#status')).not.toContainText(/ارسال شد|بارگذاری شد/)
    await p.locator('#body input:not([type=file])').first().fill('آزمایش')
    await expect(p.locator('#files')).toContainText('نامه.txt')
    await p.setInputFiles('#attach',[])
    await expect(p.locator('#files')).toBeEmpty()
  }
})

test('navigation-01 | persistent module links become a drawer on mobile',async({page:p})=>{
  await p.goto(lab('navigation'))
  await p.selectOption('#pattern','0')
  await expect(p.locator('#links [data-go=orders]')).toBeVisible()
  await p.setViewportSize({width:360,height:800})
  await expect(p.locator('#side')).toBeHidden()
  await expect(p.locator('#bottom a')).toHaveCount(3)
  await p.click('#menu')
  await p.locator('#items summary').filter({hasText:'فروش'}).first().click()
  await p.locator('#items [data-go=orders]').click()
  await expect(p.locator('#list button')).toHaveCount(80)
})

test('navigation-10 | clear recents preserves documents and notes',async({page:p})=>{
  await nav(p,'orders')
  const ids=await p.locator('#list button').allTextContents()
  expect(ids).toHaveLength(80)
  await p.click('#list [data-go=inv00125]')
  await p.fill('#note','پیگیری ۱۲۵')
  await p.click('#keep')
  await nav(p,'saved')
  const recent=p.locator('#content article').filter({has:p.locator('#forget')})
  await expect(recent.locator('[data-go=inv00125]')).toBeVisible()
  await p.click('#forget')
  await expect(recent.locator('[data-go]')).toHaveCount(0)
  await nav(p,'orders')
  expect(await p.locator('#list button').allTextContents()).toEqual(ids)
  await p.click('#list [data-go=inv00125]')
  await expect(p.locator('#note')).toHaveValue('پیگیری ۱۲۵')
})

test('navigation-11 | invoice hierarchy ignores previous destination',async({page:p},info)=>{
  await nav(p,'stock')
  await nav(p,'inv00125')
  const path=p.locator('#crumb')
  await expect(path.locator('a,button,span')).toHaveText(['خانه','فروش','فهرست فاکتورها','فاکتور 00125'])
  await path.screenshot({path:info.outputPath('path.png')})
  await path.locator('[data-go=orders]').click()
  await expect(p.locator('#list')).toBeVisible()
  await path.locator('[data-go=home]').click()
  await expect(path).toBeEmpty()
})

test('responsive-03 | both reach maps mirror without intercepting controls',async({page:p},info)=>{
  await p.goto(lab('responsive'))
  await p.setViewportSize({width:390,height:850})
  for(const [side,pos] of [['right','100%'],['left','0%']]){
    await p.selectOption('#reach',side)
    await expect(p.locator('#map')).toHaveCSS('pointer-events','none')
    expect(await p.locator('#map').evaluate(el=>getComputedStyle(el).backgroundImage)).toContain('at '+pos+' 100%')
    await p.locator('#map').screenshot({path:info.outputPath(side+'.png')})
    await p.click('#add')
    await p.fill('#address','پلاک ۱۲')
    await p.click('#back')
  }
})

test('responsive-05 | collapsing details preserves price and checkout',async({page:p},info)=>{
  await p.goto(lab('responsive'))
  await p.setViewportSize({width:360,height:800})
  for(const open of [true,false]){
    await p.click('#detail summary')
    await expect(p.locator('#detail')).toHaveJSProperty('open',open)
    await expect(p.locator('.price')).toHaveText('۴۸۰٬۰۰۰ تومان')
    await expect(p.locator('#add')).toBeEnabled()
  }
  await p.locator('#product').screenshot({path:info.outputPath('product.png')})
  await p.click('#add')
  await expect(p.locator('#total')).toContainText('۴۸۰٬۰۰۰')
})

test('communication-18 | practice presence and typing stay inside the conversation',async({page:p})=>{
  const external=[]
  await p.route(/^https?:/,route=>{external.push(route.request().url());return route.abort()})
  await p.goto(lab('communication'))
  const go=i=>p.click('#nav [data-page="'+i+'"]')
  await go(6)
  await expect(p.locator('footer')).toContainText('هیچ پیامی خارج')
  await expect(p.locator('.thread > small')).toContainText('آنلاین')
  await p.fill('#message','سلام')
  await expect(p.locator('#typing')).toContainText('در حال نوشتن')
  await go(7)
  await expect(p.locator('#typing')).toBeEmpty()
  await go(13)
  await expect(p.locator('#typing,.thread')).toHaveCount(0)
  await p.click('#network')
  await go(6)
  await expect(p.locator('.thread > small')).toContainText('آفلاین')
  expect(external).toEqual([])
})

test('dashboard-10 | compact rows retain functional targets',async({page:p},info)=>{
  await p.goto(lab('dashboard'))
  const row=p.locator('#rows tr').first()
  const height=async()=> (await row.boundingBox()).height
  const normal=await height()
  await p.click('#density')
  expect(await height()).toBeLessThan(normal)
  await row.screenshot({path:info.outputPath('compact.png')})
  for(const control of ['button','input']){
    const {width,height}=await row.locator(control).boundingBox()
    expect(Math.min(width,height)).toBeGreaterThanOrEqual(44)
  }
  await row.locator('input').check()
  await row.locator('button').click()
  await expect(p.locator('#record')).toContainText(await row.locator('td').first().innerText())
  await p.keyboard.press('Escape')
  await p.click('#density')
  expect(await height()).toBe(normal)
  await expect(row.locator('input')).toBeChecked()
})

const scenes=[['hero','۳'],['chart','۱'],['shop','۲']]
test('motion-01 | suggested intensity follows the scene and reduced motion',async({page:p})=>{
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.goto(lab('motion'))
  for(const [scene,level] of scenes){
    await p.click('[data-scene='+scene+']')
    await expect(p.locator('#mode')).toContainText('شدت مؤثر '+level)
  }
  await p.check('#reduce')
  await expect(p.locator('#meter')).toHaveText('حرکت خاموش است')
})

test('motion-10 | interrupted replay reports only the active scene',async({page:p})=>{
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.goto(lab('motion'))
  for(const [scene] of scenes){
    await p.click('[data-scene='+scene+']')
    await expect(p.locator('#'+scene)).toBeVisible()
    await p.click('#play')
    await p.click('#play')
    const title=await p.locator('[data-scene='+scene+']').innerText()
    await expect(p.locator('#mode')).toContainText(title)
    await expect(p.locator('#meter')).toContainText(/میلی‌ثانیه.*نمونه/)
    await expect(p.locator('.scene:visible')).toHaveAttribute('id',scene)
  }
})
