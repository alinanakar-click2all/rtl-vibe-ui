import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {needsDomain,selectReferences} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';

const cases=JSON.parse(readFileSync(new URL('../docs/sprint-02/r04/regressions.json',import.meta.url),'utf8'));
test('R04 routes focused requests without host classification',()=>{
  assert.equal(new Set(cases.map(c=>c.id)).size,20);
  for(const {id,target,domain} of cases){
    assert.equal(needsDomain(target),false,id);
    const hits=selectReferences(target);
    assert.deepEqual(hits.map(h=>h.path.slice(11,13)),[domain],id);
    assert.deepEqual(selectReferences(target,'00'),hits,id);
  }
});
for(const [query,checks] of [
  ['Read-only vs disabled fields',[/focus/i,/copy/i]],
  ['Cart in two tabs',[/server/i,/reconfirm/i]],
  ['Upload after a closed tab',[/ownership/i,/original draft/i]],
  ['Step two has a stale total',[/before final/i,/server/i]],
]){
  test(query,()=>{
    const [hit]=selectReferences(query);
    for(const pattern of checks)assert.match(hit.check,pattern);
  });
}
