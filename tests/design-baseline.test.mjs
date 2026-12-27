import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../docs/product/1.3.0/', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const digest = value => createHash('sha256').update(value).digest('hex').toUpperCase();
const lock = JSON.parse(read('baseline-inputs.json'));

test('paired rerun has one tool-free response per version and matching host CSS', () => {
  const {runs} = JSON.parse(read('paired-results.json'));
  const inputs = JSON.parse(read('paired-inputs.json'));
  const original = JSON.parse(read('baseline-results.json')).runs;
  assert.equal(runs.length,12);
  assert.equal(inputs.length,12);
  for (const {id} of lock.cases) {
    const css = original.find(r=>r.id==='B-'+id+'-1').cssHash;
    for (const version of 'ABC') {
      const key = version+'-'+id+'-1';
      const run = runs.find(r=>r.id===key);
      assert.equal(run.inputHash,inputs.find(i=>i.id===key).inputHash);
      assert.equal(run.cssHash,css);
      assert.equal(run.commands,0);
      assert.deepEqual(run.views.map(v=>v.width),[320,768,1440]);
    }
  }
});

test('zoom records match the original renders and include real viewport changes', () => {
  const zoom = JSON.parse(read('zoom-results.json'));
  const {runs} = JSON.parse(read('comparison-results.json'));
  assert.equal(zoom.length,72);
  for (const run of runs) {
    const [normal,enlarged]=[1,2].map(z=>zoom.find(v=>v.id===run.id && v.zoom===z));
    assert.equal(enlarged.outer,normal.outer);
    assert.equal(enlarged.ratio,normal.ratio*2);
    assert.ok(Math.abs(enlarged.width*2-normal.width)<=1);
  }
});

test('locked design requests preserve exactly the task columns without the answer key', () => {
  const protocol = read('evaluation.md');
  const common = protocol.match(/متن مشترک «([^»]+)»/)[1];
  assert.deepEqual(lock.cases.map(item => item.id), ['V1', 'V2', 'V3', 'V4']);
  for (const item of lock.cases) {
    const row = protocol.split('\n').find(line => line.startsWith('| ' + item.id + ' |'));
    const [, , request, evidence] = row.split('|').map(v => v.trim());
    assert.ok(item.request.endsWith(common + ' ' + request));
    assert.ok(!item.request.includes(evidence));
    for (const group of ['A','B']) {
      assert.equal(digest(lock.prefix[group] + item.request), item['hash' + group]);
    }
  }
});

test('commercial sample resolves the packaged offline font and preserves its notice', () => {
  const html = read('rtl-audit-sample.html');
  const css = new URL(html.match(/<link rel="stylesheet" href="([^"]+)"/)[1],root);
  assert.equal(css.href, new URL('../skills/rtl-vibe-ui/assets/fonts/vazirmatn.css',import.meta.url).href);
  assert.ok(readFileSync(new URL('OFL.txt',css),'utf8').includes('SIL OPEN FONT LICENSE'));
});
