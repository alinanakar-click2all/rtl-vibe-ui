import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectReferences} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';
import {rankedDomain} from '../skills/rtl-vibe-ui/scripts/domain-routing.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../docs/sprint-02/e05/'+name+'.json',import.meta.url)));
test('E05 regression corpus retains acceptable matches and recovers misses',()=>{
  let repaired=0;
  const before=read('routes');
  for(const {id,input,refs} of read('questions')){
    const valid=hits=>hits.some(x=>refs.includes(x.path.slice(11,13)));
    if(!valid(before[id]))repaired++;
    assert.ok(valid(selectReferences(input.target)),id);
  }
  assert.equal(repaired,40);
});
test('co-occurrence outranks generic language and weak repetition',()=>{
  assert.equal(rankedDomain('کاربر کاربر کاربر'),undefined);
  assert.equal(rankedDomain('فارسی فارسی فارسی'),undefined);
  assert.equal(rankedDomain('سرور هم زمان موجودی فروش را کنترل کند')[0],8);
  assert.equal(rankedDomain('پرونده فارسی و بندانگشتی')[0],17);
  assert.equal(rankedDomain('Arabic notification'.toLowerCase())[0],16);
});
test('specialized lookup ignores comments and never consumes grading IDs',()=>{
  assert.deepEqual(selectReferences('<!-- csv notification --> H067 H071'),[]);
  assert.equal(selectReferences('گزارش فارسی در CSV')[0].path.slice(11,13),'14');
  assert.match(selectReferences('cursor pagination')[0].check,/snapshot and live/);
});
