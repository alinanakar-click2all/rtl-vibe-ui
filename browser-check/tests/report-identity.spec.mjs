import { test, expect } from '@playwright/test'

const pick = (p,id,index) => p.locator('#'+id).selectOption({index})
const permissions = p => p.locator('#matrix [data-id]:checked').evaluateAll(nodes=>nodes.map(el=>Number(el.dataset.id)))
const number = s => Number(s.replaceAll('٬','').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))

test.beforeEach(async ({page},info)=>{
  const lab=info.title.split('-')[0]
  await page.goto(new URL('../../skills/rtl-vibe-ui/examples/'+lab+'-lab.html',import.meta.url).href)
})

test('report-01 | executive comparison and formal invoice',async ({page})=>{
  await pick(page,'kind',6)
  await expect(page.locator('.bars button')).toHaveCount(4)
  await expect(page.locator('thead th')).toHaveText(['محصول','دورهٔ قبل','این دوره','تغییر'])
  await pick(page,'kind',0)
  await expect(page.locator('.meta')).toContainText('FA-00125')
  await expect(page.locator('thead th')).toHaveText(['شرح کالا','شناسه','تعداد','فی','مالیات','مبلغ'])
  await expect(page.locator('.sign')).toBeVisible()
})

test('report-02 | monochrome and document status preserve amounts',async ({page})=>{
  const total=page.locator('.total')
  const original=await total.innerText()
  await page.check('#mono')
  await expect(page.locator('article')).toHaveCSS('filter','grayscale(1)')
  for(const [i,s] of ['نمونه','پیش‌نویس','محرمانه'].entries()){
    await pick(page,'stamp',i)
    await expect(page.locator('.brand span')).toHaveText(s)
    await expect(total).toHaveText(original)
  }
  await page.uncheck('#mono')
  await expect(page.locator('article')).toHaveCSS('filter','none')
  await expect(total).toHaveText(original)
})

test('report-10 | executive drill filters both sales categories',async ({page})=>{
  for(const [i,category,products] of [[0,'خانه',['گلدان سفالی','کاسهٔ آبی']],[1,'پوشاک',['پارچهٔ دست‌باف','روسری نخی']]]){
    await pick(page,'kind',6)
    await page.locator('.bars button').nth(i).click()
    await expect(page.locator('#kind')).toHaveValue('گزارش فروش')
    await expect(page.locator('#filter')).toHaveValue(category)
    const rows=await page.locator('tbody td:first-child').allTextContents()
    expect(rows).toHaveLength(6)
    expect(new Set(rows)).toEqual(new Set(products))
  }
})

test('report-11 | monthly sums equal product sums and footer',async ({page})=>{
  await pick(page,'kind',4)
  await pick(page,'group',2)
  for(const filter of [0,1,2]){
    await pick(page,'filter',filter)
    const sums=[0,0,0,0]
    const rows=page.locator('tbody tr')
    await expect(rows).toHaveCount(filter?2:4)
    for(const row of await rows.all()){
      const values=(await row.locator('td').allTextContents()).slice(1).map(number)
      expect(values[3]).toBe(values[0]+values[1]+values[2])
      values.forEach((v,j)=>sums[j]+=v)
    }
    expect(sums[3]).toBe([4932000,2532000,2400000][filter])
    const footer=await page.locator('.total').innerText()
    expect(footer.match(/[۰-۹٬]+/g).map(number)).toEqual(sums)
  }
})

test('report-15 | draft remains legible outside numbers on every printed page',async ({page},info)=>{
  await pick(page,'kind',4)
  await pick(page,'count',1)
  await pick(page,'stamp',1)
  await page.emulateMedia({media:'print'})
  await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')))
  const sheets=page.locator('#pages article')
  expect(await sheets.count()).toBeGreaterThan(1)
  for(const sheet of await sheets.all()){
    await expect(sheet.locator('.brand span')).toHaveText('پیش‌نویس')
    await expect(sheet.locator('.brand span')).toBeVisible()
    expect(await sheet.evaluate(el=>{
      const rect=node=>node.getBoundingClientRect()
      const cells=[...el.querySelectorAll('td,.total')].map(rect)
      return [...el.querySelectorAll('.brand span,.mark')].map(rect).some(a=>
        cells.some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))
    })).toBe(false)
  }
  await page.pdf({path:info.outputPath('draft.pdf'),preferCSSPageSize:true,printBackground:true})
})

