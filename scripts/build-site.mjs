import {mkdir,readFile,writeFile,copyFile,cp} from 'node:fs/promises';
import {join} from 'node:path';
const dest=process.argv[2];
if(!dest)throw new Error('Provide a new destination directory');
const repo=new URL('../',import.meta.url);
await mkdir(dest);
for(const page of ['index.html','en.html','audit.html','audit-en.html','identity.html','identity-en.html']){
 const content=await readFile(new URL('site/'+page,repo),'utf8');
 const html=content.replaceAll('../skills/rtl-vibe-ui/assets/fonts/','fonts/')
  .replace('../docs/services/rtl-audit/offer.pdf','offer.pdf')
  .replace('../docs/product/1.3.0/rtl-audit-sample.pdf','rtl-audit-sample.pdf')
  .replace('../LICENSE','LICENSE.txt');
 if(html.includes('../'))throw new Error('Reference outside site');
 await writeFile(join(dest,page),html);
}
for(const file of ['app.js','style.css','mark.svg','mark-mono.svg','wordmark.svg']){
 await copyFile(new URL('site/'+file,repo),join(dest,file));
}
await cp(new URL('skills/rtl-vibe-ui/assets/fonts',repo),join(dest,'fonts'),{recursive:true});
await copyFile(new URL('LICENSE',repo),join(dest,'LICENSE.txt'));
for(const path of ['docs/services/rtl-audit/offer.pdf','docs/product/1.3.0/rtl-audit-sample.pdf']){
 await copyFile(new URL(path,repo),join(dest,path.split('/').at(-1)));
}
await mkdir(join(dest,'media'));
for(const scenario of [1,2,3,4])for(const version of ['stable','rc'])for(const width of [320,768,1440]){
 const name='v'+scenario+'-'+version+'-'+width+'.png';
 await copyFile(new URL('site/media/'+name,repo),join(dest,'media',name));
}
