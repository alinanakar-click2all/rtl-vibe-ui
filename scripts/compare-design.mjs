import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const load = name => JSON.parse(readFileSync(new URL('../docs/product/1.3.0/' + name,import.meta.url)));
const {runs} = load('comparison-results.json');
const baseline = load('baseline-results.json').runs;
const median = values => {
  const sorted=[...values].sort((a,b)=>a-b);
  const mid=Math.floor(values.length/2);
  return sorted.length%2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2;
};
function observed({id,probe:p}) {
  switch(id.split('-')[1]){
    case 'V1': return p.empty && p.cleared && p.filtered && p.opened && p.restored;
    case 'V2': return p.invalidFocused && p.preview && p.retained;
    case 'V3': return p.before>0 && p.after>p.before;
    case 'V4': return p.unavailable>0 && ['۰','0'].includes(p.before) && ['۱','1'].includes(p.added)
        && p.switched==='1' && p.lang==='en' && p.dir==='ltr' && p.modelVisible;
  }
}
assert.equal(runs.length,36);
for (const group of ['A','B','C']) {
  const rows=runs.filter(r=>r.id.startsWith(group+'-'));
  for (let v=1;v<=4;v++) for(let n=1;n<=3;n++){
    const id=group+'-V'+v+'-'+n;
    const run=rows.find(r=>r.id===id);
    assert.equal(run?.status,'RENDERED',id);
    assert.deepEqual(run.views.map(v=>v.width),[320,768,1440]);
    const original=baseline.find(r=>r.id===(group==='C'?'B':group)+id.slice(1));
    assert.equal(run.cssHash,original.cssHash);
    if(group!=='C') {
      assert.equal(run.htmlHash,original.htmlHash);
      assert.equal(run.inputHash,original.inputHash);
    }
  }
  console.log(group, JSON.stringify({
    medianMs:median(rows.map(r=>r.elapsedMs)),
    medianInputTokens:median(rows.map(r=>r.usage.input_tokens)),
    medianOutputTokens:median(rows.map(r=>r.usage.output_tokens)),
    affectedByOverflow:rows.filter(r=>r.views.some(v=>v.overflowPx)).map(r=>r.id),
    hiddenHeaders:rows.filter(r=>r.views.some(v=>v.scrollers.some(s=>s.hiddenHeaders))).map(r=>r.id),
    errors:rows.filter(r=>r.errors||r.blocked).map(r=>r.id),
    missingTabTarget:rows.filter(r=>r.extra.tabs===null).map(r=>r.id),
    axeFlags:rows.filter(r=>r.extra.axe.violations.length).map(r=>r.id),
    incomplete:rows.filter(r=>r.extra.axe.incomplete.length).length,
    review:rows.filter(r=>!observed(r)).map(r=>r.id)
  }));
}
for (const r of runs) console.log(r.id, r.elapsedMs, r.extra.tabs, observed(r)?'OBSERVED':'REVIEW',r.views[0].bodyFont);
