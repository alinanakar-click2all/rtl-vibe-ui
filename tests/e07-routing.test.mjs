import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectReferences} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../docs/sprint-02/'+file,import.meta.url),'utf8'));

test('E06 domain regressions are covered locally without injecting IDs or labels',()=>{
  const before=read('e06/routes.json');
  let misses=0;
  for(const {id,input,refs} of read('e06/questions.json')){
    const matches=hits=>hits.some(hit=>refs.includes(hit.path.slice(11,13)));
    if(!matches(before[id]))misses++;
    assert.ok(matches(selectReferences(input.target)),id);
  }
  assert.equal(misses,41);
});
test('Host domain is bounded and intent takes precedence over weak matches',()=>{
  assert.equal(selectReferences('فهرست فارسی', '17')[0].path.slice(11,13),'17');
  assert.equal(selectReferences('cursor pagination','04')[0].path.slice(11,13),'09');
  assert.deepEqual(selectReferences('','11'),[]);
  assert.deepEqual(selectReferences('سلام','00'),[]);
  for(const invalid of ['../foo','21','1',false,8,{},null]){
    assert.throws(()=>selectReferences('عنوان',invalid),TypeError);
  }
});
test('Host domain fallback never reads a supplied path',()=>{
  for(let i=1;i<=20;i++){
    const domain=String(i).padStart(2,'0');
    const [hit]=selectReferences('نمونه',domain);
    assert.ok(hit.path.startsWith('references/'+domain+'-'));
    assert.ok(hit.check.trim().length);
  }
});
test('Held-out inventory is disjoint and balanced',()=>{
  const fresh=read('e07/questions.json');
  const seen=new Set([...Object.values(read('e02-variants.json')),...['e05','e06'].flatMap(c=>read(c+'/questions.json').map(t=>t.input.target))].map(s=>s.trim()));
  assert.equal(seen.size,346);
  for(const row of fresh){
    assert.ok(!seen.has(row.input.target.trim()));
    seen.add(row.input.target.trim());
    assert.deepEqual(Object.keys(row.input).sort(),['mode','target']);
    assert.ok(row.expect && row.reject);
  }
  assert.equal(seen.size,446);
  for(let i=1;i<=20;i++)assert.equal(fresh.filter(q=>Number(q.refs[0])===i).length,5);
});
