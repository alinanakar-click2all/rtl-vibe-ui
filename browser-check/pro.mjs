import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const source=await Promise.all(['audit/rules.js','audit/report.js','extension/visual.js'].map(file=>readFile(new URL('../'+file,import.meta.url),'utf8')));
function inspectDocument(){
 if(document.contentType!=='text/html'||!document.body)throw Error('HTML required');
 const matches=[];
 function record(rule,node){
  let element=node.nodeType===3?node.parentElement:node;
  const path=[];
  while(element){
   if(element.id){path.unshift('#'+element.id);break}
   let index=1;
   for(let p=element.previousElementSibling;p;p=p.previousElementSibling)if(p.localName===element.localName)index++;
   path.unshift(element.localName+':'+index);
   element=element.parentElement;
  }
  matches.push([rule,JSON.stringify(path)]);
 }
 const stat=rtlReport.summarize(rtlRules.fromDocument(document,record));
 const {excess,skipped,width}=rtlVisual.check(document,record);
 return {width,score:stat.score,excess,skipped,matches};
}
const script='(()=>{'+source.join('\n')+'\nreturn ('+inspectDocument.toString()+')();})()';
export function compare(before,after){
 const groups=new Map();
 for(const [side,list] of [[0,before],[1,after]]){
  for(const [rule,path] of list){
   if(!groups.has(rule))groups.set(rule,new Map());
   const nodes=groups.get(rule);
   if(!nodes.has(path))nodes.set(path,[0,0]);
   nodes.get(path)[side]++;
  }
 }
 return [...groups].map(([rule,nodes])=>{
  const result={rule,new:0,same:0,fixed:0};
  for(const [a,b] of nodes.values()){
   const same=Math.min(a,b);
   result.same+=same;result.new+=b-same;result.fixed+=a-same;
  }
  return result;
 });
}
function checkURL(value){
 const url=new URL(value);
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('Use authorized HTTP(S) pages without embedded credentials');
}
export async function collect(browser,before,after,{evidence=false,prepare}={}){
 checkURL(before);checkURL(after);
 const rows=[];
 for(const width of [320,768,1440]){
  const row={width},lists=[],captures=[];
  for(const side of ['before','after']){
   const context=await browser.newContext({viewport:{width,height:800},serviceWorkers:'block',acceptDownloads:false,reducedMotion:'reduce'});
   try{
    const page=await context.newPage();
    page.setDefaultTimeout(20000);
    const response=await page.goto(side==='before'?before:after,{waitUntil:'load'});
    if(!response?.ok())throw Error('Page unavailable at '+width+' '+side);
    checkURL(page.url());
    if(prepare)await prepare(page,side);
    await page.evaluate(()=>Promise.race([document.fonts.ready.then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject(Error('Font timeout')),10000))]));
    const {matches,width:measured,...summary}=await page.evaluate(script);
    if(measured!==width)throw Error('Viewport mismatch');
    lists.push(matches);
    captures.push('data:image/png;base64,'+(await page.screenshot({type:'png'})).toString('base64'));
    row[side]=summary;
   }finally{await context.close()}
  }
  const canvasPage=await browser.newPage();
  try{
   const diff=await canvasPage.evaluate(async({captures,width,evidence})=>{
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=800;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const pixels=[],images=[];
    for(const src of captures){
     const img=new Image();img.src=src;await img.decode();
     ctx.drawImage(img,0,0);
     pixels.push(ctx.getImageData(0,0,width,800).data);
     if(evidence)images.push(canvas.toDataURL('image/jpeg',.8));
    }
    let changed=0;
    const [a,b]=pixels;
    for(let i=0;i<a.length;i+=4){
     if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>24)changed++;
    }
    return {images,percent:Math.round(1000*changed/(width*800))/10};
   },{captures,width,evidence});
   row.pixelChange=diff.percent;
   if(evidence)[row.before.image,row.after.image]=diff.images;
  }finally{await canvasPage.close()}
  row.changes=compare(...lists);rows.push(row);
 }
 return {format:'rtl-pro-1',rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [before,after,out,option]=process.argv.slice(2);
 if(!out||option&&option!=='--evidence')throw Error('Usage: pro.mjs BEFORE_URL AFTER_URL NEW_FOLDER [--evidence]');
 checkURL(before);checkURL(after);
 const browser=await chromium.launch({channel:'chromium'});
 try{
  const result=await collect(browser,before,after,{evidence:option==='--evidence'});
  await mkdir(out);
  await writeFile(join(out,'comparison.json'),JSON.stringify(result));
  console.table(result.rows.map(r=>({width:r.width,before:r.before.score,after:r.after.score,groups:r.changes.length})));
 }finally{await browser.close()}
}
