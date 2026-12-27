import {mkdir,readFile,copyFile,writeFile,cp} from 'node:fs/promises';
import {join} from 'node:path';
const [source,dest] = process.argv.slice(2);
if(!source||!dest) throw new Error('Provide render folder and new gallery folder');
const {runs}=JSON.parse(await readFile(join(source,'measurements.json'),'utf8'));
const paired=process.argv.includes('--paired');
const repeats=paired?1:3;
const labels=paired?['A · نسخهٔ 1.2.0','B · نسخهٔ 1.3.0-beta.1','C · نسخهٔ 1.3.0-beta.2']:
  ['A · بدون فراخوانی','B · نسخهٔ 1.2.0','C · نسخهٔ 1.3.0-beta.1'];
if(runs.length!==12*repeats || new Set(runs.map(r=>r.id)).size!==runs.length ||
    runs.some(r=>Number(r.id.at(-1))>repeats))throw new Error('Unexpected runs');
await mkdir(dest);
await cp(new URL('../skills/rtl-vibe-ui/assets/fonts',import.meta.url),join(dest,'fonts'),{recursive:true});
for(const run of runs){
  if(!/^[ABC]-V[1-4]-[1-3]$/.test(run.id)||!/^[a-f0-9]{64}$/.test(run.htmlHash))throw new Error('Invalid run');
  for(const w of [320,768,1440]){
    await copyFile(join(source,run.htmlHash+'-'+w+'.png'),join(dest,run.id+'-'+w+'.png'));
  }
}
await writeFile(join(dest,'index.html'),`<!doctype html>
<html lang="fa" dir="rtl">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>RTL Vibe UI | مقایسهٔ خروجی‌ها</title>
<link rel="stylesheet" href="fonts/vazirmatn.css">
<style>
body{font:16px/1.7 Vazirmatn,Tahoma,sans-serif;background:#edf3f2;color:#132e35;margin:3vw}
h1{font-size:clamp(23px,3vw,34px);margin:0}form,section{display:flex;flex-wrap:wrap;gap:14px}
label,figure{flex:1 1 240px}figure{background:white;margin:0;padding:12px;border-top:4px solid #067364}
img{display:block;width:100%;margin:auto}select{font:inherit;width:100%;border:1px solid #607c7b;border-radius:6px;padding:.4em;background:white;color:inherit}
figcaption{padding:10px;font-weight:650}section{margin-top:24px}a{color:#07574b}
</style>
<h1>مقایسهٔ طراحی RTL Vibe UI</h1>
<p>برای دیدن هر تصویر در اندازهٔ اصلی آن را انتخاب کنید. تصاویر فقط نمای اولیه را نشان می‌دهند.</p>
<form>
<label>کار کاربر<select id="task"><option>صف سفارش</option><option>پیگیری عربی</option><option>خواندن خبر</option><option>خرید دوزبانه</option></select></label>
<label ${paired?'hidden':''}>تکرار<select id="repeat"><option>۱</option><option>۲</option><option>۳</option></select></label>
<label>عرض تصویر<select id="width"><option>320</option><option>768</option><option>1440</option></select></label>
</form>
<section aria-live="polite"></section>
<script>
const [task,repeat,width]=document.querySelectorAll('select');
function show(){
 document.querySelector('section').replaceChildren(...${JSON.stringify(labels)}.map(name=>{
 const fig=document.createElement('figure'),cap=document.createElement('figcaption'),link=document.createElement('a'),img=document.createElement('img');
 cap.textContent=name; img.alt=task.value+'، '+name+'، عرض '+width.value;
 const path=name[0]+'-V'+(task.selectedIndex+1)+'-'+(repeat.selectedIndex+1)+'-'+width.value+'.png';
 img.src=path;img.style.maxWidth=width.value+'px';link.href=path;link.target='_blank';link.rel='noopener';
 link.append(img);fig.append(cap,link);return fig;
 }));
}
document.querySelector('form').onchange=show;show();
</script></html>`);
