import {chromium} from '@playwright/test';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
const out=n=>fileURLToPath(new URL('../docs/archive-review/'+n,import.meta.url));
const lab=n=>new URL('../skills/rtl-vibe-ui/examples/'+n+'-lab.html',import.meta.url).href;
await mkdir(out(''),{recursive:true});
const browser=await chromium.launch(process.env.CI ? {} : {channel:'chrome'});
try{
 const p=await browser.newPage({viewport:{width:1280,height:940},locale:'fa-IR',hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
 const snap=n=>p.screenshot({path:out(n+'.png'),fullPage:true});
 await p.goto(lab('forms'));await p.evaluate(()=>openForm(1));
 await p.setInputFiles('#attach',{name:'فاکتور-00125.txt',mimeType:'text/plain',buffer:Buffer.from('نمونه')});await snap('before');
 await p.goto(lab('archive'));await p.evaluate(()=>document.fonts.ready);
 for(let i=0;i<3;i++){await p.selectOption('#skin',{index:i});await snap(['after','gallery','library'][i])}
 await p.selectOption('#skin',{index:0});
 await p.evaluate(()=>navigate(3));
 const text='سند ساختگی ۰۰۱۲۵ <b>نمونه</b>',filename='خرید-ABC-00125.txt';
 await writeFile(out(filename),text);
 await p.setInputFiles('#files',out(filename));
 assert.equal(await p.evaluate(()=>db().jobs[0].name),filename);
 await p.click('#sample');await snap('queue');
 console.log(await p.evaluate(async()=>{
  const ok=(i,v)=>{if(!v)throw Error('case '+i)};
  const click=id=>$(id).click(),op=(a,i)=>document.querySelector('[data-op="'+a+'"][data-id="'+i+'"]').click();
  const file=(n,s='test')=>new File([s],n,{type:'text/plain'}),d=db(),a=d.jobs;
  ok(1,a[0].state==='آماده');queue([file('a.txt'),file('b.txt')]);ok(2,a.length===4);
  ok('archive-06',a[2].id!==a[3].id&&a[2].file.name==='a.txt'&&a[3].file.name==='b.txt');
  queue([file('zero.txt',''),file('a.exe'),file('a.txt')]);ok(3,a[4].invalid);ok(4,a[5].invalid);ok(5,a[6].state==='هم‌نام');
  op('unique',a[6].id);ok(6,a[6].name!=='a.txt');
  ok('archive-10',![...a,...d.files].some(x=>x!==a[6]&&fold(x.name)===fold(a[6].name)));
  const max=policy.max;policy.max=3;queue([file('big.txt')]);policy.max=max;ok(7,a[7].invalid);
  const beforePaste=a.length;
  const clip=new DataTransfer();clip.items.add(file('paste.txt'));document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:clip}));ok(8,a.at(-1).name==='paste.txt'&&a.length===beforePaste+1);
  clip.items.add(file('drop.txt'));document.dispatchEvent(new DragEvent('drop',{dataTransfer:clip}));ok(9,a.at(-1).name==='drop.txt');
  const count=policy.count;policy.count=a.length;queue([file('excess.txt')]);ok(10,a.length===policy.count);policy.count=count;
  click('start');tick(d);ok(11,a[0].state==='بررسی'&&a[3].offset===0);
  ok('archive-08',a.filter(x=>x.offset>0).length===policy.parallel&&a[3].state==='صف');
  const j=a[1],offset=j.offset;jobAction(j,'pause');tick(d);ok(12,offset===j.offset);
  jobAction(j,'run');tick(d);ok(13,offset===policy.chunk&&j.offset===offset+policy.chunk&&j.parts.length===2);
  click('network');const prev=j.offset;tick(d);ok(14,j.offset===prev&&$('status').innerText.includes('متوقف'));click('network');tick(d);ok(15,j.offset>prev);
  jobAction(j,'fail');tick(d);ok(16,j.state==='خطا');jobAction(j,'run');while(j.state!=='بررسی')tick(d);ok(17,j.copy.size===8*policy.chunk);
  jobAction(a[2],'cancel');ok(18,!a[2].parts.length&&!a[2].copy);
  jobAction(a[0],'approve');const f=d.files[0];ok(19,(await f.file.text()).includes('۰۰۱۲۵'));
  jobAction(a[0],'approve');ok(20,d.files.length===8);
  ok(21,fold('يك')===fold('یک'));ok(22,fold('۱۲٣')==='123');ok(23,fold('می‌رود')===fold('میرود'));ok(24,fold('۰۰۱۲۵')==='00125');
  ok(25,nameOf('نامه-ABC.pdf').includes('dir="ltr">.pdf')&&!safeName('a\u202eb.pdf'));
  ok(26,!safeName('a'.repeat(181)+'.txt'));
  navigate(0);await preview(f);ok(27,$('body').textContent.includes('۰۰۱۲۵'));click('close');closePreview();ok(28,!url);
  await preview(f);ok('archive-13',$('body').innerText.includes('<b>نمونه</b>')&&!$('body').querySelector('b'));click('close');closePreview();
  navigate(5);op('bind',0);op('bind',0);ok(29,d.bindings['فاکتور ۰۰۱۲۵'].length===1);
  op('unbind',0);ok(30,!d.bindings['فاکتور ۰۰۱۲۵'].length&&find(f.id));
  navigate(6);op('bind',1);ok(31,d.bindings['ردیف گلدان'][0]===f.id&&!d.bindings['ردیف سفال']);
  op('unbind',1);op('bind',0);op('bind',1);
  ok('archive-16',d.bindings['ردیف سفال'].join()===String(f.id)&&d.bindings['ردیف گلدان'].join()===String(f.id));
  navigate(7);ok(32,$('submit').disabled);op('verify',1);op('verify',2);ok(33,!$('submit').disabled);
  navigate(10);click('rotate');ok(34,angle===1&&$('scan').width===640);
  click('saveScan');
  for(let n=0;n<100&&scene===10;n++)await new Promise(resolve=>setTimeout(resolve,20));
  const scanJob=a.at(-1);
  ok('archive-12-save',scanJob.name==='اسکن.png');
  const image=await createImageBitmap(scanJob.file);
  ok('archive-12',image.width===640&&image.height>0);image.close();
  navigate(14);current=f.id;feed();$('key').value='کد';$('val').value='سازمان یک';click('meta');q='سازمان يك';ok(35,list()[0]===f);
  q='00125';ok(36,list().some(x=>x.id===1));q='';current=f.id;feed();
  q='00125';const matches=list().map(x=>x.id).join();q='۰۰۱۲۵';
  ok('archive-25',matches&&list().map(x=>x.id).join()===matches);
  navigate(0);q='سازمان یک';ok('archive-03',list()[0]?.id===f.id&&list()[0].meta['کد']==='سازمان یک');q='';current=f.id;feed();
  $('rename').value='رونوشت.txt';click('saveName');ok(37,f.name==='رونوشت.txt');
  const otherFolders=d.files.slice(1).map(x=>x.dir);
  d.selected.add(f.id);$('destination').selectedIndex=1;click('move');ok(38,f.dir===1&&d.files.slice(1).every((x,i)=>x.dir===otherFolders[i]));
  click('delete');ok(39,f.deleted&&!list().includes(f));click('trash');click('restore');ok(40,!f.deleted);
  navigate(0);ok('archive-32',list().includes(f));
  navigate(15);$('borrower').value='سارا';click('loan');ok(41,d.loan==='سارا');click('loan');ok(42,!d.loan);
  navigate(12);click('lock');$('revision').value='جدید';click('revise');ok(43,d.versions.length===2);
  op('recover',0);ok('archive-22',d.versions.length===2);
  click('lock');$('revision').value='تازه';click('revise');ok(44,d.versions.length===3);
  const historyBefore=[...d.versions];
  op('recover',0);ok(45,d.versions.at(-1)===d.versions[0]&&d.versions.length===4&&historyBefore.every((v,i)=>v===d.versions[i]));
  navigate(13);ok(46,$('diff').textContent.includes('متن جدید'));
  ok('archive-20',d.versions.slice(-2).every(v=>$('diff').innerText.includes(v)));
  navigate(12);for(let i=0;i<10;i++)click('day');ok(47,$('view').innerText.includes('منقضی'));
  navigate(11);const original=$('view').querySelector('.sheet').innerText;
  $('amount').value='۹۰۰۰۰۱';click('correct');ok(48,d.ocr==='900001'&&$('view').querySelector('.sheet').innerText===original);
  navigate(0);current=2;feed();click('delete');ok(49,!find(2).deleted);
  jobAction(j,'reject');ok(50,d.files[0].blocked&&!valid(d.files[0]));
  await preview(d.files[0]);ok('archive-31',!$('modal').open);
  const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
  change('role',1);ok(51,!find(5)&&!find(j.id)&&!$('delete'));change('role',0);
  change('org',1);ok(52,db()!==d&&!db().jobs.length);change('branch',1);ok(53,scope()==='1-1'&&!db().log.length);
  navigate(16);click('share');ok('archive-30-active',$('view').innerText.includes('اشتراک فعال'));
  ok('archive-30-before',db().share>db().day&&!$('view').innerText.includes('بدون اشتراک فعال'));
  click('stop');ok('archive-30',!db().share&&$('view').innerText.includes('بدون اشتراک فعال'));
  click('share');click('day');click('day');ok(54,db().share<=db().day);
  navigate(3);
  const normalized=db().jobs.length;
  queue([file('کد-۱۲.txt','اصل'),file('كد-12.txt','دیگر')]);
  const [first,duplicate]=db().jobs.slice(normalized);
  ok('archive-05',first.state==='آماده'&&duplicate.state==='هم‌نام'&&await first.file.text()==='اصل');
  navigate(16);click('revoke');ok(55,!manager()&&!$('delete')&&!db().share);
  return '1–55';
 }));
 await p.reload();await p.focus('#preview');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'close');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.id),'preview');
 await p.addScriptTag({url:new URL('node_modules/axe-core/axe.min.js',import.meta.url).href});
 const issues=await p.evaluate(async()=>{
  const out=[];
  for(let i=0;i<19;i++){navigate(i);const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});for(const v of r.violations)out.push([i,v.id,v.nodes[0].target])}
  return out;
 });
 console.log('axe',issues);
 for(const width of [320,375,768,1280]){
  await p.setViewportSize({width,height:840});
  await p.evaluate(()=>{for(let i=18;i>=0;i--){navigate(i);if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+scene+' '+innerWidth)}});
  if(width===375){await snap('mobile');await p.tap('#preview');assert.ok(await p.isVisible('dialog'));await p.tap('#close')}
 }
 await p.evaluate(()=>navigate(18));
 for(let i=0;i<20;i++)await p.click('#step',{timeout:3500});
 assert.deepEqual(await p.evaluate(()=>[db().steps.length,db().total,db().messages.length,db().bindings['فاکتور ۰۰۱۲۵'].length]),[20,900000,2,3]);await snap('flow');
 for(const [i,n] of ['invoice.pdf','invoice.xlsx','original.jpg'].entries()){
  const dl=p.waitForEvent('download',{timeout:5000});
  await p.evaluate(i=>{navigate(0);const d=db();preview(d.files.find(f=>f.file===(d.out[i]||d.upload)))},i);
  await p.click('#body a');await (await dl).saveAs(out(n));await p.click('#close');
 }
 console.log('56–60');assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);
 const perf=await p.evaluate(async()=>{
  const results=[];
  async function measure(task,n,fn){
   const times=[];
   for(let i=0;i<3;i++){const start=performance.now();if(!await fn())throw Error(task);times.push(+(performance.now()-start).toFixed(2))}
   results.push({task,n,ms:times.sort((a,b)=>a-b)[1],max:times[2]});
  }
  navigate(0);const d=db(),data=Array.from({length:100000},(_,i)=>({id:i+1,name:'قرارداد خرید '+i+'.pdf',code:'00'+i,dir:i%4,type:1,meta:{},notes:[]}));
  for(const n of [100,1000,10000]){
   d.files=data.slice(0,n);q='';limit=n===10000?40:n;
   await measure('list '+limit,n,()=>{feed();return $('results').offsetHeight&&$('results').children.length>=limit});
  }
  limit=40;d.files=data;q='0099999';
  await measure('record search',data.length,()=>list().length===1);
  q='قرارداد خريد ۹۹۹۹۹';await measure('Persian',data.length,()=>list().length===1);q='';
  await measure('folder index',10000,()=>{const tree=new Map();for(let i=0;i<10000;i++){const parent=Math.floor(i/10);if(!tree.has(parent))tree.set(parent,[]);tree.get(parent).push(i)}return tree.size===1000});
  const image=new Blob([invoice()],{type:'image/jpeg'}),thumb=await createImageBitmap(image,{resizeWidth:72});
  await measure('thumbnail grid',1000,()=>{const c=document.createElement('canvas');c.width=1800;c.height=4000;const g=c.getContext('2d');for(let i=0;i<1000;i++)g.drawImage(thumb,i%25*72,Math.floor(i/25)*100);return g.getImageData(0,0,1,1).data[3]});
  thumb.close();
  await measure('select',5000,()=>{d.selected.clear();for(const f of data.slice(0,5000))d.selected.add(f.id);return d.selected.size===5000});
  navigate(4);const batch=Array.from({length:500},(_,i)=>new File(['test'],i+'.txt'));
  d.files=[];await measure('queue',500,()=>{d.jobs=[];queue(batch);return $('jobs').offsetHeight&&d.jobs.length===500});
  policy.parallel=10;
  await measure('parallel memory',10,()=>{d.jobs=[];queue(batch.slice(0,10));for(const j of d.jobs)j.state='صف';tick(d);return d.jobs.every(j=>j.copy.size===4)});
  await measure('logical GiB',1073741824,()=>{let n=0;while(n<2**30)n+=Math.min(policy.chunk,2**30-n);return n===2**30});
  navigate(13);d.versions=data.slice(0,1000).map(f=>f.name);await measure('versions',1000,()=>{draw();return $('right').options.length===1000&&$('view').offsetHeight});
  d.log=data.map(f=>f.name);await measure('history latest 50',d.log.length,()=>{$('view').innerHTML=d.log.slice(0,50).map(s=>box(esc(s))).join('');return $('view').offsetHeight});
  const records=Array.from({length:500000},(_,i)=>({dir:i%4,expired:i%3===0}));
  await measure('archive aggregate',records.length,()=>records.reduce((n,x)=>n+(x.dir===1&&x.expired?1:0),0)===41666);
  return results;
 });
 // Synthetic loopback receiver. Only fixed byte patterns, no filenames or disk writes.
 let offset=0;
 const server=createServer((req,res)=>{
  if(req.method!=='PUT'||req.url!=='/'+offset){res.writeHead(409);return res.end()}
  let size=0;req.on('data',chunk=>{assert.ok(chunk.equals(Buffer.alloc(chunk.length,offset/1048576)));size+=chunk.length});
  req.on('end',()=>{offset+=size;if(offset===37*1048576)res.setHeader('Connection','close');res.end(String(offset))});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const times=[];
  for(let i=0;i<3;i++){
   offset=0;let cursor=0;const start=performance.now();
   async function send(limit){
    while(cursor<limit){
     const result=await fetch('http://127.0.0.1:'+server.address().port+'/'+cursor,{method:'PUT',body:Buffer.alloc(1048576,cursor/1048576)});
     assert.equal(result.status,200);cursor=Number(await result.text());
    }
   }
   await send(37*1048576);const saved=cursor;assert.equal(saved,37*1048576);
   await send(100*1048576);assert.equal(offset,104857600);times.push(+(performance.now()-start).toFixed(2));
  }
  perf.splice(10,0,{task:'loopback resume MiB',n:100,ms:times.sort((a,b)=>a-b)[1],max:times[2]});
 }finally{server.close()}
 console.table(perf);await writeFile(out('performance.json'),JSON.stringify({chrome:browser.version(),perf},null,2));
}finally{await browser.close()}
