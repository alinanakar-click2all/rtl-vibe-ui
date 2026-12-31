import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=new URL('../skills/rtl-vibe-ui/examples/',import.meta.url);
const out=new URL('../docs/report-review/',import.meta.url);
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(new URL('navigation-lab.html',root).href);
 await p.click('#content [data-go=customers]');await p.click('#customer');
 await p.selectOption('#product',{index:1});await p.fill('#amount','۱۲۵۰۰۰');await p.click('#send');await p.click('#approve');await p.click('#exportSale');
 await p.waitForSelector('article .total');
 assert.equal(await p.evaluate(()=>current.rows[0].at(-1)),125000);
 assert.equal(await p.evaluate(()=>current.rows[0][0]),'پارچه');
 await p.selectOption('#branch',{index:1});assert.equal(await p.evaluate(()=>linked),null);
 await p.goto(new URL('report-lab.html',root).href);
 await p.evaluate(()=>document.fonts.ready);
 await p.goto(new URL('forms-lab.html',root).href);
 await p.click('#sample');await p.click('#submit');await p.waitForFunction(()=>document.querySelector('#phase').textContent.includes('بررسی مدیر'));
 await p.selectOption('#role',{index:1});await p.click('#approve');await p.click('#reportDemo');
 await p.click('#sampleInvoice a');
 await p.waitForSelector('article .total');assert.equal(await p.evaluate(()=>current.rows[0].at(-1)),900000);
 await p.goto(new URL('report-lab.html',root).href);await p.evaluate(()=>document.fonts.ready);
 const results=await p.evaluate(async()=>{
  const results=[];
  function check(n,pass){if(!pass)throw Error('case '+n);results.push(n)}
  check(1,document.fonts.check('14px Vazirmatn')&&$('pages').textContent.includes('فاکتور فروش'));
  check(2,$('pages').textContent.includes('دست‌باف'));
  check(3,$('pages').querySelector('bdi').textContent==='FA-00125');
  check(4,fa(125)==='۱۲۵'&&fa('٠١٢٥')==='٠١٢٥'&&fa('00125')==='00125');
  check(5,$('pages').textContent.includes('۱۴۰۵/۰۳/۳۱'));
  check(6,current.rows[0][1]==='000000000000000125');
  const sel=(key,i)=>{$(key).selectedIndex=i;$(key).dispatchEvent(new Event('change',{bubbles:true}))};
  for(const [k,i] of [[7,0],[8,1],[9,3]]){
   sel('size',i);prepare();check(k,$('pages').childElementCount&&$('pages').firstChild.clientWidth>500)
  }
  sel('kind',8);for(const i of [6,7]){sel('size',i);prepare();if(!$('pages').childElementCount)throw Error('slip')}
  check(10,true);
  sel('kind',4);sel('count',1);sel('group',1);prepare();
  check(11,document.querySelectorAll('thead').length===6);
  check(12,[...document.querySelectorAll('tbody')].every(t=>t.rows[0].cells[0].tagName==='TH'&&t.rows[t.rows.length-1].cells[0].tagName==='TD'));
  const old=current.blocks[0][1][0];current.blocks[0][1][0]='طولانی'.repeat(500);prepare();check(13,!$('pages').childElementCount);current.blocks[0][1][0]=old;refresh();prepare();
  check(14,[...document.querySelectorAll('footer')].every((e,i)=>e.textContent.includes(fa(i+1)+' از ۶')));
  check(15,[...document.querySelectorAll('article')].every(a=>a.querySelector('td')));
  check(27,current.rows.length===100&&current.totals.at(-1)===40657000);
  const oldWriter=workbook;let clicks=0;
  HTMLAnchorElement.prototype.click=()=>clicks++;
  let pending=$('excel').onclick();sel('filter',1);await pending;
  check(28,!clicks&&current.rows.length===50);
  for(const key of ['org','branch','year','role']){pending=$('excel').onclick();sel(key,1);await pending}
  sel('kind',7);check(29,!current&&!clicks&&$('excel').disabled&&!$('pages').children.length);
  sel('role',0);pending=$('excel').onclick();$('stop').click();await pending;
  if(clicks)throw Error('cancel');
  workbook=async()=>{throw Error('disk')};await $('excel').onclick();if(!$('notice').textContent.includes('ناموفق'))throw Error('failure');
  workbook=oldWriter;await $('excel').onclick();check(30,clicks===1);
  return results;
 });
 console.log(results);
 await p.reload();await p.waitForSelector('#excel');
 const dl=p.waitForEvent('download');await p.evaluate(()=>{current.rows[0][0]='=1+1';$('excel').click()});
 await (await dl).saveAs(fileURLToPath(new URL('literal.xlsx',out)));
 assert.deepEqual(errors,[]);
}finally{await b.close()}
