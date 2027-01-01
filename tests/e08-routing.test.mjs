import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {needsDomain,selectReferences} from '../skills/rtl-vibe-ui/scripts/select-references.mjs';

const questions=cycle=>JSON.parse(readFileSync(new URL('../docs/sprint-02/'+cycle+'/questions.json',import.meta.url),'utf8'));

test('E07 missed references are now primary without a host label',()=>{
  const ids=new Set(['V014','V019','V035','V054','V058','V066']);
  for(const {id,input,refs} of questions('e07')){
    if(!ids.delete(id))continue;
    assert.equal(needsDomain(input.target),false,id);
    assert.equal(selectReferences(input.target)[0].path.slice(11,13),refs[0],id);
  }
  assert.equal(ids.size,0);
});

test('preflight only skips requests invariant to host classification',()=>{
  for(const {input:{target}} of ['e05','e06','e07'].flatMap(questions)){
    const local=selectReferences(target);
    const differs=['00','01','20'].some(d=>JSON.stringify(selectReferences(target,d))!==JSON.stringify(local));
    assert.equal(needsDomain(target),differs,target);
  }
  assert.equal(needsDomain(' <!-- empty -->  '),false);
  assert.equal(needsDomain('unknown'),true);
  assert.throws(()=>needsDomain(null),TypeError);
});
