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

// These routes are local fixtures. Their synthetic HTTP responses cannot
// establish deployment header, redirect or transport behavior.
async function verifyTarget(page, response, expectedUrl, name, timeout = 5000) {
  expect(response?.ok(), 'Audit document failed to load').toBe(true);
  expect(page.url(), 'Unexpected audit route').toBe(expectedUrl);
  const ready = {
    demo: '.v57-overview .v57-svg',
    operational: '#list-status[data-state="ready"]',
    recovery: '#open-calendar'
  };
  await expect(page.locator(ready[name]), 'Missing rendered audit target').toBeVisible({timeout});
  if (name === 'demo') await expect(page.locator('#v57-data-body tr')).toHaveCount(7);
  else await expect(page.locator('html')).toHaveAttribute('data-lab-ready','true');
  await expect(page.locator('html')).toHaveAttribute('lang','fa');
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  expect(page.url()).toBe(expectedUrl);
}

test('a successful login response or loading shell cannot stand in for the dashboard', async ({page}) => {
  const target = origin + '/demo.html';
  await page.route('**/*', route => route.fulfill({
    contentType:'text/html', body:route.request().url() === target
      ? '<html lang="fa" dir="rtl"><main aria-busy="true">در حال بارگذاری</main></html>'
      : '<html lang="fa" dir="rtl"><h1>ورود</h1></html>'
  }));
  const login = await page.goto(origin + '/login');
  await expect(verifyTarget(page, login, target, 'demo')).rejects.toThrow('Unexpected audit route');
  const shell = await page.goto(target);
  await expect(verifyTarget(page, shell, target, 'demo', 250)).rejects.toThrow('Missing rendered audit target');
});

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

test('guide 06 dialog returns focus when its opener survives or disappears', async ({page}) => {
  const guide = readFileSync(new URL('skills/rtl-vibe-ui/references/06-accessibility.md', root), 'utf8');
  const markup = guide.match(/<h2 id="orders-title"[\s\S]*?<\/dialog>/)[0];
  const script = guide.match(/const dialog = document.querySelector\('#order-dialog'\);[\s\S]*?(?=\r?\n```)/)[0];
  await page.setContent('<html lang="fa" dir="rtl"><body>' + markup + '</body></html>');
  await page.addScriptTag({content:script});
  const trigger = page.locator('#open-order-dialog');
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  for (const remove of [false, true]) {
    await page.keyboard.press('Enter');
    await expect(page.locator('#order-dialog-title')).toBeFocused();
    if (remove) await trigger.evaluate(el => el.remove());
    await page.keyboard.press('Escape');
    await expect(remove ? page.locator('#orders-title') : trigger).toBeFocused();
  }
});

test('checkout description follows validation and recovery in guide 06', async ({page}) => {
  const guide = readFileSync(new URL('skills/rtl-vibe-ui/references/06-accessibility.md', root), 'utf8');
  const form = guide.match(/<form id="checkout-form"[\s\S]*?<\/form>/)[0];
  const script = guide.match(/const form = document.querySelector\('#checkout-form'\);[\s\S]*?(?=\r?\n```)/)[0];
  await page.setContent('<html lang="fa" dir="rtl"><body>' + form + '</body></html>');
  await page.addScriptTag({content:script});
  const email = page.getByRole('textbox', {name:'ایمیل مشتری'});
  const help = 'مثال: name@example.com';
  await expect(email).toHaveAccessibleDescription(help, {timeout:1000});
  await page.keyboard.press('Tab');
  await expect(email).toBeFocused();
  await email.fill('bad');
  await page.keyboard.press('Enter');
  await expect(email).toHaveAttribute('aria-invalid','true');
  await expect(email).toHaveAccessibleDescription(help + ' آدرس ایمیل را به‌درستی وارد کنید.');
  await email.fill('sample@example.test');
  await page.keyboard.press('Enter');
  await expect(email).toHaveAttribute('aria-invalid','false');
  await expect(email).toHaveAccessibleDescription(help);
  await expect(email).toHaveValue('sample@example.test');
});

test('language of parts follows the published RTL accessibility example', async ({page}) => {
  const guide = readFileSync(new URL('skills/rtl-vibe-ui/references/06-accessibility.md', root), 'utf8');
  const example = guide.match(/<!doctype html>[\s\S]*?<\/html>/i);
  expect(example).not.toBeNull();
  await page.setContent(example[0]);
  const arabic = page.getByText('يرجى حفظ التغييرات', {exact:true});
  const english = page.getByText('Your changes were saved.', {exact:true});
  const code = page.getByText('INV-2026-104', {exact:true});
  const language = (node, tag) => node.evaluate((el, lang) => el.matches(':lang(' + lang + ')'), tag);
  expect(await language(page.locator('h1'), 'fa')).toBe(true);
  expect(await language(arabic, 'ar')).toBe(true);
  await expect(arabic).toHaveCSS('direction', 'rtl');
  expect(await language(english, 'en')).toBe(true);
  await expect(english).toHaveCSS('direction', 'ltr');
  expect(await language(code, 'fa')).toBe(true);
  await expect(code).toHaveCSS('direction', 'ltr');
  await expect(page.getByText('متن نمونه', {exact:true})).toHaveCSS('direction', 'rtl');
  await page.addScriptTag({path:fileURLToPath(new URL('../node_modules/axe-core/axe.min.js', import.meta.url))});
  const violations = await page.evaluate(async () => (await window.axe.run(document, {
    runOnly: {type:'rule', values:['html-has-lang','html-lang-valid','valid-lang']}
  })).violations.map(rule => rule.id));
  expect(violations).toEqual([]);
});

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
    const target = origin + '/' + entry;
    await verifyTarget(page, await page.goto(target), target, name);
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
