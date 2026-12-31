/** Stage 60: official dashboard analytics regression tests; included in CI. */
import { test, expect } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const official = join(root, 'demo.html');
const artifacts = join(root, 'browser-check/artifacts');
test.use({
  locale: 'fa-IR', timezoneId: 'Asia/Tehran', deviceScaleFactor: 1,
  reducedMotion: 'reduce', colorScheme: 'light'
});
const capture = { animations: 'disabled', caret: 'hide', scale: 'css' };
// Chromium on Linux can round an antialiased corner channel by one level.
// Decode PNGs and require exact content everywhere outside the 13px radius plus a 1px border.
async function sameChart(page, a, b) {
  if (a.equals(b)) return true;
  return page.evaluate(async images => {
    const [left, right] = await Promise.all(images.map(async encoded => {
      const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], {type:'image/png'}));
      const {width, height} = bitmap;
      const ctx = new OffscreenCanvas(width,height).getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      return ctx.getImageData(0,0,width,height);
    }));
    const {width, height, data} = left;
    if (width !== right.width || height !== right.height) return false;
    let changed = 0;
    for (let i=0; i<data.length; i+=4) {
      const x = (i/4) % width, y = Math.floor(i/4/width);
      let delta = 0;
      for (let c=0; c<4; c++) delta = Math.max(delta, Math.abs(data[i+c]-right.data[i+c]));
      if (!delta) continue;
      if (delta > 1 || ++changed > 32 || Math.min(x,width-1-x) >= 14 ||
          Math.min(y,height-1-y) >= 14) return false;
    }
    return true;
  }, [a.toString('base64'),b.toString('base64')]);
}

async function open(page) {
  if (!existsSync(official)) throw new Error('Missing official demo.html');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(official).href, { waitUntil: 'load' });
  await expect(page.locator('.v57-overview')).toBeVisible();
  await expect(page.locator('#v57-data-body tr')).toHaveCount(7);
  const fontLoaded = await page.evaluate(async () => {
    const faces = await document.fonts.load('16px Vazirmatn', 'درآمد');
    await document.fonts.ready;
    return faces.some(face => face.status === 'loaded');
  });
  expect(fontLoaded, 'The dashboard must render with the bundled Persian font').toBe(true);
  expect(errors).toEqual([]);
}

test('official visual dashboard renders sample chart, source labels and data table', async ({ page }) => {
  await open(page);
  await expect(page.locator('.v57-svg[role="img"]')).toBeVisible();
  await expect(page.locator('#v57-data-body tr')).toHaveCount(7);
  await expect(page.locator('.v57-demo-label')).toContainText('داده واقعی متصل نیستند');
  await expect(page.locator('[data-v57-period="7"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.v57-data-toggle').click();
  await expect(page.locator('.v57-data-table')).toBeVisible();
});

test('period buttons update chart, visible summary and accessible table', async ({ page }) => {
  await open(page);
  const value7 = await page.locator('#v57-total').textContent();
  await page.locator('[data-v57-period="30"]').click();
  await expect(page.locator('[data-v57-period="30"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#v57-data-body tr')).toHaveCount(6);
  await expect(page.locator('#v57-chart-heading')).toContainText('۳۰ روز');
  const value30 = await page.locator('#v57-total').textContent();
  expect(value30).not.toEqual(value7);
  await page.locator('[data-v57-period="7"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#v57-data-body tr')).toHaveCount(7);
});

test('official visual dashboard keeps original theme, direction and tab controls', async ({ page }) => {
  await open(page);
  await page.locator('#theme-toggle-top').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#dir-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.locator('#tab-orders').click();
  await expect(page.locator('#panel-overview')).toBeHidden();
  await page.locator('#tab-overview').click();
  await expect(page.locator('.v57-overview')).toBeVisible();
});

for (const width of [1440, 400, 320]) {
  test(`RTL chart returns to the same image after a period change at ${width}px`, async ({page}, info) => {
    await page.setViewportSize({width, height:850});
    await open(page);
    await expect(page.locator('html')).toHaveAttribute('dir','rtl');
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    const chart = page.locator('.v57-chart-card');
    const images = [];
    for (const [period, rows] of [[7,7],[30,6],[7,7]]) {
      const control = page.locator(`[data-v57-period="${period}"]`);
      if (images.length) await control.click();
      await expect(control).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('#v57-data-body tr')).toHaveCount(rows);
      await expect(page.locator('#v57-chart-heading')).toContainText(period === 7 ? '۷ روز' : '۳۰ روز');
      await page.mouse.move(0,0);
      // Clicking the external period control can scroll the page differently
      // from locator screenshots. Compare the same viewport position each time.
      await chart.evaluate(async el => {
        el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
        await document.fonts.ready;
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      images.push(await chart.screenshot(capture));
    }
    const [initial, changed, restored] = images;
    const changedMatches = await sameChart(page, initial, changed);
    const restoredMatches = await sameChart(page, initial, restored);
    if (changedMatches || !restoredMatches) {
      for (const [state, body] of [['initial-7', initial], ['changed-30', changed], ['restored-7', restored]]) {
        await info.attach(`chart-fa-rtl-${width}-${state}.png`, {body, contentType:'image/png'});
      }
    }
    expect(changedMatches, 'Period change must affect the chart card').toBe(false);
    expect(restoredMatches, 'Restored chart differs from the initial capture').toBe(true);
  });

  test(`official visual dashboard at ${width}px has no root horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await open(page);
    const bounds = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, html: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
    expect(bounds.html, JSON.stringify(bounds)).toBeLessThanOrEqual(bounds.viewport + 1);
    mkdirSync(artifacts, { recursive: true });
    await page.screenshot({ ...capture, path: join(artifacts, `stage60-visual-${width}.png`), fullPage: true });
  });
}
