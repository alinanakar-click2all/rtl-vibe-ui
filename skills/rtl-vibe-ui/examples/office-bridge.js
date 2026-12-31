// Synthetic office projection. No user text or credentials cross the channel.
(()=>{
 const key=new URLSearchParams(location.search).get('ravand');
 if(!/^[a-f0-9-]{36}$/.test(key)||typeof BroadcastChannel==='undefined')return;
 const port=new BroadcastChannel('ravand-'+key),lab=location.pathname.split('/').pop();
 let last=0,panel;
 port.onmessage=({data:x})=>{
  if(!Number.isInteger(x?.stage)||x.stage<=last||x.stage>30)return;
  if(lab==='dashboard-lab.html'){
   if(!panel){panel=document.createElement('p');panel.setAttribute('role','status');document.querySelector('main').prepend(panel)}
   panel.textContent='روند • خرید آزمایشی • '+x.stage+' از ۳۰ • '+(x.stage===30?'مختومه':'فعال');
  }else{
   if(scope()!=='0-0')return;
   if(lab==='communication-lab.html'){
    if(!can())return;
    if(last<11&&x.stage>=11)receive([event('office-'+key,'بررسی خرید ۰۰۱۲۵ • روند',1,3,{admin:true})]);
    if($('list'))feed();
   }
   if(lab==='calendar-lab.html'){
    if(!can())return;
    if(last<21&&x.stage>=21&&x.committee===true){
     const n=addWork(db().p,base,2),slot=slots(db().p,db().events,n,[0,1],60)[0];
     if(slot&&reserve(db(),slot)){db().events.at(-1).title='کمیتهٔ خرید • روند';if(scene===1||scene===4)draw()}
    }
   }
   if(lab==='archive-lab.html'){
    if(!manager())return;
    if(last<29&&x.stage>=29){
     const id=save(new File(['رونوشت آزمایشی سفارش ۰۰۱۲۵'],'سفارش-'+key.slice(0,6)+'.txt',{type:'text/plain'}));
     find(id).private=true;find(id).type=11;if($('results'))feed();
    }
   }
  }
  last=x.stage;
 };
 port.postMessage('ready');
})();
