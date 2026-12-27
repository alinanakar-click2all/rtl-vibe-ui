import {createCRM} from '../server.mjs';
import {request} from 'node:https';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
const [certFile,keyFile]=process.argv.slice(2);
let cert,key;
if(certFile&&keyFile){
 cert=await readFile(certFile);key=await readFile(keyFile);
}else{
 let input='';
 for await(const part of process.stdin)input+=part;
 ({cert,key}=JSON.parse(input));
}
const origin='https://localhost:4317';
const crm=createCRM(':memory:',{origin,cert,key});
const password=randomBytes(24).toString('hex');
await crm.initialize(password);
await new Promise(ok=>crm.server.listen(0,'127.0.0.1',ok));
function call(path,options={}){
 return new Promise((ok,fail)=>{
  const req=request({hostname:'127.0.0.1',servername:'localhost',port:crm.server.address().port,path,
   method:options.body?'POST':'GET',agent:false,ca:cert,headers:{host:options.host??'localhost:4317',
   origin:options.origin??origin,cookie:options.cookie??'','content-type':'application/json'}},
   r=>{assert.equal(r.socket.getProtocol(),'TLSv1.3');r.resume();ok(r)});
  req.on('error',fail);req.end(options.body?JSON.stringify(options.body):undefined);
 });
}
try{
 assert.equal((await call('/leads')).statusCode,401);
 assert.equal((await call('/',{host:'other.invalid'})).statusCode,403);
 assert.equal((await call('/login',{body:{password},origin:'http://localhost:4317'})).statusCode,403);
 const login=await call('/login',{body:{password}});
 assert.equal(login.statusCode,200);assert(login.headers['strict-transport-security']);
 const cookie=login.headers['set-cookie'][0].split(';')[0];
 assert.equal((await call('/leads',{cookie})).statusCode,200);
 await call('/logout',{cookie,body:{}});
 assert.equal((await call('/leads',{cookie})).statusCode,401);
 console.log('TLS 1.3, host, origin, private session and logout verified.');
}finally{crm.server.close()}
