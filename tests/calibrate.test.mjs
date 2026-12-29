import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate} from '../scripts/calibrate.mjs';
function synthetic(){
 return {batch:'beta-01',ratings:Object.fromEntries(Array.from({length:10},(_,i)=>['C'+String(i+1).padStart(2,'0'),'UNKNOWN']))};
}
test('missing evidence never yields a model match percentage',()=>{
 const a=synthetic(),b=synthetic();
 assert.equal(evaluate(a,b).priorityMatchRate,null);
 assert.equal(evaluate(a,b).agreementRate,null);
 delete a.ratings.C01;
 assert.throws(()=>evaluate(a,b));
});
test('distinguish no issue, disagreement, priority mismatch and unknown',()=>{
 const a=synthetic(),b=synthetic();
 Object.assign(a.ratings,{C01:'P2',C02:'NONE',C03:'P3',C04:'P3'});
 Object.assign(b.ratings,{C01:'P2',C02:'NONE',C03:'P1',C04:'P3'});
 const r=evaluate(a,b);
 assert.equal(r.unknown,6);assert.equal(r.none,1);
 assert.equal(r.agreementRate,.75);assert.equal(r.priorityMatchRate,.5);
 assert.equal(r.review.length,9);
});
