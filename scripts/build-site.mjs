import {mkdir,readFile,writeFile,copyFile,cp} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dest=process.argv[2];
if(!dest)throw new Error('Provide a new destination directory');
const repo=new URL('../',import.meta.url);
const base='https://alinanakar-click2all.github.io/rtl-vibe-ui/';
const pairs=[
 ['index.html','en.html'],
 ['audit.html','audit-en.html'],
 ['extension.html','extension-en.html'],
 ['identity.html','identity-en.html']
];
const descriptions={
 'audit.html':'ممیزی سه گام از یک مسیر کاربر در محصول فارسی یا عربی با گزارش اولویت‌دار، شواهد تصویری و بازآزمایی اصلاحات.',
 'audit-en.html':'Review three steps in one Persian or Arabic user journey. Get prioritized findings, screenshots, acceptance criteria and one retest.',
 'identity.html':'دانلود نشان RTL Vibe UI و آشنایی با رنگ‌های برند، جهت نشان و تایپوگرافی وزیرمتن.',
 'identity-en.html':'Download RTL Vibe UI marks and explore the color palette, clear space and Vazirmatn typography.'
};
const url=file=>base+(file==='index.html'?'':file);
function addMetadata(html,page,pair){
 const english=page===pair[1];
 const title=html.match(/<title>([^<]+)<\/title>/)[1];
 const description=descriptions[page]??html.match(/name="description" content="([^"]+)"/)[1];
 const audit=page.startsWith('audit');
 const image=base+'share/'+(audit?'audit':'home')+'-'+(english?'en':'fa')+'.png';
 const alt=audit?(english?'RTL Audit, three pages and one retest':'ممیزی سه صفحه و یک بازآزمایی'):(english?'RTL Vibe UI for Persian, Arabic and bilingual interfaces':'RTL Vibe UI برای رابط‌های فارسی، عربی و دوزبانه');
 const tags=[
  ...(descriptions[page]?['<meta name="description" content="'+description+'">']:[]),
  '<link rel="canonical" href="'+url(page)+'">',
  ...['fa','en','x-default'].map((lang,i)=>'<link rel="alternate" hreflang="'+lang+'" href="'+url(pair[i===1?1:0])+'">')
 ];
 const og={type:'website',site_name:'RTL Vibe UI',title,description,url:url(page),locale:english?'en_US':'fa_IR','locale:alternate':english?'fa_IR':'en_US',image,'image:width':1200,'image:height':630,'image:alt':alt};
 for(const [key,value] of Object.entries(og))tags.push('<meta property="og:'+key+'" content="'+value+'">');
 for(const [key,value] of Object.entries({card:'summary_large_image',title,description,image,'image:alt':alt}))tags.push('<meta name="twitter:'+key+'" content="'+value+'">');
 return html.replace('</title>','</title>\n'+tags.join('\n'));
}
await mkdir(dest);
execFileSync(process.execPath,[fileURLToPath(new URL('build-audit.mjs',import.meta.url)),join(dest,'audit')]);
for(const pair of pairs)for(const page of pair){
 const content=await readFile(new URL('site/'+page,repo),'utf8');
 const html=content.replaceAll('../skills/rtl-vibe-ui/assets/fonts/','fonts/')
  .replaceAll('../audit/index.html','audit/index.html')
  .replace('../docs/services/rtl-audit/offer.pdf','offer.pdf')
  .replace('../docs/product/1.3.0/rtl-audit-sample.pdf','rtl-audit-sample.pdf')
  .replace('../extension/store/privacy.html','extension-privacy.html')
  .replace('../LICENSE','LICENSE.txt');
 if(html.includes('../'))throw new Error('Reference outside site');
 await writeFile(join(dest,page),addMetadata(html,page,pair));
}
await writeFile(join(dest,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...pairs.flat(),'examples/office-lab.html','examples/calendar-lab.html','examples/archive-lab.html','examples/communication-lab.html','examples/identity-lab.html','examples/report-lab.html','examples/navigation-lab.html','examples/forms-lab.html','examples/dashboard-lab.html','examples/responsive-lab.html','examples/motion-lab.html','examples/operational-lab.html','examples/recovery-lab.html','examples/organization.html','extension-privacy.html','extension-test.html','sales.html','audit/','pro/index.html','pro/pricing.html'].map(file=>'  <url><loc>'+url(file)+'</loc></url>').join('\n')+'\n</urlset>\n');
await mkdir(join(dest,'share'));
for(const kind of ['home','audit','github','square'])for(const lang of ['fa','en']){
 const name=kind+'-'+lang+'.png';
 await copyFile(new URL('site/share/'+name,repo),join(dest,'share',name));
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
await copyFile(new URL('extension/store/privacy.html',repo),join(dest,'extension-privacy.html'));
for(const lang of ['fa','en']){
 const name='extension-'+lang+'.png';
 await copyFile(new URL('site/media/'+name,repo),join(dest,'media',name));
}
const demo=await readFile(new URL('site/extension-test.html',repo),'utf8');
const sales=await readFile(new URL('site/sales.html',repo),'utf8');
await writeFile(join(dest,'sales.html'),sales.replace('../skills/rtl-vibe-ui/assets/fonts/','fonts/').replace('../docs/product/1.3.0/rtl-audit-sample.pdf','rtl-audit-sample.pdf'));
await writeFile(join(dest,'extension-test.html'),demo.replace('../skills/rtl-vibe-ui/assets/fonts/','fonts/'));

const pro=join(dest,'pro');
await mkdir(pro);
for(const file of ['index.html','pricing.html','pricing.js','projects.js','pro.css','dashboard.js','demo.js']){
 await copyFile(new URL('pro/'+file,repo),join(pro,file));
}
for(const file of ['audit/rules.js','extension/visual.js','extension/mark.svg']){
 await copyFile(new URL(file,repo),join(pro,file.split('/')[1]));
}
await cp(join(dest,'fonts'),join(pro,'fonts'),{recursive:true});

// Preserve the packaged labs' relative paths. Only browser assets go live.
await cp(new URL('skills/rtl-vibe-ui/examples/',repo),join(dest,'examples'),{
 recursive:true,filter:path=>!path.endsWith('.md') && !path.endsWith('.json')
});
await cp(join(dest,'fonts'),join(dest,'assets','fonts'),{recursive:true});
