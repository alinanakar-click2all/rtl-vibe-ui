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
  assert.throws(()=>queue.send(id,"A"), /Cannot send in this state/);
  assert.equal(queue.list("A")[0].state,"domain-complete");
  assert.deepEqual(receiver.counts(),{attempts:2,effects:1});
});
test("unknown commands and repeated enqueue leave the queued command intact",()=>{
  const receiver=createMockReceiver(),queue=createMockQueue(receiver);
  const id=queue.add("A",{note:"original"});
  queue.enqueue(id,"A");
  const before=queue.list("A");
  assert.equal(before[0].state,"queued");
  assert.throws(()=>queue.enqueue("missing","A"),/Wrong scope or unknown command/);
  assert.deepEqual(queue.list("A"),before);
  assert.throws(()=>queue.enqueue(id,"A"),/Cannot enqueue in this state/);
  assert.deepEqual(queue.list("A"),before);
  assert.deepEqual(receiver.counts(),{attempts:0,effects:0});
});

test("a receiver failure stays failed offline and retries the same command online",()=>{
  const receiver=createMockReceiver(),attempts=[];
  const queue=createMockQueue({
    accept(command,options){
      attempts.push(command);
      if(attempts.length===1) throw new Error("fictional failure before acceptance");
      return receiver.accept(command,options);
    }
  });
  const id=queue.add("A",{note:"original"});
  queue.enqueue(id,"A");
  assert.equal(queue.send(id,"A"),"failed");
  assert.equal(queue.list("A")[0].state,"failed");
  assert.equal(queue.send(id,"A",{online:false}),"failed");
  assert.equal(attempts.length,1);
  assert.deepEqual(receiver.counts(),{attempts:0,effects:0});
  assert.equal(queue.send(id,"A"),"accepted");
  assert.equal(queue.list("A")[0].state,"accepted");
  assert.equal(attempts.length,2);
  assert.deepEqual(attempts[0],{id,scopeKey:"A",bodyJson:'{"note":"original"}'});
  assert.deepEqual(attempts[1],attempts[0]);
  assert.deepEqual(receiver.counts(),{attempts:1,effects:1});
});

test("mock queue keeps body immutable and scope separated",()=>{
  const receiver=createMockReceiver(),queue=createMockQueue(receiver);
  const payload={note:"A",items:[{id:"00072"}]};
  const id=queue.add("A",payload);payload.items[0].id="changed";
  assert.equal(JSON.parse(queue.list("A")[0].bodyJson).items[0].id,"00072");
  assert.deepEqual(queue.list("B"),[]);
  const before=queue.list("A");
  assert.throws(()=>queue.enqueue(id,"B"), /Wrong scope/);
  assert.deepEqual(queue.list("A"),before);
  assert.deepEqual(queue.list("B"),[]);
  assert.throws(()=>queue.complete(id,"A"), /Receiver acceptance required/);
  assert.deepEqual(queue.list("A"),before);
  assert.deepEqual(receiver.counts(),{attempts:0,effects:0});
  const correction=queue.add("A",{note:"corrected"});
  assert.notEqual(correction,id);
});
// Each pair starts with the same accepted command in a fresh receiver.
const original='{"x":1}', edited='{"x":2}';
for (const [scopeKey,id,bodyJson,outcome,effects] of [
  ["A","demo",original,"accepted",1],
  ["A","demo",edited,"conflict",1],
  ["A","new",original,"accepted",2],
  ["A","new",edited,"accepted",2],
  ["B","demo",original,"accepted",2],
  ["B","demo",edited,"accepted",2],
  ["B","new",original,"accepted",2],
  ["B","new",edited,"accepted",2],
]) {
  test(`mock receiver: ${scopeKey}/${id} with ${bodyJson} -> ${outcome}, effects=${effects}`,()=>{
    const r=createMockReceiver();
    assert.equal(r.accept({scopeKey:"A",id:"demo",bodyJson:original}),"accepted");
    assert.deepEqual(r.counts(),{attempts:1,effects:1});
    const send=()=>r.accept({scopeKey,id,bodyJson});
    if(outcome==="conflict") assert.throws(send,/conflict/);
    else assert.equal(send(),outcome);
    assert.deepEqual(r.counts(),{attempts:2,effects});
  });
}
