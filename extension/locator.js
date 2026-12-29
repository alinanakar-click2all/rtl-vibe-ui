// Bundled in the isolated execution world, never in the page's main world.
function startLocator(){
 const key='__rtlAuditLocationV1';
 globalThis[key]?.dispose();
 const matches=new Map();
 const match=(rule,node)=>{
  if(!matches.has(rule))matches.set(rule,[]);
  matches.get(rule).push(new WeakRef(node));
 };
 const report=rtlRules.fromDocument(document,match);
 const visual=rtlVisual.check(document,match);
 let clear=()=>{};
 function dispose(){
  clear();
  matches.clear();
  clearTimeout(expire);
  window.removeEventListener('pagehide',dispose);
  delete globalThis[key];
 }
 function show(rule,index){
  clear();
  if(!rule)return 'cleared';
  const node=matches.get(rule)?.[index]?.deref();
  if(!node?.isConnected||node.ownerDocument!==document)return 'stale';
  const whole=node===document.documentElement;
  const text=node.nodeType===Node.TEXT_NODE;
  const el=text?node.parentElement:node;
  const range=text?document.createRange():null;
  if(range)range.selectNodeContents(node);
  const bounds=()=>whole?{left:6,top:6,width:innerWidth-12,height:innerHeight-12}:(range||el).getBoundingClientRect();
  const rect=bounds();
  if(!rect.width||!rect.height||getComputedStyle(el).visibility!=='visible')return 'hidden';
  if(!whole)el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  const box=document.createElement('div');
  box.setAttribute('aria-hidden','true');
  box.setAttribute('data-rtl-audit-marker','');
  box.style.cssText='all:initial!important;position:fixed!important;box-sizing:border-box!important;pointer-events:none!important;z-index:2147483647!important;border:3px solid #073e39!important;outline:3px solid #ffb34e!important;box-shadow:inset 0 0 0 2px #fff!important;border-radius:6px!important;';
  let frame,timer;
  const keydown=event=>{if(event.key==='Escape')clear()};
  clear=()=>{
   clearTimeout(timer);
   cancelAnimationFrame(frame);
   document.removeEventListener('keydown',keydown,true);
   box.remove();
   clear=()=>{};
  };
  function position(){
   if(!node.isConnected||!box.isConnected){clear();return}
   const r=bounds();
   for(const prop of ['left','top','width','height']){
    const value=r[prop]+(whole?0:['left','top'].includes(prop)?-3:6)+'px';
    if(box.style[prop]!==value)box.style.setProperty(prop,value,'important');
   }
   frame=requestAnimationFrame(position);
  }
  document.documentElement.append(box);
  document.addEventListener('keydown',keydown,true);
  timer=setTimeout(clear,6000);
  position();
  return whole?'document':'shown';
 }
 const expire=setTimeout(dispose,120000);
 globalThis[key]={show,dispose};
 window.addEventListener('pagehide',dispose,{once:true});
 return {...rtlReport.summarize(report),visual};
}
