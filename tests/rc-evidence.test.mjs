import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('../docs/product/1.3.0/'+name+'.json',import.meta.url)));
test('RC density evidence uses the actual generated documents, excluding duplicate hidden names',()=>{
 const rows=read('rc-density');
 assert.equal(rows.length,6);
 for(const set of rows){
   const suite=read(set.name==='rc'?'rc-results':'paired-results');
   const run=suite.runs.find(r=>r.id===set.id);
   assert.equal(set.htmlHash,run.htmlHash);
   for(const view of set.views){
     assert.equal(view.records.length,12);
     assert.equal(new Set(view.records.map(v=>v.id)).size,12);
     assert.ok(view.records.every(v=>Number.isFinite(v.amountTop)));
     if(set.name==='rc')assert.ok(view.records.slice(0,2).every(v=>v.bothVisible));
   }
 }
});
test('news retests cover the same three cases without replacing first-pass findings',()=>{
 const first=read('rc-results').runs.filter(r=>r.id.includes('V3'));
 const rerun=read('rc-recheck').runs;
 assert.equal(rerun.length,3);
 for(const run of first){
   const second=rerun.find(v=>v.id===run.id);
   assert.notEqual(second.htmlHash,run.htmlHash);
   assert.deepEqual(second.extra.axe.violations,[]);
   assert.ok(second.probe.after>second.probe.before);
 }
});
test('paired manual review and zoom observations are attached to the right cases',()=>{
 const suite=read('paired-results').runs;
 const review=read('paired-contrast').runs;
 assert.deepEqual(review.map(r=>r.htmlHash).sort(),suite.filter(r=>r.extra.axe.incomplete.length).map(r=>r.htmlHash).sort());
 for(const key of ['paired','rc']){
   const zoom=read(key+'-zoom');
   assert.equal(zoom.length,24);
   for(const run of read(key+'-results').runs){
     const at=level=>zoom.find(v=>v.id===run.id && v.zoom===level);
     assert.equal(at(1).width,at(2).width*2);
     assert.equal(at(2).ratio,2);
     assert.equal(at(2).overflow,0);
   }
 }
});
