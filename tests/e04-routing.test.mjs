import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectReferences} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';
import {behaviors} from '../skills/rtl-vibe-ui/scripts/behavior-checks.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url),'utf8'));
const targets=read('docs/sprint-02/e02-variants.json');
const previous=new Set(read('docs/sprint-02/e03-incomplete.json'));
const cases=[...read('skills/rtl-vibe-ui/evals/cases.json'),...read('docs/sprint-02/fresh.json')];
const original=Object.fromEntries(cases.map(c=>[c.id,c.input.target]));
const checks=text=>selectReferences(text).map(hit=>hit.check);

test('Previously incomplete guidance works across both wordings',()=>{
  const exercised=new Set();
  const focus=cases.filter(c=>previous.has(c.id));
  assert.equal(focus.length,55);
  for(const {id} of focus){
    const hits=checks(targets[id]);
    assert.equal(hits.length,1,id);
    exercised.add(hits[0]);
    if(id==='REVISED'){
      // Changed source and issued letter can legitimately enter through different guides.
      for(const check of [...hits,...checks(original[id])]){
        assert.match(check,/approval/i);
        assert.match(check,/reconcile/i);
      }
    }else{
      assert.deepEqual(checks(original[id]),hits,id);
    }
  }
  for(const target of Object.values(targets))for(const cue of checks(target))exercised.add(cue);
  for(const {input} of read('docs/sprint-02/e05/questions.json'))for(const cue of checks(input.target))exercised.add(cue);
  for(const [,,cue] of behaviors)assert.ok(exercised.has(cue),cue);
});
for (const [id,query,requirements] of [
  ['SALESBARS','Should financial bars grow from zero?',[/frame one/i,/never interpolate/i,/units/i]],
  ['PARTITION','Design tests for amount partitions',[/negative/i,/before predicting/i,/branch/i]],
  ['SHORTCIRCUIT','Queue command short circuit on missing object',[/contractual/i,/TypeError/,/effect counts/]],
  ['F10','Confirm card using voice command',[/distinct/i,/stable/i]],
  ['F27','Filter unknown inventory',[/zero/i,/filters/i]],
  ['NAVSCOPE','Revoked access while a tab was open',[/history/i,/draft/i]],
  ['PREFILL','Address autofill after editing',[/freshness/i,/dismissible/i]]
]){
  test(id+' routes a separate request to the required safeguards',()=>{
    assert.deepEqual(checks(query),checks(targets[id]));
    for(const pattern of requirements)assert.match(checks(query)[0],pattern);
  });
}
test('Specific advice does not attach to unrelated requests or embedded comments',()=>{
  for(const query of ['SALESBARS PARTITION SHORTCIRCUIT','<!-- queue short circuit -->','رنگ دکمه فرم مبلغ','درج خودکار شماره تلفن','جدول مالی بدون حرکت','if (!a || a.b) return']){
    assert.ok(!checks(query).some(check=>behaviors.some(b=>b[2]===check)),query);
  }
});
