'use strict';
const rtlReport=(()=>{
 const policy='impact-v2';
 const weights={P1:16,P2:8,P3:4};
 const priorities=new Map([
  ['html-missing-dir','P1'],['html-direction-review','P1'],['positive-tabindex','P1'],['bidi-override','P1'],
  ['input-direction-review','P2'],['html-missing-lang','P2'],['table-headers','P2'],
  ['css-physical-property','P3'],['css-physical-value','P3'],['tailwind-physical-class','P3']
 ]);
 const priority=rule=>priorities.get(rule)??'N/A';
 const order=(a,b)=>priority(a.rule).localeCompare(priority(b.rule),'en')||a.rule.localeCompare(b.rule,'en');
 function summarize(report){
  let errors=0,warnings=0,incomplete=!Number.isSafeInteger(report.scanned)||report.scanned<1;
  const counts=new Map();
  for(const finding of report.findings){
   const {rule,severity}=finding;
   if(!priorities.has(rule))incomplete=true;
   if(severity==='error')errors++;else warnings++;
   const key=rule+'/'+severity;
   if(!counts.has(key))counts.set(key,{rule,severity,count:0});
   counts.get(key).count++;
  }
  const groups=[...counts.values()].sort(order);
  let penalty=0;
  for(const g of groups){
   g.priority=priority(g.rule);
   g.weight=weights[g.priority]??0;
   g.deduction=g.weight*(1+Math.min(g.count-1,2)/2);
   penalty+=g.deduction;
  }
  const score=incomplete?null:Math.max(0,100-penalty);
  return {policy,mode:report.mode,scanned:report.scanned,errors,warnings,score,groups,penalty,complete:!incomplete};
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
 return {summarize,compare,priority,order};
})();
if(typeof module!=='undefined')module.exports=rtlReport;
