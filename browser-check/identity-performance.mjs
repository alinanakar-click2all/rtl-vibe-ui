import {chromium} from '@playwright/test';
import {writeFileSync,mkdirSync} from 'node:fs';
const out=new URL('../docs/identity-review/',import.meta.url);
mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage();
 await p.goto(new URL('../skills/rtl-vibe-ui/examples/identity-lab.html',import.meta.url).href);
 await p.evaluate(()=>document.fonts.ready);
 const runs=await p.evaluate(()=>{
  const results=[];
  function bench(name,f){
   f();
   const times=[];
   for(let i=0;i<5;i++){
    const start=performance.now();const ok=f();
    times.push(+(performance.now()-start).toFixed(2));if(!ok)throw Error(name);
   }
   times.sort((a,b)=>a-b);
   results.push({name,median:times[2],max:times[4],times});
  }
  go(6);
  const make=i=>({name:'کاربر یکتا '+i,role:i%3,active:true,rev:1,deny:[],extra:[]});
  users.length=0;for(let i=0;i<1000;i++)users.push(make(i));
  bench('1000 members DOM',()=>{list();return $('list').offsetHeight&&$('list').children.length===1000});
  const all=Array.from({length:100000},(_,i)=>make(i));
  const names=all.slice(0,10000).map(u=>fold(u.name));
  bench('10000 Persian search',()=>names.filter(n=>n.includes(fold('كاربر يكتا ۹۹۹۹'))).length===1);
  function windowed(items,format){
   panel.innerHTML=items.slice(-50).map(i=>'<div class="member">'+format(i)+'</div>').join('');
   return panel.offsetHeight&&panel.children.length===50;
  }
  bench('100000 users 50 visible',()=>windowed(all.filter(u=>u.active),u=>u.name)&&panel.lastChild.textContent.endsWith('99999'));
  const r=Array.from({length:500},(_,i)=>'نقش '+i);
  bench('500 roles',()=>{panel.innerHTML='<select>'+opt(r,0)+'</select>';return panel.offsetHeight&&panel.firstChild.length===500});
  for(const n of [1000,10000]){
   const nodes=Array.from({length:n},(_,i)=>({parent:Math.floor(i/10),id:i}));
   bench(n+' nodes group and open 10',()=>{
    const groups=new Map();
    for(const node of nodes){if(!groups.has(node.parent))groups.set(node.parent,[]);groups.get(node.parent).push(node.id)}
    panel.innerHTML=Array.from(groups,([k,ids])=>'<details '+(k<10?'open':'')+'><summary>گروه '+k+'</summary>'+(k<10?ids.join('، '):'')+'</details>').join('');
    return panel.offsetHeight&&panel.children.length===n/10;
   });
  }
  const sets=Array.from({length:100},(_,i)=>new Set(Array.from({length:500},(_,j)=>j*2+i%2)));
  bench('100 x 1000 matrix',()=>{
   const bits=sets.map(s=>Uint8Array.from({length:1000},(_,i)=>Number(s.has(i))));
   return windowed(bits,row=>row.slice(0,10).join(' '))&&bits.every(row=>row.reduce((a,b)=>a+b)===500);
  });
  bench('1000 effective',()=>users.map(actionsFor).filter(row=>row[14]).length===334);
  for(let i=1000;i<10000;i++)users.push(all[i]);
  bench('10000 impact',()=>impact(1,[...grants[1],14]).length===3333);
  const events=all.map((u,i)=>({name:u.name,id:i}));
  bench('100000 history 50 visible',()=>windowed(events.filter(e=>e.id>=0),e=>e.name+' • رویداد '+e.id)&&panel.lastChild.textContent.endsWith('99999'));
  return results;
 });
 console.log(runs.map(r=>[r.name,r.median,r.max]));
 writeFileSync(new URL('performance.json',out),JSON.stringify({browser:b.version(),unit:'ms',runs},null,2));
}finally{await b.close()}
