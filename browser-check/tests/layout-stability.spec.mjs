import { test, expect } from '@playwright/test';

// A synthetic calibration case for checklist 07 §7.1. Both variants end
// where they started, so an endpoint-only check would miss the regression.
for (const width of [375, 1440]) {
  test('RTL count refresh preserves the action target at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.setContent(`<html lang="fa" dir="rtl"><style>
      main { display:flex; align-items:center; gap:4px; font:24px sans-serif }
      output { display:flex; direction:ltr }
      output span { min-inline-size: 1em; text-align:center }
      .reserved { min-inline-size: 3em }
    </style><main><span>سفارش‌ها</span><output>۹۹</output>
    <button>مشاهده</button></main></html>`);
    const action = page.getByRole('button', { name: 'مشاهده' });
    await action.focus();
    for (const reserved of [false, true]) {
      const frames = await page.evaluate(async reserve => {
        const count = document.querySelector('output');
        const button = document.querySelector('button');
        count.classList.toggle('reserved', reserve);
        const samples = [];
        for (const value of ['۹۹', '۱۰۰', '۹۹']) {
          // Model equal-width digits independently of the platform font.
          count.replaceChildren(...Array.from(value, digit => {
            const cell = document.createElement('span');
            cell.textContent = digit;
            return cell;
          }));
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const { x, y, width, height } = button.getBoundingClientRect();
          const point = samples[0]?.point ?? [x + width - 3, y + height / 2];
          samples.push({ x, y, point, hit: document.elementFromPoint(...point) === button,
            focused: document.activeElement === button, enabled: !button.disabled });
        }
        return samples;
      }, reserved);
      const [start, middle, end] = frames;
      expect(end).toEqual(start);
      expect(frames.every(f => f.focused && f.enabled)).toBe(true);
      expect(start.hit).toBe(true);
      console.log({ width, reserved, deltaX: middle.x - start.x, hit: middle.hit });
      expect(middle.hit, JSON.stringify(frames)).toBe(reserved);
      if (reserved) expect(middle).toEqual(start);
      else expect(middle.x).toBeLessThan(start.x);
    }
  });
}
