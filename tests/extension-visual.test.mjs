import test from 'node:test';
import assert from 'node:assert/strict';
import visual from '../extension/visual.js';
test('WCAG sRGB thresholds and alpha compositing',()=>{
 const white=[255,255,255];
 assert.equal(visual.ratio(visual.color('rgb(0, 0, 0)'),white),21);
 assert.equal(visual.ratio(visual.color('rgba(0, 0, 0, 0)'),white),1);
 assert.ok(visual.ratio([119,119,119,1],white)<4.5);
 assert.ok(visual.ratio([118,118,118,1],white)>4.5);
 assert.equal(visual.threshold(24,400),3);
 assert.equal(visual.threshold(19,700),3);
 assert.equal(visual.threshold(18,700),4.5);
 assert.equal(visual.color('oklch(1 0 0)'),null);
});
