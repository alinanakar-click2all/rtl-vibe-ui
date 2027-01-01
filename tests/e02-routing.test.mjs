import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {selectReferences} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';

const root=new URL('../',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name,root),'utf8'));
const targets=read('docs/sprint-02/e02-variants.json');
const cases=[...read('skills/rtl-vibe-ui/evals/cases.json'),...read('docs/sprint-02/fresh.json')];
const focus={
  SLAWORK:['sla',/prior breach/],OUTPUT:['delivery',/same build/],TAP:['touch',/feedback/],
  KEYBOARD:['keyboard',/emulator/],JUMP:['shift',/fonts alone/],F03:['short',/۴۰۰/]
};
test('E02 preserves target coverage, uniqueness, meaningful emptiness and routing budget',()=>{
  assert.equal(cases.length,146);
  assert.equal(new Set(Object.values(targets)).size,146);
  assert.deepEqual(new Set(Object.keys(targets)),new Set(cases.map(c=>c.id)));
  for(const {id,input} of cases){
    const target=targets[id];
    assert.notEqual(input.target,target,id);
    assert.equal(Boolean(input.target.trim()),Boolean(target.trim()),id);
    const routes=selectReferences(target);
    assert.equal(routes.length>0,Boolean(target.trim()),id);
    assert.ok(routes.length<=2 && routes.every(r=>r.check.length<420),id);
    for(const {path} of routes){
      assert.match(path,/^references\/\d\d-[a-z-]+\.md$/);
      assert.ok(existsSync(new URL('skills/rtl-vibe-ui/'+path,root)));
    }
  }
});
for(const [id,[section,pattern]] of Object.entries(focus)){
  test(id+' routes both formulations to a verified reference excerpt',()=>{
    for(const query of [targets[id],cases.find(c=>c.id===id).input.target]){
      const hit=selectReferences(query).find(r=>r.section===section);
      assert.ok(hit,query);
      assert.match(hit.check,pattern);
      assert.ok(readFileSync(new URL('skills/rtl-vibe-ui/'+hit.path,root),'utf8').includes(hit.check));
    }
  });
}
test('routing is textual, multilingual and bounded',()=>{
  assert.equal(selectReferences('لوحة المفاتيح الافتراضية')[0].section,'keyboard');
  assert.equal(selectReferences('SLA on a short working day')[0].section,'sla');
  assert.equal(selectReferences('تغيير وقت العمل و ساعات العمل')[0].section,'sla');
  assert.equal(selectReferences('حفظ حالت صفحه‌کلید مجازی')[0].section,'keyboard');
  assert.deepEqual(selectReferences('   '),[]);
  assert.deepEqual(selectReferences('SLAWORK JUMP OUTPUT F03'),[]);
  assert.ok(selectReferences('نقشه با left:20px').every(r=>!r.path.includes('identity')));
  assert.ok(selectReferences('برنامه با خطا').every(r=>!r.path.includes('correspondence')));
  assert.throws(()=>selectReferences({target:'محصول'}),TypeError);
});
