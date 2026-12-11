import test from "node:test";
import assert from "node:assert/strict";
import {dateOnly,monthLength,shiftMonth,weekday,operationalDay} from "../skills/rtl-vibe-ui/examples/persian-date-fixture.mjs";
import {createMockReceiver,createMockQueue} from "../skills/rtl-vibe-ui/examples/recovery-fixtures.mjs";

test("Persian leap and common year boundaries from Intl",()=>{
  assert.equal(monthLength(1399,12),30);
  assert.equal(monthLength(1400,12),29);
  assert.equal(monthLength(1400,1),31);
  assert.equal(monthLength(1400,7),30);
  assert.throws(()=>dateOnly(1400,12,30),RangeError);
});
test("date-only is a frozen calendar tuple, not a timestamp",()=>{
  const d=dateOnly(1399,12,30);
  assert.deepEqual(d,{kind:"date-only",calendar:"persian",year:1399,month:12,day:30});
  assert.equal(Object.isFrozen(d),true);
  assert.throws(()=>dateOnly(1399,13,1),RangeError);
  assert.throws(()=>dateOnly(1399,12,0),RangeError);
});
test("month shifting crosses year boundaries and enforces demo range",()=>{
  assert.deepEqual(shiftMonth(1399,12,1),{year:1400,month:1});
  assert.deepEqual(shiftMonth(1400,1,-1),{year:1399,month:12});
  assert.throws(()=>shiftMonth(1390,1,-1),RangeError);
  assert.throws(()=>shiftMonth(1420,12,1),RangeError);
});
test("known weekday and explicit operational time-zone day boundary",()=>{
  assert.equal(weekday(1400,1,1),0);
  assert.equal(operationalDay("2026-12-10T21:00:00Z","Asia/Tehran"),"2026-12-11");
  assert.equal(operationalDay("2026-12-10T21:00:00Z","UTC"),"2026-12-10");
  assert.throws(()=>operationalDay("2026-12-10","UTC"),TypeError);
});
test("mock queue distinguishes local, queued, uncertain, accepted and complete",()=>{
  const receiver=createMockReceiver(),queue=createMockQueue(receiver);
  const id=queue.add("A",{note:"original"});
  assert.equal(queue.list("A")[0].state,"saved-local");
  queue.enqueue(id,"A");
  assert.equal(queue.send(id,"A",{online:false}),"queued");
  assert.deepEqual(receiver.counts(),{attempts:0,effects:0});
  assert.equal(queue.send(id,"A",{loseReply:true}),"uncertain");
  assert.equal(queue.send(id,"A"),"accepted");
  assert.deepEqual(receiver.counts(),{attempts:2,effects:1});
  queue.complete(id,"A");
  assert.equal(queue.list("A")[0].state,"domain-complete");
  assert.throws(()=>queue.send(id,"A"));
});
test("mock queue keeps body immutable and scope separated",()=>{
  const receiver=createMockReceiver(),queue=createMockQueue(receiver);
  const payload={note:"A",items:[{id:"00072"}]};
  const id=queue.add("A",payload);payload.items[0].id="changed";
  assert.equal(JSON.parse(queue.list("A")[0].bodyJson).items[0].id,"00072");
  assert.deepEqual(queue.list("B"),[]);
  assert.throws(()=>queue.enqueue(id,"B"));
  assert.throws(()=>queue.complete(id,"A"));
  const correction=queue.add("A",{note:"corrected"});
  assert.notEqual(correction,id);
});
test("mock receiver rejects same scoped identity with changed body",()=>{
  const r=createMockReceiver(),command={scopeKey:"A",id:"demo",bodyJson:'{"x":1}'};
  assert.equal(r.accept(command),"accepted");
  assert.throws(()=>r.accept({...command,bodyJson:'{"x":2}'}),/conflict/);
  assert.deepEqual(r.counts(),{attempts:2,effects:1});
});
