import { test, expect } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '../..');
// Preview candidate only when explicitly requested. CI always tests tracked demo.html.
const demoPath = join(repoRoot, process.env.DEMO_HTML === 'candidate' ? 'demo-official-candidate.html' : 'demo.html');
const artifactsDir = resolve(here, '../artifacts');

async function openDemo(page) {
  if (!existsSync(demoPath)) {
    throw new Error(`Missing demo HTML: ${demoPath}. Prepare with node scripts/promote-demo.mjs --prepare, or promote to demo.html.`);
  }
  const exceptions = [];
  page.on('pageerror', error => exceptions.push(error.message));
  await page.goto(pathToFileURL(demoPath).href, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.app')).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  // Runtime exceptions are checked after the page has loaded.
  expect(exceptions, `Browser JavaScript exceptions: ${exceptions.join(' | ')}`).toEqual([]);
}

async function focusInside(page, selector) {
  return page.evaluate(sel => {
    const container = document.querySelector(sel);
    return Boolean(container && document.activeElement && container.contains(document.activeElement));
  }, selector);
}

async function saveEvidence(page, file) {
  mkdirSync(artifactsDir, { recursive: true });
  await page.screenshot({ path: join(artifactsDir, file), fullPage: true, animations: 'disabled' });
}

test('official preview renders the bundled Persian font before capture', async ({ page }) => {
  for (const [label, width] of [['desktop', 1440], ['mobile', 400]]) {
    await page.setViewportSize({width, height:900});
    await openDemo(page);
    const loaded = await page.evaluate(async () => {
      const faces = await document.fonts.load('400 16px Vazirmatn', 'فروش ۱۲۳');
      return faces.some(face => face.status === 'loaded');
    });
    expect(loaded).toBe(true);
    if (process.env.RTL_CAPTURE_PREVIEWS === '1' && !process.env.DEMO_HTML) {
      await page.screenshot({path:join(repoRoot,'docs/images', 'demo-1.2-' + label + '.png'), fullPage:true, animations:'disabled'});
    }
  }
});

test('official demo references and loads shared enhancement assets', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 824 });
  await openDemo(page);
  await expect(page.locator('link[href="assets/demo-enhancements.css"]')).toHaveCount(1);
  await expect(page.locator('script[src="assets/demo-enhancements.js"]')).toHaveCount(1);
  await expect(page.locator('#mobile-nav-toggle')).toHaveCSS('display', 'grid');
  await expect(page.locator('#mobile-sidebar')).toHaveAttribute('inert', '');
  // These checks detect silent CSS/JS load failures even when the DOM is present.
  const colors = await page.locator('#mobile-nav-toggle').evaluate(el => ({
    size: getComputedStyle(el).width,
    ready: document.querySelector('#drawer').inert,
  }));
  expect(colors.size).toBe('44px');
  expect(colors.ready).toBe(true);
});

test('desktop keeps the original RTL layout and allows theme and direction toggles', async ({ page }) => {
  await openDemo(page);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('.sidebar')).toBeVisible();
  const themeBefore = await page.locator('html').getAttribute('data-theme');
  await page.locator('#theme-toggle-top').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', themeBefore);
  await saveEvidence(page, 'desktop-dark.png');
  await page.locator('#dir-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await saveEvidence(page, 'desktop-ltr.png');
});

test('modal traps Tab focus, closes with Escape and restores trigger focus', async ({ page }) => {
  await openDemo(page);
  await page.locator('#open-modal').click();
  await expect(page.locator('#modal')).toBeVisible();
  await expect(page.locator('.app')).toHaveAttribute('inert', '');
  expect(await focusInside(page, '#modal .modal')).toBe(true);
  for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    expect(await focusInside(page, '#modal .modal'), `Focus escaped modal after ${key}`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('#modal')).toBeHidden();
  await expect(page.locator('#open-modal')).toBeFocused();
});

