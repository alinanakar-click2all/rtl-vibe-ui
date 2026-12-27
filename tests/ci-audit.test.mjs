import {spawnSync} from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('../scripts/ci-audit.mjs',import.meta.url));
test('CI emits aggregate findings only and fails closed on errors or missing coverage',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'audit-ci-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const file=join(dir,'private-file.html'),dest=join(dir,'summary.md');
 const run=arg=>spawnSync(process.execPath,[script,arg],{encoding:'utf8',env:{...process.env,GITHUB_STEP_SUMMARY:dest}});
 assert.equal(run('--fix').status,2);
 assert.equal(run(file).status,2);
 for(const [html,code,score] of [
  ['<html lang="fa" dir="rtl"></html>',0,100],
  ['<html lang="fa"><body>private-value</body></html>',1,84],
  ['<html lang="fa" dir="rtl"><input type="email" value="private-value"></html>',0,92]
 ]){
  await writeFile(file,html);
  const output=run(file);
  assert.equal(output.status,code);
  assert.match(output.stdout,new RegExp(score+' / 100'));
  assert.equal(await readFile(file,'utf8'),html);
 }
 await writeFile(file,' '.repeat(5*1024*1024+1));
 assert.equal(run(file).status,2);
 const text=await readFile(dest,'utf8');
 assert.match(text,/incomplete coverage/);
 assert.match(text,/html-missing-dir \| P1/);
 assert.doesNotMatch(text,/private-file|private-value|audit-ci-/);
});
