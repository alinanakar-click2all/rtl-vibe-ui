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
  demo: ['#open-modal', '#open-drawer', '#open-notifications'],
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

// Off-screen table cells and gradients can be inconclusive in axe.
// Check the actual theme colors, composing translucent fills over their parents.
async function checkContrast(page, selector, state) {
  const ratios = await page.locator(selector).evaluateAll(elements => {
    const rgb = color => color.match(/[\d.]+/g).map(Number);
    const luminance = channels => channels.slice(0,3).reduce((sum,value,i) => {
      const s = value/255;
      return sum + [0.2126,0.7152,0.0722][i]*(s<=0.04045 ? s/12.92 : ((s+0.055)/1.055)**2.4);
    },0);
    return elements.filter(el => el.getClientRects().length).map(el => {
      const style = getComputedStyle(el);
      const fg = luminance(rgb(style.color));
      const stops = style.backgroundImage.match(/rgb\([^)]+\)/g);
      const layers = [];
      for (let node=el; node; node=node.parentElement) {
        const fill = rgb(getComputedStyle(node).backgroundColor);
        layers.push(fill);
        if ((fill[3] ?? 1) === 1) break;
      }
      const bg = layers.reverse().reduce((under,[r,g,b,a=1]) =>
        [r,g,b].map((c,i) => c*a+under[i]*(1-a)), [255,255,255]);
      // These two gradients use white text and two opaque sRGB endpoints.
      const colors = stops ? stops.map(rgb) : [bg];
      return Math.min(...colors.map(luminance).map(l => (Math.max(l,fg)+.05)/(Math.min(l,fg)+.05)));
    });
  });
  expect(ratios.length).toBeGreaterThan(0);
  const minimum = Math.min(...ratios);
  console.log('Contrast',state,ratios.length,minimum.toFixed(2));
  expect(minimum,state).toBeGreaterThanOrEqual(4.5);
}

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

