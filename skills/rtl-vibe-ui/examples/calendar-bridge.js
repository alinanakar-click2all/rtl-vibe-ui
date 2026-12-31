// Opt-in local fixture only. Exchange a phase number and a boolean, never user data.
(()=>{
 const key=new URLSearchParams(location.search).get('gah');
 if(!/^[a-f0-9-]{36}$/.test(key)||typeof BroadcastChannel==='undefined')return;
 const port=new BroadcastChannel('gahyar-'+key),lab=location.pathname.split('/').pop();
 let last=0,panel;
 port.onmessage=({data:x})=>{
  if(!Number.isInteger(x?.step)||x.step<1||x.step>25||typeof x.done!=='boolean'||x.step<last)return;
  if(lab==='communication-lab.html'){
   if(scope()!=='0-0'||!can())return;
   if(last<12&&x.step>=12)receive([event('gah-'+key,'دعوت کمیتهٔ خرید • گاهیار',2,3,{admin:true})]);
   if(last<22&&x.step>=22)receive([event('task-'+key,'مصوبهٔ خرید به وظیفه تبدیل شد',2,3,{admin:true})]);
   if($('list'))feed();
  }else if(lab==='archive-lab.html'){
   if(scope()!=='0-0'||!manager())return;
   if(last<25&&x.step===25){
    const id=save(new File(['نمونهٔ محلی کمیتهٔ خرید • مصوبه ثبت شد'],'مصوبه-'+key.slice(0,6)+'.txt',{type:'text/plain'}));
    find(id).private=true;find(id).type=14;if($('results'))feed();
   }
  }else{
   if(!panel){panel=document.createElement('p');panel.setAttribute('role','status');document.querySelector('main')?.prepend(panel)}
   panel.textContent='گاهیار • خرید آزمایشی • مرحله '+x.step+' از ۲۵ • '+(x.done?'تکمیل شد':'در جریان');
  }
  last=x.step;
 };
 port.postMessage('ready');
})();
