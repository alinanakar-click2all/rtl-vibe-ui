import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../audit/report.js';
const summary=(findings,mode='html',scanned=1)=>report.summarize({mode,scanned,findings});
const error={rule:'html-missing-dir',severity:'error'};
const warning={rule:'input-direction-review',severity:'warning'};
test('experimental score is bounded, counts repetitions and withholds incomplete scores',()=>{
 assert.equal(summary([]).score,100);
 assert.equal(summary([error,warning,warning,warning]).score,70);
 assert.equal(summary(Array(50).fill(warning)).score,0);
 assert.equal(summary([{rule:'file-too-large',severity:'error'}],'cli').score,null);
});
test('compare counts even when score is unchanged, retain added and absent rules',()=>{
 const diff=report.compare(summary([error]),summary([warning,warning,warning]));
 assert.equal(diff.delta,0);
 assert.deepEqual(diff.rows.map(r=>r.delta),[-1,3]);
 assert.equal(report.compare(summary([]),summary([error])).delta,-15);
 assert.equal(report.compare(summary([warning]),summary([])).delta,5);
 assert.equal(report.compare(null,summary([])),null);
});
test('reject incomplete coverage, policy changes, file count changes and mixed input types',()=>{
 const plain=summary([]);
 for(const other of [summary([],'cli'),summary([],'html',2),{...plain,policy:'other'}])
  assert.equal(report.compare(plain,other).unavailable,'scope');
 assert.equal(report.compare(plain,{...plain,score:null}).unavailable,'incomplete');
});
