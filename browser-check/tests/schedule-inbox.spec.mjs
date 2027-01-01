import { test, expect } from '@playwright/test'

const go = (page,i) => page.locator('header [data-page="'+i+'"], #nav [data-page="'+i+'"]').click()
const select = (page,id,index) => page.locator('#'+id).selectOption({index})
const metric = (page,label) => page.locator('#view .box, #view .cards article').filter({hasText:label}).locator('h2')
const fa = n => String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])
const open = (page,id) => page.locator('[data-op=open][data-id="'+id+'"]').click()
const forward = page => page.locator('[data-op=forward][data-i="2"]').click()

test.beforeEach(async ({page},info) => {
  const name = info.title.startsWith('office')?'office':'calendar'
  await page.goto(new URL('../../skills/rtl-vibe-ui/examples/'+name+'-lab.html',import.meta.url).href)
})

test('calendar-01 | known birthday and resource availability', async ({page}) => {
  await go(page,0)
  await page.fill('#birth','۱۳۹۰/۰۲/۱۶')
  await page.click('#age')
  await expect(page.locator('#status')).toContainText('۱۴ سال')
  await go(page,4)
  await select(page,'mode',9)
  await expect(page.locator('#view .box').nth(1)).toContainText('نارنج • آزاد')
  await expect(page.locator('#view .box').first()).toContainText('جلسهٔ مالی')
})

test('calendar-11 | selected day remains identifiable through week and month', async ({page}) => {
  await go(page,4)
  await page.fill('#jump','1405/02/29')
  await page.click('#jumpBtn')
  await select(page,'mode',2)
  await expect(page.locator('#view [aria-current=date]')).toContainText('۱۴۰۵/۰۲/۲۹')
  await select(page,'mode',4)
  await expect(page.locator('[data-day][aria-pressed=true]')).toHaveAttribute('aria-label',/۱۴۰۵\/۰۲\/۲۹/)
  await expect(page.locator('#today')).toHaveCount(1)
})

test('calendar-18 | leave and mission block only the participant during absence', async ({page}) => {
  await go(page,9)
  for(const [title,person] of [['مرخصی',0],['مأموریت',1]]){
    const result = await page.evaluate(({title,person})=>{
      const start=base*1440+480
      const events=[{title,people:[person],room:null,start,end:start+60}]
      return [person,2].map(id=>slots(policyFor(),events,base,[id],30).filter(s=>s.room===0).slice(0,2).map(s=>s.start-start))
    },{title,person})
    expect(result).toEqual([[60,90],[0,30]])
  }
})

test('calendar-25 | capacity tracks open estimates in each branch', async ({page}) => {
  const check=async hours=>{
    await go(page,13)
    await expect(page.locator('progress[aria-label="علی"]')).toHaveAttribute('value',String(hours))
  }
  await check(27)
  await go(page,10)
  await forward(page)
  await check(18)
  await select(page,'branch',1)
  await check(27)
  await select(page,'branch',0)
  await check(18)
})

test('calendar-27 | priority quadrants partition every task', async ({page}) => {
  await go(page,14)
  await expect(page.locator('.lane h2')).toHaveText(['فوری و مهم','مهم','فوری','سایر'])
  for(const [i,ids] of [[1,5],[2],[3],[4]].entries()){
    expect(await page.locator('.lane').nth(i).locator('article').evaluateAll(nodes=>nodes.map(el=>Number(el.dataset.id)))).toEqual(ids)
  }
})

test('calendar-28 | seven personal dates cross a month boundary', async ({page}) => {
  await page.fill('#jump','1405/06/29')
  await page.click('#jumpBtn')
  await go(page,5)
  const days=await page.locator('#view h2').allTextContents()
  expect(days.map(s=>s.slice(-5))).toEqual(['۰۶/۲۹','۰۶/۳۰','۰۶/۳۱','۰۷/۰۱','۰۷/۰۲','۰۷/۰۳','۰۷/۰۴'])
})

test('calendar-39 | open task count changes after completion', async ({page}) => {
  await go(page,19)
  await expect(metric(page,'کارهای باز')).toHaveText('۴')
  await go(page,11)
  await forward(page)
  await go(page,19)
  await expect(metric(page,'کارهای باز')).toHaveText('۳')
})

test('calendar-40 | committee progress and archive remain scoped', async ({page}) => {
  await go(page,20)
  for(let i=1;i<=25;i++){
    await page.click('#step')
    await expect(page.locator('progress')).toHaveAttribute('value',String(i))
    if(i===12){
      await select(page,'org',1)
      await go(page,20)
      await expect(page.locator('progress')).toHaveAttribute('value','0')
      await select(page,'org',0)
      await go(page,20)
      await expect(page.locator('progress')).toHaveAttribute('value','12')
    }
  }
  await go(page,19)
  await expect(metric(page,'بایگانی')).toHaveText('۱')
  await expect(metric(page,'مصوبات')).toHaveText('۱')
})

