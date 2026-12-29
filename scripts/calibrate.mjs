import {readFile,realpath} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import report from '../audit/report.js';
const cases=JSON.parse(readFileSync(new URL('../calibration/cases.json',import.meta.url),'utf8'));
export function evaluate(first,second){
 for(const result of [first,second]){
  if(result?.batch!=='beta-01'||Object.keys(result.ratings??{}).length!==cases.length||
    cases.some(c=>!['P1','P2','P3','NONE','UNKNOWN'].includes(result.ratings[c.id])))throw Error('Missing or invalid beta-01 rating');
 }
 const review=[],out={batch:'beta-01',cases:cases.length,unknown:0,agreement:0,consensus:0,priorityMatches:0,none:0,review};
 for(const {id,rule} of cases){
  const a=first.ratings[id],b=second.ratings[id],model=report.priority(rule);
  if(a==='UNKNOWN'||b==='UNKNOWN')out.unknown++;
  else if(a===b){
   out.agreement++;
   if(a==='NONE')out.none++;
   else{
    out.consensus++;
    if(model===a){out.priorityMatches++;continue}
   }
  }
  review.push({id,model,a,b});
 }
 out.agreementRate=out.cases===out.unknown?null:out.agreement/(out.cases-out.unknown);
 out.priorityMatchRate=out.consensus?out.priorityMatches/out.consensus:null;
 return out;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const files=process.argv.slice(2);
 if(files.length!==2||await realpath(files[0])===await realpath(files[1]))throw Error('Provide two distinct independent responses');
 const ratings=await Promise.all(files.map(async file=>JSON.parse(await readFile(file,'utf8'))));
 console.log(JSON.stringify(evaluate(...ratings),null,2));
}
