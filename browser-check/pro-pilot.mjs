import {chromium} from '@playwright/test';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const [site,bundle,output]=process.argv.slice(2);
if(!output)throw Error('Usage: pro-pilot.mjs built-site built-extension fresh-output');
const scan=await readFile(join(bundle,'scan.js'),'utf8');
const version=JSON.parse(await readFile(join(bundle,'manifest.json'),'utf8')).version_name;
assert.match(version,/^[0-9a-z.-]+$/);
const font=await readFile(join(site,'fonts/Vazirmatn.woff2'));
const browser=await chromium.launch({channel:'chromium',headless:true});
try{
 const page=await browser.newPage({serviceWorkers:'block'});
 const base='https://preview.invalid/';
 const allowed=new Set(['extension-test.html','extension.html','extension-en.html','fonts/vazirmatn.css','fonts/Vazirmatn.woff2','wordmark.svg','mark.svg','media/extension-en.png','media/extension-fa.png']);
 await page.route('**/*',route=>{
  const url=route.request().url();
  const file=url.slice(base.length);
  if(!url.startsWith(base)||!allowed.has(file))return route.abort();
  return route.fulfill({path:resolve(site,file)});
 });
 const rows=[];
 for(const width of [320,768,1440]){
  await page.setViewportSize({width,height:800});
  for(const name of ['extension.html','extension-en.html']){
   await page.goto(base+name);
   await page.evaluate(()=>document.fonts.ready);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&Array.from(document.images).every(i=>i.naturalWidth>0)),name+' '+width);
  }
  await page.goto(base+'extension-test.html');
  await page.evaluate(()=>document.fonts.ready);
  for(const state of ['before','after']){
   if(state==='after')await page.getByRole('button').click();
   const result=await page.evaluate(scan);
   const v=result.visual;
   assert.equal(v.width,width);
   const count=rule=>v.groups.find(g=>g.rule===rule)?.count??0;
   rows.push({width,state,score:result.score,staticCount:result.errors+result.warnings,
    contrast:count('contrast'),overflowPx:v.excess,clipped:count('clipped'),unknown:v.skipped});
  }
 }
 console.table(rows);
 for(const r of rows){
  assert.equal(r.contrast,r.state==='before'?1:0);
  assert.equal(r.staticCount,r.state==='before'?1:0);
  assert.equal(r.overflowPx>0,r.width===320&&r.state==='before');
 }
 await mkdir(output);
 await writeFile(join(output,'comparison.json'),JSON.stringify({version,fixture:'extension-test',rows},null,2));
 const html=`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8">
 <style>@font-face{font-family:Vazirmatn;src:url(data:font/woff2;base64,${font.toString('base64')})}
 @page{size:A4;margin:16mm}body{font:16px/1.9 Vazirmatn;color:#103e39;margin:0}
 header{background:#073e39;color:white;padding:22px 26px;border-radius:16px}
 h1{font-size:29px;margin:10px 0}b{color:#bff7d4}h2{font-size:20px;margin-top:25px}
 table{width:100%;border-collapse:collapse;font-size:15px;text-align:center}
 td,th{padding:10px 4px;border-bottom:1px solid #c6dbd5}th{background:#dcece6}tr:nth-child(even){background:#f2faf6}
 footer{margin-top:32px;border-top:2px solid #107e68;padding-top:10px;font-size:13px}</style>
 <header><b dir="ltr">RTL Audit Pro · Pilot</b><h1>بازآزمایی فرم دعوت همکار</h1>نمونهٔ ساختگی · دو حالت، سه عرض و شش بررسی</header>
 <h2>خلاصهٔ نتیجه</h2>
 <p>در عرض ۳۲۰ پیکسل، سرریز افقی از ${rows[0].overflowPx} پیکسل به صفر رسید. در هر سه عرض، هشدار جهت فیلد ایمیل و کنتراست پایین متن راهنما پس از اصلاح تکرار نشدند.</p>
 <table><thead><tr><th>عرض</th><th>حالت</th><th>امتیاز ایستا</th><th>یافتهٔ ایستا</th><th>کنتراست پایین</th><th>سرریز (px)</th></tr></thead><tbody>
 ${rows.map(r=>'<tr><td>'+[r.width,r.state==='before'?'اولیه':'اصلاح‌شده',r.score,r.staticCount,r.contrast,r.overflowPx].join('</td><td>')+'</td></tr>').join('')}</tbody></table>
 <h2>تغییرهای بررسی‌شده</h2>
 <p>جهت فیلد ایمیل چپ‌به‌راست شد. حداقل عرض ثابت متن حذف و رنگ نوشته روی زمینهٔ سفید تیره‌تر شد. برای پذیرش نهایی، ورود ایمیل، حرکت مکان‌نما و بزرگ‌نمایی را در فرم واقعی با صفحه‌کلید بررسی کنید.</p>
 <footer>اجرای محلی در Chromium با ارتفاع ۸۰۰ پیکسل و موتور <bdi>${version}</bdi>. یافته‌های دیداری در امتیاز ایستا لحاظ نمی‌شوند. این گزارش فقط دربارهٔ نمونهٔ تمرینی است و انطباق کامل با معیارهای دسترس‌پذیری را تأیید نمی‌کند.</footer></html>`;
 await page.setContent(html);
 await page.evaluate(()=>document.fonts.ready);
 await page.pdf({path:join(output,'RTL-Audit-Pro.pdf'),printBackground:true,preferCSSPageSize:true});
}finally{await browser.close()}