test('office-02 | each view labels its active scope', async ({page}) => {
  await select(page,'org',1)
  await select(page,'branch',1)
  const names=await page.locator('#viewType option').allTextContents()
  expect(new Set(names).size).toBe(15)
  for(const [i,name] of names.entries()){
    await select(page,'viewType',i)
    await expect(page.locator('#viewScope')).toHaveText(name+' • باران / یزد • مدیر واحد',{timeout:1000})
    await expect(page.locator('#viewScope')).toBeVisible()
  }
})

test('office-08 | decision context precedes action', async ({page}) => {
  await open(page,125)
  const detail=page.locator('#detail')
  const before=(await detail.innerText()).split('دلیل رد')[0]
  for(const text of ['فرستنده','مینا','۱۸۵٬۰۰۰٬۰۰۰ تومان','علت درخواست','جایگزینی']) expect(before).toContain(text)
  await expect(page.locator('#approve')).toBeVisible()
})

test('office-12 | decision summary follows selected case', async ({page}) => {
  for(const [id,title,amount] of [[125,'خرید تجهیزات اداری','۱۸۵٬۰۰۰٬۰۰۰'],[126,'تمدید قرارداد پشتیبانی','۹۰٬۰۰۰٬۰۰۰']]){
    await open(page,id)
    await expect(page.locator('#detail h2')).toHaveText(title)
    await expect(page.locator('#detail .amount')).toHaveText(amount+' تومان')
  }
})

test('office-15 | prediction and actual history belong to one case', async ({page}) => {
  await open(page,125)
  await page.click('#approve')
  await go(page,6)
  await expect(page.locator('#forecast')).toContainText('مسیر پیش‌بینی‌شده',{timeout:1000})
  await expect(page.locator('#history')).toContainText('مدیر واحد • تأیید')
  await go(page,1)
  await open(page,126)
  await go(page,6)
  await expect(page.locator('#history')).toContainText('هنوز تصمیمی ثبت نشده')
})

test('office-17 | projected responsibilities and handoffs follow the amount', async ({page}) => {
  await go(page,6)
  const lanes=page.locator('#forecast li')
  await expect(lanes).toHaveCount(6,{timeout:1000})
  await expect(lanes).toContainText(['متقاضی','مدیر واحد','کارشناس مالی و تدارکات','دبیر','مدیرعامل','پایان'])
  await expect(lanes.nth(2)).toContainText('تحویل به دبیر')
  await go(page,1)
  await open(page,131)
  await go(page,6)
  await expect(lanes).toHaveCount(3)
  await expect(lanes.nth(1)).toContainText('پایان')
})

test('office-34 | three personalized local previews', async ({page}) => {
  const requests=[]
  await page.route(/^https?:/,route=>{requests.push(route.request().url());return route.abort()})
  await go(page,16)
  await page.fill('#body','سلام {نام}، مبلغ {مبلغ}')
  await page.click('#edit')
  await page.click('#merge-preview summary')
  await expect(page.locator('#merge-preview p')).toHaveText(['برنامه‌ریزی','پشتیبانی','مالی'].map(s=>'واحد '+s+' • سلام واحد '+s+'، مبلغ ۱۸۵٬۰۰۰٬۰۰۰'))
  expect(requests).toEqual([])
})

test('office-39 | status partition matches visible cases across roles', async ({page}) => {
  for(const role of [0,5]){
    await select(page,'role',role)
    const n=await page.locator('.ticket').count()
    expect(n).toBe(role?10:9)
    await go(page,24)
    await expect(metric(page,/^ورودی/)).toHaveText(fa(n))
    await expect(metric(page,/^باز/)).toHaveText(fa(n-1))
    await expect(metric(page,/^تکمیل/)).toHaveText('۱')
    await expect(metric(page,'رد شده')).toHaveText('۰')
  }
})

test('office-40 | one hour adds sixty minutes per open case', async ({page}) => {
  const wait=async()=>{
    await go(page,23)
    return page.locator('#view progress').evaluateAll(items=>items.map(el=>Number(el.getAttribute('value'))))
  }
  const initial=await wait()
  await go(page,20)
  await page.click('#hour')
  const next=await wait()
  expect(next.map((v,i)=>v-initial[i])).toEqual([240,60,60,0,60,0,0,60])
  await select(page,'branch',1)
  expect(await wait()).toEqual(initial)
})
