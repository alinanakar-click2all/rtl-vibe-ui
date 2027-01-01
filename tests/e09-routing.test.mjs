import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectReferences,needsDomain} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';

const read=file=>JSON.parse(readFileSync(new URL('../docs/sprint-02/e09/'+file+'.json',import.meta.url),'utf8'));

test('Ambiguous words no longer override specific requests in the E09 holdout',()=>{
  const expected=['W003','W032','W034','W054','W062','W071'];
  const cases=read('questions').filter(q=>expected.includes(q.id));
  assert.equal(cases.length,expected.length);
  for(const {id,input,refs} of cases){
    assert.equal(needsDomain(input.target),false,id);
    assert.equal(selectReferences(input.target)[0].path.slice(11,13),refs[0],id);
  }
  const trace=selectReferences('تصویر اصلی در تست آزمایشگاهی LCP است و درخواست تصویر زود شروع شده');
  assert.match(trace[0].check,/display/);
});

test('E09 has five independent rubrics per reference and no labels in input',()=>{
  const questions=read('questions');
  assert.equal(new Set(questions.map(x=>x.input.target.trim())).size,100);
  assert.equal(new Set(questions.map(x=>x.id)).size,100);
  for(let n=1;n<=20;n++)assert.equal(questions.filter(x=>Number(x.refs[0])===n).length,5);
  for(const q of questions){
    assert.deepEqual(Object.keys(q.input).sort(),['mode','target']);
    assert.ok(q.expect.trim() && q.reject.trim());
    assert.match(q.id,/^W\d{3}$/);
    for(const d of q.refs)assert.match(d,/^(0[1-9]|1\d|20)$/);
  }
});

test('All 15 paraphrases select the intended behavior without a model',()=>{
  const domains={ACCESSVIEW:15,H074:15,H035:7,H089:18,U016:4,U094:19,U036:8,U077:16,
    V043:9,V022:5,V089:18,V020:4,V048:10,V007:2,V042:9};
  const variants=read('variants');
  assert.deepEqual(Object.keys(variants).sort(),Object.keys(domains).sort());
  for(const [id,target] of Object.entries(variants)){
    assert.equal(needsDomain(target),false,id);
    const hits=selectReferences(target);
    assert.equal(Number(hits[0].path.slice(11,13)),domains[id],id);
    assert.deepEqual(selectReferences(target,'00'),hits,id);
  }
});
