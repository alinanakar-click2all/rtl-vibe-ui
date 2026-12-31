import {createRetryableCommand} from "./operational-fixtures.mjs";
// All objects live in memory. The mock receiver models one specific
// idempotency contract, not actual persistence, authorization or networking.
export function createMockReceiver() {
  const stored=new Map();
  let attempts=0, effects=0;
  return Object.freeze({
    accept(command,{loseReply=false}={}) {
      attempts++;
      const key=JSON.stringify([command.scopeKey,command.id]);
      if(stored.has(key)&&stored.get(key)!==command.bodyJson)throw new Error("Command conflict");
      if(!stored.has(key)){stored.set(key,command.bodyJson);effects++;}
      return loseReply?"uncertain":"accepted";
    },
    counts:()=>({attempts,effects})
  });
}
export function createMockQueue(receiver) {
  const entries=new Map();
  let serial=0;
  function add(scopeKey,payload) {
    const command=createRetryableCommand({id:"demo-"+(++serial),scopeKey,payload});
    entries.set(command.id,{command,state:"saved-local"});
    return command.id;
  }
  function entry(id,scope) {
    const e=entries.get(id);
    if(!e||e.command.scopeKey!==scope)throw new Error("Wrong scope or unknown command");
    return e;
  }
  return Object.freeze({
    add,
    enqueue(id,scope){
      const e=entry(id,scope);
      if(e.state!=="saved-local")throw new Error("Cannot enqueue in this state");
      e.state="queued";
    },
    send(id,scope,{online=true,loseReply=false}={}){
      const e=entry(id,scope);
      if(!["queued","uncertain","failed"].includes(e.state))throw new Error("Cannot send in this state");
      if(!online)return e.state;
      try{e.state=receiver.accept(e.command.retry(),{loseReply});}
      catch{e.state="failed";}
      return e.state;
    },
    complete(id,scope){
      const e=entry(id,scope);
      if(e.state!=="accepted")throw new Error("Receiver acceptance required");
      e.state="domain-complete";
    },
    list(scope){return [...entries.values()].filter(e=>e.command.scopeKey===scope).map(e=>({id:e.command.id,scopeKey:e.command.scopeKey,bodyJson:e.command.bodyJson,state:e.state}));}
  });
}
