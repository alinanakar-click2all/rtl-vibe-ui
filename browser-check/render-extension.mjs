import {chromium} from '@playwright/test';
import {mkdir,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=new URL('../extension/',import.meta.url);
await mkdir(new URL('icons/',root),{recursive:true});
const svg=await readFile(new URL('mark.svg',root),'utf8');
const browser=await chromium.launch(process.env.CI?{}:{channel:'chrome'});
try{
 const page=await browser.newPage();
 await page.setContent('<style>body{margin:0}svg{display:block;width:100vw}</style>'+svg);
 for(const size of [16,32,48,128]){
  await page.setViewportSize({width:size,height:size});
  await page.screenshot({path:fileURLToPath(new URL('icons/'+size+'.png',root)),omitBackground:true});
 }
}finally{await browser.close()}
