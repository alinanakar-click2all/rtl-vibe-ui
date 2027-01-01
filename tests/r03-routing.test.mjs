import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {needsDomain,selectReferences} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';

test('R03 preserves all 22 focused routes under a conflicting host suggestion',()=>{
  const cases=JSON.parse(readFileSync(new URL('../docs/sprint-02/r03/regressions.json',import.meta.url),'utf8'));
  assert.equal(new Set(cases.map(c=>c.id)).size,22);
  for(const {id,target,domain} of cases){
    assert.equal(needsDomain(target),false,id);
    const hits=selectReferences(target);
    assert.deepEqual(hits.map(h=>h.path.slice(11,13)),[domain],id);
    assert.deepEqual(selectReferences(target,'00'),hits,id);
  }
});
test('Hidden links, decimal input and language switching take precedence over weak matches',()=>{
  for(const [text,domain,check] of [
    ['Closed menu links reachable with Tab','06',/Shift\+Tab/],
    ['decimal mid-entry','12',/caret/],
    ['Locale switch loses route','13',/deep links/],
  ]){
    const [hit]=selectReferences(text);
    assert.equal(hit.path.slice(11,13),domain);
    assert.match(hit.check,check);
  }
});
