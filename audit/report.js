'use strict';
const rtlReport=(()=>{
 const policy='static-v1';
 function summarize(report){
  let errors=0,warnings=0,incomplete=false;
  const counts=new Map();
  for(const finding of report.findings){
   const {rule,severity}=finding;
   if(rule==='file-too-large')incomplete=true;
   if(severity==='error')errors++;else warnings++;
   const key=rule+'/'+severity;
   if(!counts.has(key))counts.set(key,{rule,severity,count:0});
   counts.get(key).count++;
  }
  const score=incomplete?null:Math.max(0,100-15*errors-5*warnings);
  return {policy,mode:report.mode,scanned:report.scanned,errors,warnings,score,groups:[...counts.values()]};
 }
 function compare(before,after){
  if(!before)return null;
  if(before.score===null||after.score===null)return {unavailable:'incomplete'};
  if(before.mode!==after.mode||before.scanned!==after.scanned||before.policy!==after.policy)return {unavailable:'scope'};
  const rows=new Map();
  for(const [side,summary] of [['before',before],['after',after]]){
   for(const {rule,severity,count} of summary.groups){
    const key=rule+'/'+severity;
    if(!rows.has(key))rows.set(key,{rule,severity,before:0,after:0});
    rows.get(key)[side]=count;
   }
  }
  return {beforeScore:before.score,afterScore:after.score,delta:after.score-before.score,rows:[...rows.values()].map(row=>({...row,delta:row.after-row.before}))};
 }
 return {summarize,compare};
})();
if(typeof module!=='undefined')module.exports=rtlReport;
