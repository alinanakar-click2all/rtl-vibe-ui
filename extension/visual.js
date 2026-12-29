'use strict';
const rtlVisual=(()=>{
 const guide={
  contrast:['کنتراست پایین متن','حداقل نسبت برای متن عادی ۴٫۵ و درشت ۳ است.','Low text contrast','Check for 4.5:1 or 3:1 for large text.'],
  overflow:['سرریز افقی سند','عرض ثابت و حاشیه‌ها را در هر دو جهت بررسی کنید.','Horizontal page overflow','Check fixed widths and margins in both directions.'],
  clipped:['برش کنترل تعاملی','بخش پنهان را در عرض فعلی و با بزرگ‌نمایی بررسی کنید.','Clipped control','Check hidden portions at this width and when zoomed.'],
  viewport:['تنظیم عرض موبایل','عرض نمای موبایل را با width=device-width بررسی کنید.','Mobile viewport','Review the viewport setting for width=device-width.']
 };
 function color(value){
  const m=/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(value);
  return m?[+m[1],+m[2],+m[3],Number(m[4]??1)]:null;
 }
 function blend(front,back){
  return back.map((v,i)=>front[i]*front[3]+v*(1-front[3]));
 }
 function luminance(rgb){
  return rgb.reduce((sum,c,i)=>{
   const v=c/255;
   return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  },0);
 }
 function ratio(fg,bg){
  const a=luminance(blend(fg,bg)),b=luminance(bg);
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 }
 function threshold(size,weight){return size>=24||(size>=56/3&&weight>=700)?3:4.5}
 function check(doc,match){
  const root=doc.documentElement,width=root.clientWidth,height=root.clientHeight;
  const excess=Math.max(0,(doc.scrollingElement||root).scrollWidth-width);
  const counts=new Map(),cache=new WeakMap();
  const add=(rule,el)=>{
   counts.set(rule,(counts.get(rule)||0)+1);
   match(rule,el);
  };
  if(!/width\s*=\s*device-width\b/i.test(doc.querySelector('meta[name="viewport" i]')?.content||''))add('viewport',root);
  function context(el){
   if(cache.has(el))return cache.get(el);
   const p=el.parentElement?cache.get(el.parentElement):{bg:[255,255,255],visible:true};
   const s=getComputedStyle(el),rect=el.getBoundingClientRect();
   const visible=p.visible&&s.display!=='none'&&Number(s.opacity)>0&&s.contentVisibility!=='hidden';
   const layer=color(s.backgroundColor);
   const complex=p.complex||s.opacity!=='1'||s.filter!=='none'||s.mixBlendMode!=='normal'||s.backdropFilter!=='none';
   const bg=!complex&&layer&&s.backgroundImage==='none'&&(layer[3]===1||p.bg)?
    blend(layer,p.bg||[255,255,255]):null;
   const box=el!==root&&el!==doc.body;
   const clip=box&&['hidden','clip'].includes(s.overflowX);
   const info={visible,complex,bg,rect,s,local:p.local||(box&&s.overflowX!=='visible'),
    left:Math.max(p.left??-Infinity,clip?rect.left:-Infinity),
    right:Math.min(p.right??Infinity,clip?rect.right:Infinity)};
   cache.set(el,info);
   return info;
  }
  let checked=0,skipped=0;
  const origin=-(doc.scrollingElement||root).scrollLeft;
  if(doc.body.parentElement!==root)throw Error('Unsupported document');
  context(root);
  for(const el of doc.querySelectorAll('body,body *')){
   const {visible,bg,rect,s}=context(el);
   if(!visible||s.visibility!=='visible'||!rect.width||!rect.height)continue;
   const parent=context(el.parentElement);
   if(excess>1&&!parent.local&&(rect.left<origin-1||rect.right>origin+width+1))add('overflow',el);
   if(el.matches('button,input,select,textarea,a[href],[role="button"]')&&
      (rect.left<parent.left-1||rect.right>parent.right+1||
       (['hidden','clip'].includes(s.overflowX)&&el.scrollWidth>el.clientWidth+1)))add('clipped',el);
   if(el.closest('script,style,noscript,textarea,select,option')||
      !Array.from(el.childNodes).some(n=>n.nodeType===3&&n.data.trim()))continue;
   const fg=color(s.webkitTextFillColor||s.color);
   if(!fg||!bg||s.textShadow!=='none'||!fg[3]){skipped++;continue}
   checked++;
   if(ratio(fg,bg)<threshold(parseFloat(s.fontSize),Number(s.fontWeight)))add('contrast',el);
  }
  if(excess>1&&!counts.has('overflow'))add('overflow',root);
  return {width,height,excess,checked,skipped,groups:Array.from(counts,([rule,count])=>({rule,count}))};
 }
 return {guide,check,threshold,ratio,color};
})();
if(typeof module!=='undefined')module.exports=rtlVisual;
