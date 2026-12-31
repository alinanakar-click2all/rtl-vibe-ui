// Offline sample XLSX transport. Only the application creates formulas.
async function workbook({title,columns,rows,sums,scope=""},progress=()=>{}){
 const main='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const xml=v=>String(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const {file,finish}=officePackage();
 const enc=new TextEncoder();
 const col=i=>String.fromCharCode(i+66);
 function cell(addr,value,style=0,formula=''){
  const attr='<c r="'+addr+'" s="'+style+'"';
  if(typeof value==='number'){
   if(!Number.isFinite(value)||Math.abs(value)>=1e15)throw Error('precision');
   return attr+'>'+(formula?'<f>'+formula+'</f>':'')+'<v>'+value+'</v></c>';
  }
  return attr+' t="inlineStr"><is><t xml:space="preserve">'+xml(value??'')+'</t></is></c>';
 }
 const groups=[];
 for(let a=0;a<rows.length;a+=100000)groups.push({name:'اقلام'+(rows.length>100000?' '+(groups.length+1):''),start:a,end:Math.min(rows.length,a+100000)});
 if(!groups.length)throw Error('empty');
 const names=['خلاصه',...groups.map(g=>g.name)];
 const paths=names.map((_,i)=>'worksheets/sheet'+(i+1)+'.xml');
 const relations=entries=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+entries.map(([kind,to],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+kind+'" Target="'+to+'"/>').join('')+'</Relationships>';
 await file('_rels/.rels',relations([['officeDocument','xl/workbook.xml']]));
 await file('xl/_rels/workbook.xml.rels',relations([...paths.map(p=>['worksheet',p]),['styles','styles.xml']]));
 await file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+['workbook.xml','styles.xml',...paths].map((p,i)=>'<Override PartName="/xl/'+p+'" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+(i===0?'sheet.main':i===1?'styles':'worksheet')+'+xml"/>').join('')+'</Types>');
 await file('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+names.map((n,i)=>'<sheet name="'+n+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets><definedNames>'+groups.map((g,i)=>'<definedName name="_xlnm.Print_Titles" localSheetId="'+(i+1)+'">\''+g.name+'\'!$1:$5</definedName>').join('')+'</definedNames><calcPr calcMode="autoNoTable" iterate="1" iterateCount="100" iterateDelta="0.001" fullCalcOnLoad="1"/></workbook>');
 await file('xl/styles.xml','<styleSheet xmlns="'+main+'"><fonts count="3">'+[10,14,10].map((s,i)=>'<font>'+(i?'<b/>':'')+'<sz val="'+s+'"/><color rgb="FF233B50"/><name val="Tahoma"/></font>').join('')+'</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+['F2F2F2','D9F0EA'].map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+'</fills><borders count="2"><border/><border><bottom style="thin"><color rgb="FF336B87"/></bottom></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7">'+[0,1,2,0,2,2,0].map((font,i)=>'<xf xfId="0" fontId="'+font+'" numFmtId="'+(i===6?49:[3,4].includes(i)?3:0)+'" fillId="'+(i===2?2:[4,5].includes(i)?3:0)+'" borderId="'+Number(i===1)+'" applyAlignment="1" applyNumberFormat="1"><alignment horizontal="'+(i===2?'center':'right')+'" vertical="center"/></xf>').join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
 const metrics=sums.map(i=>columns[i]);
 for(let k=0;k<names.length;k++){
  const g=groups[k-1],heads=k?columns:['برگه','ردیف‌ها',...metrics];
  const row=(n,body)=>'<row r="'+n+'" ht="'+(n===2?24:14)+'" customHeight="1">'+body+'</row>';
  const last=k?5+g.end-g.start:groups.length+5;
  const parts=['<worksheet xmlns="'+main+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView rightToLeft="1" showGridLines="0" workbookViewId="0">'+(k?'<pane xSplit="2" ySplit="5" topLeftCell="C6" activePane="bottomRight" state="frozen"/>':'')+'</sheetView></sheetViews><cols><col min="1" max="1" width="2.83" customWidth="1"/><col min="2" max="2" width="48" customWidth="1"/><col min="3" max="'+(heads.length+1)+'" width="32" customWidth="1"/></cols><sheetData>',row(2,heads.map((_,i)=>cell(col(i)+2,i?'':title,1)).join('')),row(3,cell('B3',names[k])+cell('C3',scope)),row(5,heads.map((h,i)=>cell(col(i)+5,h,2)).join(''))];
  if(k){
   const totals=columns.map(()=>0);
   let block='';
   for(let j=g.start;j<g.end;j++){
    const n=j-g.start+6;
    block+=row(n,rows[j].map((v,i)=>{if(typeof v==='number')totals[i]+=v;return cell(col(i)+n,v,typeof v==='number'?3:6)}).join(''));
    if((j+1)%2000===0){parts.push(enc.encode(block));block='';await progress(j+1)}
   }
   g.totals=totals;
   parts.push(block,row(last+1,cell('B'+(last+1),'جمع',5)+sums.map(i=>cell(col(i)+(last+1),totals[i],4,'SUM('+col(i)+'6:'+col(i)+last+')')).join('')));
  }else{
   groups.forEach((v,j)=>parts.push(row(j+6,cell('B'+(j+6),v.name)+cell('C'+(j+6),v.end-v.start,3,"COUNTA('"+v.name+"'!B6:B"+(5+v.end-v.start)+")")+sums.map((i,t)=>cell(col(t+2)+(j+6),rows.slice(v.start,v.end).reduce((a,r)=>a+r[i],0),4,"'"+v.name+"'!"+col(i)+(6+v.end-v.start))).join(''))));
  }
  parts.push('</sheetData>'+(k?'<autoFilter ref="B5:'+col(heads.length-1)+last+'"/>':'')+'<pageMargins left="0.25" right="0.25" top="0.25" bottom="0.25" header="0.1" footer="0.1"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>');
  await file('xl/'+paths[k],parts);
 }
 return finish('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
function officePackage(){
 const zip=[],central=[],enc=new TextEncoder();
 let offset=0;
 const crc=Array.from({length:256},(_,x)=>{for(let i=8;i--; )x=x&1?0xedb88320^(x>>>1):x>>>1;return x});
 function bytes(...fields){
  const a=[];
  for(const n of fields)Array.isArray(n)?a.push(n[0],n[0]>>>8,n[0]>>>16,n[0]>>>24):a.push(n,n>>>8);
  return new Uint8Array(a);
 }
 async function file(path,parts){
  const name=enc.encode(path),raw=new Blob(Array.isArray(parts)?parts:[parts]);
  let check=-1;
  for await(const chunk of raw.stream())for(let j=0;j<chunk.length;j++)check=crc[(check^chunk[j])&255]^(check>>>8);
  const compress=typeof CompressionStream!=='undefined'&&raw.size>2048;
  const data=compress?await new Response(raw.stream().pipeThrough(new CompressionStream('deflate-raw'))).blob():raw;
  const fields=[20,0,compress?8:0,0,33,[~check],[data.size],[raw.size],name.length,0];
  const local=bytes([0x04034b50],...fields);
  central.push(bytes([0x02014b50],20,...fields,0,0,0,[0],[offset]),name);
  zip.push(local,name,data);offset+=local.length+name.length+data.size;
 }
 return {file,finish(type){
 const cd=new Blob(central),n=central.length/2;
 return new Blob([...zip,cd,bytes([0x06054b50],0,0,n,n,[cd.size],[offset],0)],{type});
 }};
}