for (const dir of ['rtl', 'ltr']) {
  test(`drawer reverses mid-transition without losing focus in ${dir}`, async ({page}) => {
    await page.emulateMedia({reducedMotion:'no-preference'});
    await openDemo(page);
    if (dir === 'ltr') await page.locator('#dir-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('dir',dir);
    // Switching direction moves the closed drawer across the viewport.
    // Settle that setup transition before sampling the opening transition.
    const drawer = page.locator('#drawer');
    await drawer.evaluate(el => el.getAnimations().forEach(a => a.finish()));
    // Slow only the test timeline so real key events cannot outrun the sample.
    await page.addStyleTag({content:'#drawer { transition-duration: 60s }'});
    const opener = page.locator('#open-drawer');
    const offset = (part) => drawer.evaluate((el, fraction) => {
      const transition = el.getAnimations().find(a => a.transitionProperty === 'transform');
      if (!transition) throw new Error('Expected an active drawer transition');
      transition.pause();
      transition.currentTime = fraction * transition.effect.getTiming().duration;
      return new DOMMatrix(getComputedStyle(el).transform).m41 / el.offsetWidth;
    },part);
    await opener.click();
    const opening = await offset(0.35);
    expect(Math.sign(opening)).toBe(dir === 'rtl' ? 1 : -1);
    expect(Math.abs(opening)).toBeGreaterThan(0.1);
    expect(Math.abs(opening)).toBeLessThan(0.9);
    await page.keyboard.press('Escape');
    expect(await offset(0)).toBeCloseTo(opening,2);
    await expect(opener).toBeFocused();
    await expect(drawer).toHaveAttribute('inert','');
    await expect(page.locator('#drawer-backdrop')).toHaveCSS('pointer-events','none');
    const closing = await offset(0.25);
    expect(Math.abs(closing)).toBeGreaterThan(Math.abs(opening));
    await page.keyboard.press('Enter');
    expect(await offset(0)).toBeCloseTo(closing,2);
    await drawer.evaluate(el => el.getAnimations().forEach(a => a.finish()));
    await expect(drawer).toHaveAttribute('aria-hidden','false');
    expect(await focusInside(page,'#drawer')).toBe(true);
    await expect(page.locator('#drawer-backdrop')).toHaveCSS('pointer-events','auto');
    await page.keyboard.press('Escape');
    await drawer.evaluate(el => el.getAnimations().forEach(a => a.finish()));
    await expect(opener).toBeFocused();
    await expect(page.locator('.app')).not.toHaveAttribute('inert','');
    await expect(page.locator('body')).not.toHaveClass(/has-overlay/);
  });
}

test('filter drawer starts inert, traps focus, and becomes inert after closing', async ({ page }) => {
  await openDemo(page);
  await expect(page.locator('#drawer')).toHaveAttribute('inert', '');
  await page.locator('#open-drawer').click();
  await expect(page.locator('#drawer')).toHaveClass(/open/);
  await expect(page.getByRole('combobox', { name: 'وضعیت سفارش' })).toBeVisible();
  await expect(page.locator('#drawer')).not.toHaveAttribute('inert', '');
  expect(await focusInside(page, '#drawer')).toBe(true);
  for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    expect(await focusInside(page, '#drawer'), `Focus escaped drawer after ${key}`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('#drawer')).toHaveAttribute('inert', '');
  await expect(page.locator('#open-drawer')).toBeFocused();
});

test('tabs activate panels by click, Arrow key, Home and End', async ({ page }) => {
  await openDemo(page);
  const first = page.locator('#tab-overview');
  const second = page.locator('#tab-orders');
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-orders')).toBeHidden();
  await first.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-orders')).toBeVisible();
  await page.keyboard.press('Home');
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await first.click();
  await expect(page.locator('#panel-overview')).toBeVisible();
  // With only two tabs, this does not prove which arrow direction is correct;
  // directionality with 3+ tabs remains a separate test for the next iteration.
});

for (const width of [400, 320]) {
  test(`mobile menu, keyboard and horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 824 });
    await openDemo(page);
    const navToggle = page.locator('#mobile-nav-toggle');
    await expect(navToggle).toBeVisible();
    await expect(page.locator('#mobile-sidebar')).toHaveAttribute('inert', '');
    await saveEvidence(page, `mobile-${width}-closed.png`);
    await navToggle.click();
    await expect(navToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-sidebar')).toBeVisible();
    await expect(page.locator('.main')).toHaveAttribute('inert', '');
    expect(await focusInside(page, '#mobile-sidebar')).toBe(true);
    for (const key of ['Tab', 'Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);
      expect(await focusInside(page, '#mobile-sidebar')).toBe(true);
    }
    await saveEvidence(page, `mobile-${width}-open.png`);
    await page.keyboard.press('Escape');
    await expect(navToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(navToggle).toBeFocused();
    await expect(page.locator('.main')).not.toHaveAttribute('inert', '');
    const metrics = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(metrics.content, `Horizontal overflow: ${JSON.stringify(metrics)}`).toBeLessThanOrEqual(metrics.viewport + 1);
  });
}

test('offline demo keeps named controls and keyboard access in both directions', async ({ page }) => {
  const outbound = [];
  await page.route(/^https?:/, route => {
    outbound.push(route.request().url());
    return route.abort();
  });
  await page.setViewportSize({ width: 320, height: 720 });
  await openDemo(page);
  for (const dir of ['RTL', 'LTR']) {
    const toggle = page.getByRole('button', { name: 'تغییر جهت صفحه، جهت فعلی ' + dir });
    await expect(toggle).toBeVisible();
    await page.getByRole('tab', { name: 'سفارش‌ها' }).focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('tabpanel', { name: 'سفارش‌ها' })).toBeFocused();
    await page.locator('#open-modal').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'افزودن محصول جدید' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#open-modal')).toBeFocused();
    await expect(page.getByRole('textbox', { name: 'شماره تلفن' })).toBeVisible();
    await toggle.click();
  }
  expect(outbound).toEqual([]);
});

test('phone input is associated with a descriptive hint', async ({ page }) => {
  await openDemo(page);
  await expect(page.locator('#phone-hint')).toHaveCount(1);
  await expect(page.locator('#f-phone')).toHaveAttribute('aria-describedby', /phone-hint/);
});

test('small dashboard text has AA contrast on its rendered surfaces', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openDemo(page);

  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.locator('#theme-toggle-top').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

    for (const selector of ['.user-role', '.trend.up', '.notice strong', '.badge', '.pill.success', '.pill.pending', 'td:nth-child(3)']) {
      const ratio = await page.locator(selector).first().evaluate(element => {
        const channels = color => color.match(/[\d.]+/g).map(Number);
        const luminance = rgb => rgb.map(value => {
          const s = value / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
        const layers = [];
        for (let node = element; node; node = node.parentElement) {
          const layer = channels(getComputedStyle(node).backgroundColor);
          layers.push(layer);
          if ((layer[3] ?? 1) === 1) break;
        }
        const background = layers.reverse().reduce((under, [r, g, b, alpha = 1]) =>
          [r, g, b].map((value, index) => value * alpha + under[index] * (1 - alpha)),
        [255, 255, 255]);
        const values = [luminance(channels(getComputedStyle(element).color)), luminance(background)];
        return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
      });
      expect(ratio, `${theme} ${selector}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});
