import {chromium} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const dest=new URL('../site/share/',import.meta.url);
await mkdir(dest,{recursive:true});
const browser=await chromium.launch(process.env.CI?{}:{channel:'chrome'});
try{
 const page=await browser.newPage();
 await page.goto(new URL('../site/identity.html',import.meta.url).href);
 for(const en of [false,true])for(const kind of ['home','audit','square','github']){
  const square=kind==='square',audit=kind==='audit';
  const lang=en?'en':'fa';
  const width=square?1080:kind==='github'?1280:1200;
  const height=square?1080:kind==='github'?640:630;
  const headline=audit?(en?'Find friction.<br>Plan the fix.':'از کشف مانع<br>تا آزمون اصلاح'):(en?'Right to left,<br>from the first line.':'طراحی راست‌به‌چپ،<br>از اولین خط کد');
  const label=audit?'RTL AUDIT   /   STANDARD':'OPEN SOURCE   /   CODEX';
  const line=audit?(en?'3 pages   ·   1 retest':'۳ صفحه   ·   یک بازآزمایی'):(en?'Persian   ·   Arabic   ·   Bilingual':'فارسی   ·   عربی   ·   دوزبانه');
  await page.setViewportSize({width,height});
  await page.setContent(`<!doctype html><html lang="${lang}" dir="${en?'ltr':'rtl'}">
  <link rel="stylesheet" href="../skills/rtl-vibe-ui/assets/fonts/vazirmatn.css">
  <style>
  *{box-sizing:border-box}
  body{margin:0;background:#fcfbf6;color:#112f30;font-family:Vazirmatn}
  main{position:absolute;inset:0;padding:5.6vw 6vw;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between}
  img{width:24vw}
  aside{position:absolute;inset-block:0;inset-inline-end:0;width:38%;overflow:hidden;background:radial-gradient(#ffffff25 1.4px,transparent 1.6px) 0 0/24px 24px,#073e39}
  svg{position:absolute;width:100%;height:100%;inset:0}
  h1{font-size:${en?'6.05':'5.95'}vw;line-height:${en?1.13:1.42};letter-spacing:-.03em;font-weight:900;margin:1.2vw 0 0}
  h1::first-line{color:#006954}
  small{color:#006954;font:700 1.55vw monospace;letter-spacing:.12em;white-space:pre}
  footer{font-size:2.4vw;font-weight:600;white-space:pre}
  @media(aspect-ratio:1/1){aside{inset-block:auto 0;width:100%;height:33%}main{bottom:33%;padding:6vw 8vw}img{width:35vw}h1{font-size:9vw}small{font-size:2.2vw}footer{font-size:3.7vw}}
  </style>
  <aside><svg viewBox="${square?'-230 12 925 286':'0 0 456 630'}" preserveAspectRatio="xMidYMid slice">
  <g transform="translate(0 ${square?-160:0})">
  <path d="M470 39H300L24 315l276 276h170L194 315Z" fill="#bff7d4"/>
  <path d="M422 149 256 315l166 166h112L368 315l166-166Z" fill="#fcfbf6"/>
  <path d="M640 96 421 315l219 219M150 80-85 315l235 235" stroke="#55af91" stroke-width="2" fill="none"/>
  </g></svg></aside>
  <main><img src="wordmark.svg" alt="RTL Vibe UI">
  <div><small dir="ltr">${label}</small><h1>${headline}</h1></div>
  <footer>${line}</footer></main></html>`);
  await page.evaluate(async()=>{await document.fonts.ready;await document.images[0].decode()});
  assert(await page.evaluate(()=>[...document.fonts].some(f=>f.status==='loaded')&&document.querySelector('h1').getBoundingClientRect().width<innerWidth*(innerHeight===innerWidth?.85:.56)));
  await page.screenshot({path:fileURLToPath(new URL(kind+'-'+lang+'.png',dest))});
 }
}finally{await browser.close()}