test('switch languages without losing a draft, error, dialog name or focus', async ({page}) => {
  const guide = readFileSync(new URL('skills/rtl-vibe-ui/references/06-accessibility.md', root), 'utf8');
  await page.setContent(guide.match(/<!doctype html>\s*<html [^>]+data-example="language-switch"[\s\S]*?<\/html>/i)[0]);
  const trigger = page.getByRole('button', {name:'پیگیری سفارش'});
  await trigger.press('Enter');
  const locale = page.getByRole('combobox');
  const code = page.getByRole('textbox');
  await code.fill('۱۲');
  await page.keyboard.press('Shift+Tab');
  for (const [lang, title, field, error, close] of [
    ['ar','تتبّع الطلب','رمز الطلب','أدخل الرمز المكوّن من ثلاثة أرقام.','إغلاق'],
    ['en','Track order','Order code','Enter a three-digit code.','Close'],
    ['fa','پیگیری سفارش','کد سفارش','کد را با سه رقم وارد کنید.','بستن']
  ]) {
    await locale.selectOption(lang);
    await expect(locale).toBeFocused();
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await expect(page.getByRole('dialog')).toHaveCSS('direction',lang==='en'?'ltr':'rtl');
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole('dialog')).toHaveAccessibleName(title);
    await expect(page.getByRole('dialog').getByRole('button')).toHaveAccessibleName(close);
    await expect(code).toHaveAccessibleName(field);
    await expect(code).toHaveAccessibleDescription(error);
    await expect(code).toHaveAttribute('aria-invalid','true');
    await expect(code).toHaveValue('۱۲');
    await expect(code).toHaveCSS('direction','ltr');
  }
  await code.fill('۱۲۳');
  await page.keyboard.press('Tab');
  await expect(code).toHaveAttribute('aria-invalid','false');
  await expect(code).toHaveAccessibleDescription('');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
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
    if (name==='demo') await checkContrast(page,'.brand-mark,.avatar','gradient');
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
    if (name === 'demo') {
      const menu = page.getByRole('button',{name:'باز کردن منوی اصلی'});
      const bell = page.getByRole('button',{name:'۳ اعلان', exact:true});
      await bell.press('Enter');
      const list = page.getByRole('dialog',{name:'اعلان‌های نمونه'});
      await expect(list.getByRole('listitem')).toHaveCount(3);
      await expect(list.getByRole('heading')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(list.getByRole('button',{name:'بستن اعلان‌ها'})).toBeFocused();
      await inspect(page, 'notifications-dark', info);
      await page.keyboard.press('Enter');
      await expect(bell).toBeFocused();
      await menu.press('Enter');
      await expect(page.getByRole('dialog',{name:'منوی اصلی'})).toBeVisible();
      await inspect(page, 'menu-dark', info);
      await page.setViewportSize({width:1100,height:720});
      await expect(page.locator('#mobile-nav-toggle')).toHaveAttribute('aria-expanded','false');
      await expect(page.locator('.sidebar')).not.toHaveAttribute('inert','');
      await expect(page.locator('.nav-item.active')).toBeFocused();
      await page.setViewportSize({width:320,height:760});
      await expect(menu).toBeFocused();
      await menu.press('Enter');
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await expect(page.getByRole('table',{name:'آخرین سفارش‌ها'}).getByRole('columnheader')).toHaveCount(4);
    }
    for (const dir of ['rtl','ltr']) {
      await page.evaluate(d => { document.documentElement.dir = d; }, dir);
      if (dir === 'ltr') await inspect(page, 'dark-mobile-ltr', info);
      if (name==='demo') await checkContrast(page,'#open-notifications .badge, #mobile-nav-toggle, .table-wrap td:nth-child(3), .table-wrap .pill',name+dir);
      if (name==='operational') await checkContrast(page,'.table-wrap td[dir="auto"],.table-wrap td bdi,.table-wrap td:nth-child(4),.quantity-zero',name+dir);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
    // Effective 1280x900 at 400%, plus a separate text-only stress case.
    await page.setViewportSize({width:320,height:225});
    if (name==='demo') {
      await page.locator('#open-notifications').press('Enter');
      await expect(page.locator('#notifications-title')).toBeInViewport({ratio:1});
      await page.keyboard.press('Escape');
    }
    for (const scale of [1,2]) {
      if (scale === 2) await page.evaluate(() => {
        const sizes = [...document.querySelectorAll('body,body *')].map(e => [e,parseFloat(getComputedStyle(e).fontSize)]);
        for (const [el,px] of sizes) el.style.fontSize = px*2+'px';
      });
      for (const dir of ['rtl','ltr']) {
        await page.evaluate(d => { document.documentElement.dir = d; }, dir);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
        if (name !== 'recovery') {
          const region = page.locator('.table-wrap[tabindex="0"]').first();
          await region.scrollIntoViewIfNeeded();
          await region.focus();
          await expect(region).toBeFocused();
          await region.evaluate(async el => {
            el.scrollTo({left:0,behavior:'instant'});
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          });
          const start = await region.evaluate(el => el.scrollLeft);
          expect(Math.abs(start)).toBeLessThanOrEqual(1); // WebKit can round the RTL edge to -1.
          await page.keyboard.press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
          await expect.poll(async () => {
            const delta = await region.evaluate(el => el.scrollLeft) - start;
            return dir === 'rtl' ? -delta : delta;
          },{message:name+dir+scale}).toBeGreaterThan(4);
          // Finish the native key-scroll before flipping layout direction.
          await region.evaluate(el => new Promise(resolve => {
            let last = el.scrollLeft, stable = 0;
            function check() {
              stable = last === el.scrollLeft ? stable+1 : 0;
              last = el.scrollLeft;
              if (stable >= 4) resolve(); else requestAnimationFrame(check);
            }
            requestAnimationFrame(check);
          }));
        }
      }
    }
    expect(errors).toEqual([]);
  });
}
