import {spawnSync} from 'node:child_process';
import {appendFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import rules from '../audit/rules.js';
import report from '../audit/report.js';

async function publish(text){
 console.log(text);
 if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,text+'\n','utf8');
}
async function run(){
 const roots=process.argv.slice(2);
 if(!roots.length||roots.some(root=>root.startsWith('-')))throw Error('Provide paths only');
 const scanner=fileURLToPath(new URL('./audit-rtl.mjs',import.meta.url));
 const result=spawnSync(process.execPath,[scanner,...roots,'--check','--json'],{encoding:'utf8',maxBuffer:rules.maxBytes});
 if(result.error||![0,1].includes(result.status))throw Error('Scanner unavailable');
 const s=report.summarize(rules.check(result.stdout));
 const rows=['## RTL Audit · '+s.policy,'',
  '**Score** '+(s.complete?s.score+' / 100':'Unavailable (incomplete coverage)'),
  '',s.scanned+' files · '+s.errors+' errors · '+s.warnings+' warnings','',
  '| Rule | Priority | Count | Points off |','| --- | --- | ---: | ---: |'];
 for(const g of s.groups)rows.push('| '+g.rule+' | '+g.priority+' | '+g.count+' | '+(s.complete?g.deduction:'—')+' |');
 rows.push('','Review priorities are provisional. Static CLI rules only. Warnings are advisory.');
 await publish(rows.join('\n'));
 process.exitCode=!s.complete?2:s.errors?1:0;
}
try{await run()}catch{
 process.exitCode=2;
 await publish('## RTL Audit · Unavailable\n\nCheck inputs, scanner status and the 256 KiB CLI report limit. No score was issued.');
}
