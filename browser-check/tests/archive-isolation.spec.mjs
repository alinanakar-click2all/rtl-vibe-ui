import { test, expect } from '@playwright/test'

const lab = new URL('../../skills/rtl-vibe-ui/examples/archive-lab.html', import.meta.url)

test('archive-18, archive-19, archive-24 | notes and metadata stay with their document', async ({ page }) => {
  await page.goto(lab.href)
  await page.locator('#nav [data-go="14"]').click()
  const select = id => page.locator('#results [data-op="select"][data-id="' + id + '"]').click()
  const entries = page.locator('#detail p')
  const notes = ['درخواست A-01', 'پاسخ B-02']
  await select(1)
  for (const note of notes) {
    await page.locator('#note').fill(note)
    await page.locator('#comment').click()
  }
  await expect(entries).toHaveText(notes)
  await page.locator('#key').fill('مرجع')
  await page.locator('#val').fill('IR-۱۴۰۵')
  await page.locator('#meta').click()
  const expected = ['مرجع • IR-۱۴۰۵', ...notes]
  await expect(entries).toHaveText(expected)
  await select(2)
  await expect(page.locator('#note')).toBeVisible()
  await expect(entries).toHaveCount(0)
  await select(1)
  await expect(entries).toHaveText(expected)
})

const go = (page, i) => page.locator('[data-go="'+i+'"]').first().click()

test.describe('Q04', () => {
  let failures
  test.afterEach(() => expect(failures).toEqual([]))
  test.beforeEach(async ({ page }) => {
    failures = []
    page.on('pageerror', error => failures.push(error.message))
    await page.route(/^https?:/, route => {
      failures.push(route.request().url())
      return route.abort()
    })
    await page.goto(lab.href)
  })

  test('archive-01 | task chooser opens the requested view', async ({ page }) => {
    await expect(page.locator('#task')).toBeVisible()
    for (const [kind, i] of Object.entries({file:2, photo:1, large:4, invoice:5, line:6, staff:7, customer:8, camera:10, contract:12, archive:14})) {
      await page.locator('#task').selectOption(kind)
      await page.locator('#openTask').press('Enter')
      await expect(page.locator('#nav [aria-current]')).toHaveAttribute('data-go', String(i))
      await expect(page.locator('#title')).toBeFocused()
    }
  })

  test('archive-04 | RTL document path survives tree selection', async ({ page }, info) => {
    await go(page,14)
    await page.locator('#view > details > summary').click()
    await page.getByText('حقوقی',{exact:true}).filter({visible:true}).first().click()
    await page.locator('[data-op="tree"][data-id="2"]').press('Enter')
    const path = page.locator('#path')
    await expect(path.locator('li')).toHaveText(['آفتاب','حقوقی','قرارداد شرکت ABC-1404-v2 .pdf'])
    await expect(path.locator('bdi').last()).toHaveCSS('direction','ltr')
    for (const width of [1280,320]) {
      await page.setViewportSize({width,height:800})
      await expect(path).toHaveCSS('direction','rtl')
      const [org,folder,file] = await path.locator('li').evaluateAll(items => items.map(el => el.getBoundingClientRect().right))
      expect(org).toBeGreaterThan(folder)
      if(width>320) expect(folder).toBeGreaterThan(file)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await path.screenshot({path:info.outputPath('path-'+width+'.png')})
    }
    await page.locator('#search').fill('no-result')
    await expect(path).toHaveCount(0)
  })

  test('archive-23 | personnel records stay separate from customer links', async ({ page }) => {
    await go(page,8)
    await expect(page.locator('#linkFile option')).not.toContainText(['مدارک استخدام'])
    await page.locator('#linkFile').selectOption({label:'نامه خرید.txt'})
    await page.locator('#show').click()
    await expect(page.locator('#heading')).toHaveText('نامه خرید.txt')
    await page.locator('#close').click()
    await page.locator('[data-op="bind"]').click()
    await expect(page.locator('#view .panel')).toContainText('نامه خرید')
    await go(page,7)
    await expect(page.locator('#staffFiles')).toContainText('مدارک استخدام')
    await expect(page.locator('#staffFiles')).not.toContainText('نامه خرید')
    await page.locator('[data-op="verify"][data-id="1"]').click()
    await go(page,8)
    await expect(page.locator('#view .panel')).toContainText('نامه خرید')
    await expect(page.locator('#view')).not.toContainText('مدارک استخدام')
  })

  test('archive-26 | generated scan enters media after approval', async ({ page }) => {
    await go(page,10)
    await page.locator('#saveScan').click()
    await page.locator('#start').click()
    await page.locator('[data-op="approve"]').click()
    await go(page,1)
    await expect(page.locator('#results')).toContainText('اسکن')
    await expect(page.locator('#results img')).toBeVisible()
    await page.locator('#folder').selectOption({label:'مالی'})
    await expect(page.locator('#results')).not.toContainText('اسکن')
  })

  test('archive-33 | history follows company and branch', async ({ page }) => {
    await go(page,16)
    await page.locator('#share').click()
    for (const [id,index,expected] of [['org',1,0],['org',0,1],['branch',1,0],['branch',0,1]]) {
      await page.locator('#'+id).selectOption({index})
      await go(page,16)
      await expect(page.locator('#view p').filter({hasText:'اشتراک آزمایشی ثبت شد'})).toHaveCount(expected)
    }
  })

  async function purchase(page) {
    await go(page,18)
    for(let i=1;i<=20;i++){
      await page.locator('#step').click()
      await expect(page.locator('progress')).toHaveAttribute('value',String(i))
    }
    await expect(page.locator('#view')).toContainText('بایگانی خرید کامل شد')
  }

  test('archive-14 | generated invoice PDF downloads locally', async ({ page }) => {
    await purchase(page)
    await go(page,9)
    await page.locator('#linkFile').selectOption({label:'خرید-۰۰۱۲۵.pdf'})
    await page.locator('#show').click()
    const download = page.waitForEvent('download')
    await page.locator('#body a[download]').click()
    const file = await download
    expect(file.suggestedFilename()).toBe('خرید-۰۰۱۲۵.pdf')
    const {readFile} = await import('node:fs/promises')
    const bytes = await readFile(await file.path())
    expect(bytes.toString('ascii',0,5)).toBe('%PDF-')
    expect(bytes.subarray(-20).toString().trim()).toMatch(/%%EOF$/)
  })

  test('archive-34 | purchase updates dashboard totals', async ({ page }) => {
    const metric = name => page.locator('#view .panel').filter({hasText:name}).locator('h2')
    await go(page,17)
    await expect(metric('خرید ثبت شده')).toHaveText('۰')
    await purchase(page)
    await page.locator('#view [data-go="17"]').click()
    await expect(metric('خرید ثبت شده')).toHaveText('۹۰۰٬۰۰۰')
    await expect(metric('اعلان‌ها')).toHaveText('۲')
    await expect(metric('سند فعال')).toHaveText('۱۰')
  })

  test('archive-35 | all views and full flow work offline', async ({ page }) => {
    const views = page.locator('#nav button')
    await expect(views).toHaveCount(18)
    for(let i=0;i<18;i++){
      const title = await views.nth(i).innerText()
      await views.nth(i).click()
      await expect(page.locator('#title')).toHaveText(title)
      await expect(page.locator('#view')).not.toBeEmpty()
      await expect(page.locator('#view')).not.toContainText('دسترسی ندارید')
    }
    await purchase(page)
  })
})
