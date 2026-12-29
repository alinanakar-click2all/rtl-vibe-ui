import {createServer} from 'node:http';
import {createServer as createTLS} from 'node:https';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {readFile,mkdir} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const random=()=>randomBytes(32).toString('base64url');
const derive=(secret,salt)=>promisify(scrypt)(secret,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024});
export function createCRM(path,tls=null){
 if(tls&&(!tls.key||!tls.cert||!/^https:\/\/[a-z0-9.-]+:4317$/.test(tls.origin)||new URL(tls.origin).origin!==tls.origin))throw Error('Explicit private HTTPS origin on port 4317 required');
 const db=new DatabaseSync(path);
 db.exec(`CREATE TABLE IF NOT EXISTS owner(id INTEGER PRIMARY KEY CHECK(id=1),salt TEXT, verifier BLOB);
 CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY,name TEXT NOT NULL,stage TEXT NOT NULL,due TEXT,amount INTEGER,next TEXT,version INTEGER DEFAULT 1);
 CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY,lead INTEGER,at TEXT,stage TEXT,note TEXT);`);
 const owner=()=>db.prepare('SELECT * FROM owner WHERE id=1').get();
 async function initialize(password){
  if(owner()||password.length<16)throw Error('Already initialized or short password');
  const salt=random();
  db.prepare('INSERT INTO owner VALUES(1,?,?)').run(salt,await derive(password,salt));
 }
 let session=null,attempts=[],busy=false;
 const handle=async(req,res)=>{
  const origin=tls?tls.origin:'http://127.0.0.1:'+server.address().port;
  const host=new URL(origin).host;
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  if(tls)res.setHeader('Strict-Transport-Security','max-age=86400');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'");
  function send(status,data={}){
   res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
   res.end(JSON.stringify(data));
  }
  try{
   if(req.headers.host!==host||req.headers['sec-fetch-site']==='cross-site')return send(403);
   const id=req.headers.cookie?.split('; ').find(s=>s.startsWith('__Host-rtlCRM='))?.split('=')[1];
   const now=Date.now();
   const active=session&&id===session.token&&now<session.until&&now-session.last<900000;
   if(active)session.last=now;
   if(req.method==='GET'){
    if(req.url==='/leads'){
     if(!active)return send(401);
     return send(200,{items:db.prepare("SELECT * FROM leads ORDER BY due='',due,id DESC").all(),
       history:db.prepare('SELECT * FROM history ORDER BY id DESC').all()});
    }
    const assets=new Map([['/',['index.html','text/html; charset=utf-8']],['/app.js',['app.js','text/javascript']],['/style.css',['style.css','text/css']],['/font.woff2',['../skills/rtl-vibe-ui/assets/fonts/Vazirmatn.woff2','font/woff2']]]);
    const asset=assets.get(req.url);
    if(!asset)return send(404);
    const bytes=await readFile(new URL(asset[0],import.meta.url));
    res.writeHead(200,{'Content-Type':asset[1]});return res.end(bytes);
   }
   if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return send(403);
   let body='';
   req.setEncoding('utf8');
   for await(const part of req){body+=part;if(body.length>8000)return send(413)}
   const input=JSON.parse(body);
   const cookie='; Path=/; HttpOnly; SameSite=Strict; Secure';
   if(req.url==='/login'){
    attempts=attempts.filter(t=>now-t<300000);
    if(busy||attempts.length>=5)return send(429);
    const user=owner();
    if(!user||typeof input.password!=='string'||input.password.length>256)return send(400);
    busy=true;attempts.push(now);
    try{
     if(!timingSafeEqual(await derive(input.password,user.salt),user.verifier))return send(401);
    }finally{busy=false}
    attempts=[];session={token:random(),last:now,until:now+8*3600000};
    res.setHeader('Set-Cookie','__Host-rtlCRM='+session.token+cookie);
    return send(200);
   }
   if(!active)return send(401);
   if(req.url==='/logout'){
    session=null;res.setHeader('Set-Cookie','__Host-rtlCRM=; Max-Age=0'+cookie);return send(200);
   }
   if(req.url!=='/save')return send(404);
   const {name,stage,due,amount,next,note,id:lead,version}=input;
   if(![name,stage,due,next,note].every(s=>typeof s==='string'&&s.length<=500)||
    !name.trim()||name.length>80||!['lead','request','meeting','proposal','won','closed'].includes(stage)||
    !Number.isSafeInteger(amount)||amount<0||amount>99999999999||
    (due&&(!/^\d{4}-\d\d-\d\d$/.test(due)||!Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due))||
    (lead!=null&&(!Number.isSafeInteger(lead)||!Number.isSafeInteger(version))))return send(400);
   db.exec('BEGIN IMMEDIATE');
   try{
    let key=lead;
    if(lead==null)key=db.prepare('INSERT INTO leads(name,stage,due,amount,next) VALUES(?,?,?,?,?)').run(name.trim(),stage,due,amount,next).lastInsertRowid;
    else if(!db.prepare('UPDATE leads SET name=?,stage=?,due=?,amount=?,next=?,version=version+1 WHERE id=? AND version=?').run(name.trim(),stage,due,amount,next,lead,version).changes){
     db.exec('ROLLBACK');return send(409);
    }
    db.prepare('INSERT INTO history(lead,at,stage,note) VALUES(?,?,?,?)').run(key,new Date().toISOString(),stage,note);
    db.exec('COMMIT');return send(200,{id:key});
   }catch(e){db.exec('ROLLBACK');throw e}
  }catch(e){send(e instanceof SyntaxError?400:500)}
 };
 const server=tls?createTLS({key:tls.key,cert:tls.cert,minVersion:'TLSv1.3'},handle):createServer(handle);
 server.requestTimeout=15000;
 server.headersTimeout=10000;
 server.maxHeadersCount=60;
 server.on('close',()=>db.close());
 return {server,initialize,ready:()=>!!owner()};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 process.umask(0o077);
 const prod=process.env.NODE_ENV==='production';
 if(prod&&!process.env.CRM_DATA)throw Error('CRM_DATA required');
 const folder=process.env.CRM_DATA||join(homedir(),'.rtl-audit-crm');
 await mkdir(folder,{recursive:true,mode:0o700});
 const init=process.argv[2]==='--init';
 if(prod&&init&&!process.stdout.isTTY)throw Error('Use an interactive terminal for initialization');
 const tls=prod&&!init?{
  origin:process.env.CRM_ORIGIN,
  cert:await readFile(join(process.env.CREDENTIALS_DIRECTORY,'crm.crt')),
  key:await readFile(join(process.env.CREDENTIALS_DIRECTORY,'crm.key'))
 }:null;
 const crm=createCRM(join(folder,'private.sqlite'),tls);
 if(process.argv[2]==='--init'){
  if(crm.ready())throw Error('Account already exists');
  const password=random();
  await crm.initialize(password);
  console.log('Save this password in a private password manager. Shown once:',password);
 }else if(!crm.ready())throw Error('Initialize with node crm/server.mjs --init');
 else {
  crm.server.listen(4317,'127.0.0.1',()=>console.log(tls?.origin||'http://127.0.0.1:4317'));
  process.once('SIGTERM',()=>crm.server.close());
 }
}
