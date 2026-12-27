import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const file=process.argv.includes('--rc')?'rc-contrast.json':process.argv.includes('--paired')?'paired-contrast.json':'contrast-results.json';
const {runs}=JSON.parse(readFileSync(new URL('../docs/product/1.3.0/'+file,import.meta.url)));
function luminance(rgb){
  assert.match(rgb,/^rgb\(\d+, \d+, \d+\)$/);
  return rgb.match(/\d+/g).map(Number).map(c=>c/255)
    .map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4)
    .reduce((sum,c,i)=>sum+c*[0.2126,0.7152,0.0722][i],0);
}
function ratio(fg,bg){
  const [a,b]=[fg,bg].map(luminance).sort((x,y)=>x-y);
  return (b+0.05)/(a+0.05);
}
for (const run of runs){
  const ratios=[];
  for(const rule of run.extra.axe.details){
    for(const node of rule.nodes){
      if(rule.id!=='label-content-name-mismatch' && rule.id!=='color-contrast')continue;
      const {centered,svg,fg,behind}=node.observation;
      assert.ok(centered);
      if(rule.id==='label-content-name-mismatch'){
        assert.ok(node.label && node.accessible.includes(node.label));
        console.log(run.id,node.accessible);
        continue;
      }
      assert.equal(rule.id,'color-contrast');
      assert.deepEqual(node.layers,[]);
      const backgrounds=svg?node.backgroundSample.colors:[node.bg];
      assert.ok(backgrounds.length);
      ratios.push(Math.min(...backgrounds.map(bg=>ratio(fg,bg))));
    }
  }
  if(ratios.length)console.log(run.id,ratios.length,Math.min(...ratios).toFixed(2));
}
