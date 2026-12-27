import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const origin = 'http://rtl-preview.test';
const root = new URL('../../', import.meta.url);
const assets = [
  'assets/demo-mobile-table-trial.css', 'assets/demo-enhancements.css',
  'assets/demo-enhancements.js', 'assets/demo-visual-preview.css', 'assets/demo-visual-preview.js',
  ...['vazirmatn.css', 'Vazirmatn.woff2'].map(f => 'skills/rtl-vibe-ui/assets/fonts/' + f),
  ...['operational-lab.css', 'operational-lab.mjs', 'operational-fixtures.mjs',
      'recovery-lab.css', 'recovery-lab.mjs', 'recovery-fixtures.mjs', 'persian-date-fixture.mjs']
    .map(f => 'skills/rtl-vibe-ui/examples/' + f)
];
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', woff2: 'font/woff2' };
const surfaces = {
  demo: ['#open-modal', '#open-drawer'],
  operational: ['#open-picker'],
  recovery: ['#open-calendar', '#open-evidence', '#open-report', '#review-confirm']
};

async function inspect(page, state, info) {
  const result = await page.evaluate(async () => {
    const {violations, incomplete} = await window.axe.run(document, {
      runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
    });
    const details = rules => rules.map(r => [r.id, ...r.nodes.map(n => [n.target, n.failureSummary])]);
    return {violations: details(violations), incomplete: details(incomplete)};
  });
  await info.attach(state, {body:JSON.stringify(result),contentType:'application/json'});
  if (result.incomplete.length) {
    console.log('Manual review', state, JSON.stringify(result.incomplete.map(([rule, ...nodes]) =>
      [rule, ...nodes.map(([target]) => target.join(' '))])));
  }
  expect.soft(result.violations, state).toEqual([]);
}

for (const [name, triggers] of Object.entries(surfaces)) {
  test(name + ' font, keyboard, reflow and accessibility', async ({page}, info) => {
    test.setTimeout(90000);
    const entry = name === 'demo' ? 'demo.html' : 'skills/rtl-vibe-ui/examples/' + name + '-lab.html';
    const files = new Set([entry, ...assets]);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const path = url.pathname.slice(1);
      if (url.origin !== origin || !files.has(path)) return route.abort();
      return route.fulfill({ contentType: types[path.split('.').pop()], body: readFileSync(new URL(path, root)) });
    });
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(origin + '/' + entry);
    if (name !== 'demo') await expect(page.locator('html')).toHaveAttribute('data-lab-ready','true');
    await page.addScriptTag({path:fileURLToPath(new URL('../node_modules/axe-core/axe.min.js', import.meta.url))});
    const fonts = await page.evaluate(async () => {
      const faces = await document.fonts.load('700 18px Vazirmatn', 'سلام ۱۲۳ العربية');
      return [faces.some(f => f.status === 'loaded'), ...['body','h1','button','input'].map(
        s => getComputedStyle(document.querySelector(s)).fontFamily.split(',')[0].replaceAll('"','').replaceAll("'",'')
      )];
    });
    expect(fonts).toEqual([true, ...Array(4).fill('Vazirmatn')]);
    await inspect(page, 'light', info);
    if (name === 'operational') {
      await page.locator('#submit-draft').click();
      await expect(page.locator('#title')).toBeFocused();
      await inspect(page, 'invalid', info);
      await page.locator('#tab-notes').click();
    }
    for (const id of triggers) {
      if (id === '#review-confirm') {
        await page.locator('#review-details summary').click();
        await page.locator('#review-ready').check();
      }
      const trigger = page.locator(id);
      await trigger.focus();
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      if (id === '#open-report') await expect(page.locator('#report-result table')).toBeVisible();
      await expect.poll(() => dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
      await inspect(page, id, info);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    }
    await page.locator(name === 'demo' ? '#theme-toggle-top' : '#theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await page.setViewportSize({width:320,height:760});
    await inspect(page, 'dark-mobile', info);
    for (const dir of ['rtl','ltr']) {
      await page.evaluate(d => { document.documentElement.dir = d; }, dir);
      if (dir === 'ltr') await inspect(page, 'dark-mobile-ltr', info);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });
}