test('report-16 | QR and barcode each have matching visible text',async ({page})=>{
  await pick(page,'kind',9)
  const codes=page.locator('.label svg')
  await expect(codes).toHaveCount(2)
  for(const [i,text] of ['SKU-00125','00125'].entries()){
    await expect(codes.nth(i)).toHaveAttribute('aria-label',text)
    await expect(codes.nth(i).locator('xpath=following-sibling::*[1][self::bdi]')).toHaveText(text,{timeout:1000})
    await expect(codes.nth(i).locator('xpath=following-sibling::*[1][self::bdi]')).toBeVisible()
  }
})

test('identity-06 | cancelled passkey does not restore expired session',async ({page})=>{
  await pick(page,'scene',10)
  await page.click('#timeout')
  await pick(page,'scene',0)
  await page.click('#passkey')
  await expect(page.locator('#provider')).toHaveValue('کلید عبور دستگاه')
  await page.click('#fail')
  await expect(page.locator('#status')).toContainText('ورود لغو شد')
  await expect(page.locator('#actor')).toHaveCount(0)
  await pick(page,'scene',9)
  await expect(page.locator('#reauth')).toBeVisible()
  await expect(page.locator('#matrix')).toHaveCount(0)
})

test('identity-17 | copied role can be discarded without changing grants',async ({page})=>{
  await pick(page,'scene',8)
  const before=await permissions(page)
  await page.click('#copy')
  expect(await permissions(page)).toEqual([0,2,5,10,13])
  await page.click('#undo')
  expect(await permissions(page)).toEqual(before)
  await expect(page.locator('#save')).toBeDisabled()
  await pick(page,'scene',9)
  expect(await permissions(page)).toEqual(before)
})

test('identity-18 | cell toggle updates parent and change count',async ({page})=>{
  await pick(page,'scene',9)
  const parent=page.locator('[data-group="2"]')
  await page.uncheck('[data-id="10"]')
  await expect(parent).not.toBeChecked()
  await expect(parent).toHaveJSProperty('indeterminate',false)
  await expect(page.locator('#changes')).toContainText('حذف ۱')
  await page.check('[data-id="10"]')
  await expect(parent).toHaveJSProperty('indeterminate',true)
  await expect(page.locator('#changes')).toContainText('حذف ۰')
  await parent.check()
  await expect(parent).toBeChecked()
  await expect(page.locator('#changes')).toContainText('افزوده ۴')
})

test('identity-20 | four modules expose differences without relying on color',async ({page},info)=>{
  await pick(page,'scene',9)
  await pick(page,'compare',0)
  for(const [i,n] of [2,3,4,5].entries()){
    const diff=page.locator('#matrix tbody tr').nth(i).locator('td.diff')
    await expect(diff).toHaveCount(n)
    await expect(diff.first()).toContainText('تفاوت',{timeout:1000})
  }
  await page.locator('#matrix').screenshot({path:info.outputPath('matrix.png')})
})

test('identity-21 | impact includes primary and complementary roles before save',async ({page})=>{
  await pick(page,'scene',6)
  await page.click('[data-person="2"]')
  await pick(page,'secondary',2)
  await page.click('#saveUser')
  await pick(page,'scene',9)
  await page.uncheck('[data-id="1"]')
  const impact=page.locator('#changes')
  for(const name of ['علی رضایی','مریم شریفی','نرگس کیانی']) await expect(impact).toContainText(name)
  await expect(impact).not.toContainText('سارا پارسا')
  await page.click('#undo')
  await expect(impact).toContainText('هیچ‌کس')
})
