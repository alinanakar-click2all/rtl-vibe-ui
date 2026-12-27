import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../audit/report.js';
import rules from '../audit/rules.js';
const summary=(findings,mode='html',scanned=1)=>report.summarize({mode,scanned,findings});
const error={rule:'html-missing-dir',severity:'error'};
const warning={rule:'input-direction-review',severity:'warning'};
test('all supported rules have an explicit priority and an auditable point breakdown',()=>{
 for(const rule of Object.keys(rules.guide)){
  if(rule!=='file-too-large')assert.match(report.priority(rule),/^P[123]$/);
 }
 const style={rule:'css-physical-value',severity:'warning'};
 const items=[style,warning,style,error,style,style];
 const s=summary(items);
 assert.deepEqual(s.groups.map(g=>[g.priority,g.deduction,g.count]),[['P1',16,1],['P2',8,1],['P3',8,4]]);
 assert.equal(s.score,68);
 assert.deepEqual(s,summary(items.reverse()));
 assert.equal(s.policy,'impact-v2');
});
test('experimental score is bounded, counts repetitions and withholds incomplete scores',()=>{
 assert.equal(summary([]).score,100);
 assert.equal(summary([error,warning,warning,warning]).score,68);
 assert.equal(summary(Array(50).fill(warning)).score,84);
 assert.equal(summary([warning,warning]).score,88);
 const many=['positive-tabindex','bidi-override','html-missing-dir','html-direction-review'].flatMap(rule=>Array(3).fill({rule,severity:'warning'}));
 assert.equal(summary(many).score,0);
 assert.equal(summary([{rule:'unmapped',severity:'warning'}]).score,null);
 assert.equal(summary([],'cli',0).score,null);
 assert.equal(summary([{rule:'file-too-large',severity:'error'}],'cli').score,null);
});
test('compare counts even when score is unchanged, retain added and absent rules',()=>{
 const diff=report.compare(summary([error]),summary([warning,warning,warning]));
 assert.equal(diff.delta,0);
 assert.deepEqual(diff.rows.map(r=>r.delta),[-1,3]);
 assert.equal(report.compare(summary([]),summary([error])).delta,-16);
 assert.equal(report.compare(summary([warning]),summary([])).delta,8);
 assert.equal(report.compare(null,summary([])),null);
});
test('reject incomplete coverage, policy changes, file count changes and mixed input types',()=>{
 const plain=summary([]);
 for(const other of [summary([],'cli'),summary([],'html',2),{...plain,policy:'other'}])
  assert.equal(report.compare(plain,other).unavailable,'scope');
 assert.equal(report.compare(plain,{...plain,score:null}).unavailable,'incomplete');
});
