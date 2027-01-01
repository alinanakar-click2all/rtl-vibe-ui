import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectReferences} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const targets = JSON.parse(read('docs/sprint-02/e02-variants.json'));
const cases = JSON.parse(read('skills/rtl-vibe-ui/evals/cases.json'));
const focus = {
  COMPOSE: ['amend','20','نامه شماره خورده و مبلغش اشتباه است'],
  NAVCOMMAND: ['command','13','Search by code in the command palette'],
  DASHGRID: ['selection','08','تحديد الكل ثم تغيير الفلتر'],
  MOBILELOOP: ['rotation','12','Check order form after device rotation'],
  GOVERN: ['govern','02','Font upgrade according to our ADR'],
  PROBE: ['probe','09','Mutation test for decimal padding'],
  LIVEFORM: ['live','07','Audit the unsaved draft without reload']
};
for (const [id,[section,num,unseen]] of Object.entries(focus)) {
  test(id+' selects a single local excerpt across three formulations',()=>{
    for(const target of [cases.find(c=>c.id===id).input.target,targets[id],unseen]){
      const hits=selectReferences(target);
      assert.deepEqual(hits.map(x=>x.section),[section],target);
      assert.equal(hits[0].path.slice(11,13),num);
      const guide=read('skills/rtl-vibe-ui/'+hits[0].path).replaceAll('\r\n','\n');
      assert.ok(guide.includes('<!-- cue:'+section+' -->\n'+hits[0].check));
    }
  });
}
test('irrelevant fallback topics do not accompany focused guidance',()=>{
  const expected={DATA:'01',PARTS:'01',AR:'01',F12:'15',DIALS:'11',F15:'06',
    DISABLED:'06',F04:'06',ORACLE:'09',GAP:'09',F30:'07',STALE:'08',
    F03:'06',JUMP:'07',KEYBOARD:'07',TAP:'07',OUTPUT:'07',SLAWORK:'19'};
  for (const [id,num] of Object.entries(expected)) {
    assert.deepEqual(selectReferences(targets[id]).map(x=>x.path.slice(11,13)),[num],id);
  }
});
test('ordinary text, comments and case names do not trigger specialist advice',()=>{
  for (const s of ['MOBILELOOP LIVEFORM COMPOSE GOVERN PROBE','چرخش گوشی برای عکس','مقدار صفر در کسر','unsaved work','<!-- command palette and SLA -->']){
    assert.ok(selectReferences(s).every(hit=>!hit.section),s);
  }
  assert.deepEqual(selectReferences('SLA and virtual keyboard').map(x=>x.section),['sla','keyboard']);
});
