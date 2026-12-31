import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

test('build eight canonical pages with matching preview images and language partners',async t=>{
 const root=await mkdtemp(join(tmpdir(),'rtl-preview-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const output=join(root,'public');
 execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/build-site.mjs',import.meta.url)),output]);
 const base='https://alinanakar-click2all.github.io/rtl-vibe-ui/';
 const xml=await readFile(join(output,'sitemap.xml'),'utf8');
 const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
 assert.equal(new Set(urls).size,28);
 for(const path of ['examples/organization.html','examples/office-lab.html']){
  assert(urls.includes(base+path));
  assert((await readFile(join(output,path),'utf8')).includes('office'));
 }
 assert(urls.includes(base+'sales.html'));
 assert(urls.includes(base+'audit/'));
 for(const f of ['pro/index.html','pro/pricing.html']){
  assert(urls.includes(base+f));
  assert((await readFile(join(output,f),'utf8')).includes('RTL Audit'));
 }
 assert(urls.includes(base+'extension-privacy.html'));
 assert((await readFile(join(output,'pro/index.html'),'utf8')).includes('src="projects.js"'));
 assert((await readFile(join(output,'pro/projects.js'),'utf8')).includes('history.replaceState'));
 assert((await readFile(join(output,'pro/pricing.js'),'utf8')).includes('mailto:'));
 assert(urls.includes(base+'extension-test.html'));
 assert((await readFile(join(output,'extension-test.html'),'utf8')).includes('href="fonts/vazirmatn.css"'));
 assert((await readFile(join(output,'extension-privacy.html'),'utf8')).includes('id="en"'));
 assert((await readFile(join(output,'audit/index.html'),'utf8')).includes('id="feedback"'));
 for(const [fa,en] of [['','en.html'],['audit.html','audit-en.html'],['extension.html','extension-en.html'],['identity.html','identity-en.html']]){
  for(const file of [fa,en]){
   const html=await readFile(join(output,file||'index.html'),'utf8');
   assert(urls.includes(base+file));
   if(file.startsWith('extension')){
    assert(html.includes('href="extension-privacy.html'));
    assert(html.includes('href="extension-test.html"'));
    assert(html.includes('/releases/tag/rtl-audit-v0.3.1-beta.2'));
    assert(html.includes('href="audit/index.html'+(file===en?'?lang=en':'')+'"'));
    assert((await readFile(join(output,'media/extension-'+(file===en?'en':'fa')+'.png'))).length>1000);
   }else if(!file.startsWith('identity'))assert(html.includes('class="pilot" href="audit/index.html'+(file===en?'?lang=en':'')+'"'));
   assert(html.includes('rel="canonical" href="'+base+file+'"'));
   assert(html.includes('property="og:url" content="'+base+file+'"'));
   assert(html.includes('hreflang="fa" href="'+base+fa+'"'));
   assert(html.includes('hreflang="en" href="'+base+en+'"'));
   assert.equal(html.match(/name="description"/g)?.length,1);
   const img='share/'+(file.startsWith('audit')?'audit':'home')+'-'+(file===en?'en':'fa')+'.png';
   for(const tag of ['property="og:image"','name="twitter:image"'])assert(html.includes(tag+' content="'+base+img+'"'));
   const png=await readFile(join(output,img));
   assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  }
 }
});
