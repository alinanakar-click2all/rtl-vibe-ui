import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {join} from 'node:path';
const out=process.argv[2];
if(!out)throw Error('Provide a fresh output directory');
const repo=new URL('../',import.meta.url);
await mkdir(out);
await mkdir(join(out,'fonts'));
await mkdir(join(out,'icons'));
for(const size of [16,32,48,128])await copyFile(new URL('extension/icons/'+size+'.png',repo),join(out,'icons',size+'.png'));
for(const name of ['manifest.json','popup.css','popup.html','popup.js','visual.js','README.md'])await copyFile(new URL('extension/'+name,repo),join(out,name));
for(const file of ['OFL.txt','Vazirmatn.woff2','vazirmatn.css'])await copyFile(new URL('skills/rtl-vibe-ui/assets/fonts/'+file,repo),join(out,'fonts',file));
await copyFile(new URL('LICENSE',repo),join(out,'LICENSE.txt'));
await copyFile(new URL('audit/rules.js',repo),join(out,'rules.js'));
const parts=await Promise.all(['rules.js','report.js'].map(file=>readFile(new URL('audit/'+file,repo),'utf8')));
const script=['(()=>{',...parts,await readFile(new URL('extension/visual.js',repo),'utf8'),
 "if(!/^https?:$/.test(location.protocol)||document.contentType!=='text/html'||!document.body)return null;",
 await readFile(new URL('extension/locator.js',repo),'utf8'),'return startLocator();','})()'].join('\n');
await writeFile(join(out,'scan.js'),script);
