import {chromium} from '@playwright/test';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import report from '../audit/report.js';
import rules from '../audit/rules.js';
const cases=JSON.parse(await readFile(new URL('../calibration/cases.json',import.meta.url),'utf8'));
const browser=await chromium.launch(process.env.CI?{}:{channel:'chrome'});
const temp=await mkdtemp(join(tmpdir(),'rtl-calibration-'));
try{
 const p=await browser.newPage();
 await p.goto(new URL('../audit/index.html',import.meta.url).href);
 for(const {id,mode,source,rule} of cases){
  let result;
  if(mode==='html')result=await p.evaluate(input=>rtlRules.check(input),source);
  else{
   const path=join(temp,id+(source.startsWith('<')?'.html':'.css'));
   await writeFile(path,source);
   const child=spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/audit-rtl.mjs',import.meta.url)),path,'--check','--json'],{encoding:'utf8'});
   assert.equal(child.status,0);
   result=rules.check(child.stdout);
  }
  assert.deepEqual(result.findings.map(f=>f.rule),[rule],id);
  const s=report.summarize(result);
  console.log(id,mode,rule,s.groups[0].priority,s.score);
 }
 await p.goto(pathToFileURL(join(process.argv[2],'review.html')).href);
 await p.evaluate(()=>document.fonts.ready);
 assert(await p.evaluate(()=>[...document.fonts].some(f=>f.family==='Vazirmatn'&&f.status==='loaded')));
 assert.equal(await p.locator('select').count(),10);
 for(const c of cases)await p.selectOption('#'+c.id,'UNKNOWN');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('button')]);
 const data=JSON.parse(await readFile(await dl.path(),'utf8'));
 assert.equal(Object.keys(data.ratings).length,10);
 assert.equal(data.batch,'beta-01');
 console.log('Offline form export verified using synthetic UNKNOWN values');
}finally{await browser.close();await rm(temp,{recursive:true,force:true})}
