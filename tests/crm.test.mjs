import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createCRM} from '../crm/server.mjs';
import {snapshot} from '../crm/backup.mjs';
import {DatabaseSync} from 'node:sqlite';
test('deployment requires a canonical HTTPS origin, certificate and key',()=>{
 for(const origin of ['http://localhost:4317','https://crm.example.com:4317/path','https://crm.example.com']){
  assert.throws(()=>createCRM(':memory:',{origin,cert:'x',key:'y'}),/HTTPS origin/);
 }
});
test('CRM session, authorization, edit conflicts, persistence and rate limit',async t=>{
 const folder=await mkdtemp(join(tmpdir(),'rtl-crm-'));
 const path=join(folder,'private.sqlite');
 const secret=randomBytes(24).toString('hex');
 let crm=createCRM(path);
 let origin;
 const start=async()=>{
  await new Promise(ok=>crm.server.listen(0,'127.0.0.1',ok));
  origin='http://127.0.0.1:'+crm.server.address().port;
 };
 const stop=()=>new Promise(ok=>crm.server.close(ok));
 t.after(async()=>{if(crm.server.listening)await stop();await rm(folder,{recursive:true,force:true})});
 await crm.initialize(secret);await start();
 const post=(route,value,cookie='',source=origin)=>fetch(origin+route,{method:'POST',headers:{origin:source,'content-type':'application/json',cookie},body:JSON.stringify(value)});
 const login=async()=>{
  const response=await post('/login',{password:secret});
  assert.equal(response.status,200);
  const cookie=response.headers.get('set-cookie');
  assert.match(cookie,/HttpOnly; SameSite=Strict; Secure/);
  return cookie.split(';')[0];
 };
 const get=cookie=>fetch(origin+'/leads',{headers:{cookie}});
 assert.equal((await get('')).status,401);
 const cookie=await login();
 const input={name:'sample',stage:'lead',amount:0,next:'review',due:'',note:'first'};
 assert.equal((await post('/save',input,'')).status,401);
 assert.equal((await post('/save',input,cookie,'https://example.invalid')).status,403);
 assert.equal((await post('/save',{...input,amount:-1},cookie)).status,400);
 const saved=await (await post('/save',input,cookie)).json();
 const update={...input,id:saved.id,version:1,stage:'meeting'};
 assert.equal((await post('/save',update,cookie)).status,200);
 assert.equal((await post('/save',update,cookie)).status,409);
 const restore=new DatabaseSync(join(await snapshot(folder,folder),'private.sqlite'),{readOnly:true});
 try{
  assert.equal(restore.prepare('SELECT stage FROM leads').get().stage,'meeting');
  assert.equal(restore.prepare('SELECT count(*) n FROM history').get().n,2);
 }finally{restore.close()}
 await post('/logout',{},cookie);
 assert.equal((await get(cookie)).status,401);
 await stop();crm=createCRM(path);await start();
 assert(crm.ready());
 const report=await (await get(await login())).json();
 assert.equal(report.items.length,1);assert.equal(report.items[0].stage,'meeting');assert.equal(report.history.length,2);
 for(let i=0;i<5;i++)assert.equal((await post('/login',{password:'wrong'})).status,401);
 assert.equal((await post('/login',{password:secret})).status,429);
});
