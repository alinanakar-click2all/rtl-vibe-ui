import {dateOnly,monthLength,shiftMonth,weekday} from "./persian-date-fixture.mjs";
import {createMockReceiver,createMockQueue} from "./recovery-fixtures.mjs";
import {createRequestFence} from "./operational-fixtures.mjs";
const $=id=>document.getElementById(id);
const fmt=new Intl.NumberFormat("fa-IR");
const months=["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
const scope=()=>$("scope").value;
function button(label,fn,attrs={}) {
  const b=document.createElement("button");b.type="button";b.textContent=label;
  for(const [k,v] of Object.entries(attrs))b.setAttribute(k,v);
  b.addEventListener("click",fn);return b;
}
function close(id,opener){const d=$(id);if(d.open)d.close();$(opener).focus();}
function dialog(id,opener,cancel){
  const d=$(id);
  d.addEventListener("cancel",e=>{e.preventDefault();cancel();});
  d.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.isComposing){e.preventDefault();e.stopPropagation();cancel();}},{capture:true});
}
let savedDate=null,selected=null,year=1399,month=12,dayFocus=1;
const datesByScope=new Map(),notesByScope=new Map();
let previousScope=scope();
function renderCalendar(){
  const length=monthLength(year,month);
  $("month-label").textContent=months[month-1]+" "+fmt.format(year).replace(/٬/g,"");
  $("prev-month").disabled=year===1390&&month===1;
  $("next-month").disabled=year===1420&&month===12;
  const offset=(weekday(year,month,1)+1)%7;
  const tbody=$("days");tbody.replaceChildren();
  dayFocus=Math.max(1,Math.min(length,dayFocus));
  for(let i=0;i<Math.ceil((offset+length)/7)*7;i++){
    if(i%7===0)tbody.append(document.createElement("tr"));
    const cell=document.createElement("td"),day=i-offset+1;
    if(day>=1&&day<=length){
      const b=button(fmt.format(day),()=>{
        selected=dateOnly(year,month,day);dayFocus=day;renderCalendar();
        $("days").querySelector('[data-day="'+day+'"]').focus();
      },{"data-day":day,"aria-label":fmt.format(day)+" "+months[month-1],"aria-pressed":String(selected?.year===year&&selected?.month===month&&selected?.day===day),tabindex:day===dayFocus?"0":"-1"});
      b.addEventListener("keydown",e=>{
        let next=day;
        if(e.key==="ArrowLeft")next+=1;
        else if(e.key==="ArrowRight")next-=1;
        else if(e.key==="ArrowDown")next+=7;
        else if(e.key==="ArrowUp")next-=7;
        else if(e.key==="Home")next=1;
        else if(e.key==="End")next=length;
        else return;
        e.preventDefault();
        if(next<1||next>length){
          const delta=next<1?-1:1;
          if((delta<0&&year===1390&&month===1)||(delta>0&&year===1420&&month===12))return;
          const target=shiftMonth(year,month,delta);
          const targetLength=monthLength(target.year,target.month);
          const targetDay=delta<0?targetLength+next:next-length;
          year=target.year;month=target.month;selected=null;dayFocus=targetDay;
          $("calendar-status").textContent="ماه تغییر کرد؛ روز را دوباره انتخاب کنید.";
          renderCalendar();$("days").querySelector('[data-day="'+dayFocus+'"]').focus();return;
        }
        dayFocus=next;
        for(const x of tbody.querySelectorAll("button"))x.tabIndex=Number(x.dataset.day)===next?0:-1;
        tbody.querySelector('[data-day="'+next+'"]').focus();
      });
      cell.append(b);
    }
    tbody.lastElementChild.append(cell);
  }
  $("apply-date").disabled=!selected;
}
function moveMonth(delta){
  const next=shiftMonth(year,month,delta);
  year=next.year;month=next.month;selected=null;dayFocus=1;
  $("calendar-status").textContent="ماه تغییر کرد؛ روز را دوباره انتخاب کنید.";
  renderCalendar();
}
function cancelDate(){selected=null;close("calendar","open-calendar");}
$("open-calendar").addEventListener("click",()=>{
  year=savedDate?.year??1399;month=savedDate?.month??12;
  selected=savedDate;dayFocus=savedDate?.day??1;
  $("calendar-status").textContent="";renderCalendar();$("calendar").showModal();
  $("days").querySelector('[data-day="'+dayFocus+'"]').focus();
});
$("prev-month").addEventListener("click",()=>moveMonth(-1));
$("next-month").addEventListener("click",()=>moveMonth(1));
$("apply-date").addEventListener("click",()=>{
  if(!selected)return;savedDate=selected;
  $("date-value").value=[savedDate.year,savedDate.month,savedDate.day].map((n,i)=>String(n).padStart(i?2:4,"0")).join("/");
  $("date-status").textContent="تاریخ مستقل از منطقه زمانی ذخیره شد.";
  close("calendar","open-calendar");
});
$("clear-date").addEventListener("click",()=>{savedDate=null;$("date-value").value="";$("date-status").textContent="تاریخ پاک شد.";});
$("close-calendar").addEventListener("click",cancelDate);
$("cancel-calendar").addEventListener("click",cancelDate);
dialog("calendar","open-calendar",cancelDate);

const receiver=createMockReceiver(),queue=createMockQueue(receiver);
let online=true,queueGeneration=0;
const stateNames={"saved-local":"ذخیره در حافظه","queued":"در صف","uncertain":"نتیجه نامطمئن","accepted":"پذیرفته‌شده توسط دریافت‌کننده فرضی","domain-complete":"تکمیل آزمایشی","failed":"ناموفق"};
function renderQueue(){
  const parent=$("commands"),generation=++queueGeneration,owner=scope();
  const focused=document.activeElement?.closest("[data-command-id]");
  const focusId=focused&&parent.contains(focused)?focused.dataset.commandId:null;
  parent.replaceChildren();
  for(const e of queue.list(owner)){
    const item=document.createElement("div");item.className="command";item.dataset.commandId=e.id;item.dataset.state=e.state;item.tabIndex=-1;
    const valid=()=>generation===queueGeneration&&owner===scope()&&item.isConnected;
    const title=document.createElement("p");title.textContent=JSON.parse(e.bodyJson).note;
    const status=document.createElement("p");status.textContent=stateNames[e.state];
    item.append(title,status);
    if(e.state==="saved-local")item.append(button("قرار دادن در صف",()=>{if(!valid())return;queue.enqueue(e.id,owner);renderQueue();}));
    if(["queued","uncertain","failed"].includes(e.state))item.append(button(e.state==="uncertain"?"تلاش مجدد":"ارسال فرضی",()=>{
      if(!valid())return;
      const loseReply=$("lose-reply").checked;
      const result=queue.send(e.id,owner,{online,loseReply});
      if(online)$("lose-reply").checked=false;
      $("queue-status").textContent=online?stateNames[result]:"آفلاین فرضی؛ فرمان در صف باقی ماند.";
      renderQueue();
    }));
    if(e.state==="accepted")item.append(button("اعلام تکمیل آزمایشی",()=>{if(!valid())return;queue.complete(e.id,owner);renderQueue();}));
    parent.append(item);
  }
  if(focusId){const replacement=[...parent.children].find(el=>el.dataset.commandId===focusId);(replacement?.querySelector("button")??replacement??$("scope")).focus();}
  const counts=receiver.counts();$("counts").textContent="کل دریافت‌های فرضی: "+fmt.format(counts.attempts)+" | اثر یکتا: "+fmt.format(counts.effects);
}
$("save-local").addEventListener("click",()=>{if(!$("command-note").value.trim())return;queue.add(scope(),{note:$("command-note").value});renderQueue();});
$("network").addEventListener("click",()=>{
  online=!online;$("network").setAttribute("aria-pressed",String(!online));
  $("network").textContent=online?"قطع اتصال فرضی":"وصل اتصال فرضی";
  $("network-status").textContent=online?"اتصال فرضی برقرار است.":"اتصال فرضی قطع است.";
});

const photoNames=["تصویر نمونه الف","تصویر نمونه ب","تصویر نمونه ج"];
const pictures=photoNames.map((name,i)=>({id:String(i+1),name,src:"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="84" height="64"><rect width="84" height="64" fill="'+["#c3dcd9","#f0dcc1","#d5d9ee"][i]+'"/><circle cx="42" cy="32" r="15" fill="#586b76"/></svg>')}));
const evidenceByScope=new Map();
let staged=new Set(),evidenceOwner=null;
function photoCard(photo,actions){
  const el=document.createElement("div");el.className="evidence-item";el.dataset.photoId=photo.id;
  const img=document.createElement("img");img.src=photo.src;img.alt=photo.name;img.width=84;img.height=64;
  el.append(img,...actions);return el;
}
function renderAttached(){
  $("attached").replaceChildren(...pictures.filter(p=>evidenceByScope.get(scope())?.has(p.id)).map(p=>photoCard(p,[])));
}
function renderEvidence(){
  $("evidence-options").replaceChildren(...pictures.map(p=>photoCard(p,[button(staged.has(p.id)?"حذف "+p.name:"انتخاب "+p.name,()=>{
    if(staged.has(p.id))staged.delete(p.id);else staged.add(p.id);
    renderEvidence();$("evidence-options").querySelector('[data-photo-id="'+p.id+'"] button').focus();
  },{"aria-pressed":String(staged.has(p.id))})])));
  $("evidence-feedback").textContent=fmt.format(staged.size)+" تصویر انتخاب شده است.";
}
function cancelEvidence(){staged.clear();evidenceOwner=null;close("evidence-dialog","open-evidence");}
$("open-evidence").addEventListener("click",()=>{evidenceOwner=scope();staged=new Set(evidenceByScope.get(scope())??[]);renderEvidence();$("evidence-dialog").showModal();});
$("apply-evidence").addEventListener("click",()=>{
  if(evidenceOwner!==scope()){cancelEvidence();return;}
  evidenceByScope.set(scope(),new Set(staged));renderAttached();
  $("evidence-status").textContent="انتخاب در حافظه تأیید شد؛ بدون ارسال فایل.";
  cancelEvidence();
});
$("close-evidence").addEventListener("click",cancelEvidence);
$("cancel-evidence").addEventListener("click",cancelEvidence);
dialog("evidence-dialog","open-evidence",cancelEvidence);

const reportFence=createRequestFence(scope());
let held=false,failed=false,reportSerial=0,reportCurrent=null,ignored=0;
const waiting=new Map();
const periodInside=$("period").cloneNode(true);periodInside.id="report-period";
const periodLabel=document.createElement("label");periodLabel.htmlFor=periodInside.id;periodLabel.textContent="دوره پیش‌نمایش";
$("report-context").after(periodLabel,periodInside);
const pendingInside=document.createElement("div");pendingInside.className="pending";$("report-status").after(pendingInside);
function renderPending(){
  for(const parent of [$("report-pending"),pendingInside]){
    parent.replaceChildren(...[...waiting.keys()].map(id=>button("آزادسازی گزارش "+id,()=>releaseReport(id),{"data-report-release":id})));
  }
}
function releaseReport(id){
  const item=waiting.get(id);if(!item)return false;
  waiting.delete(id);renderPending();item.finish();return true;
}
function reportResponse(value){
  const fail=failed;failed=false;
  if(!held)return fail?Promise.reject(new Error("mock error")):Promise.resolve(value);
  held=false;return new Promise((resolve,reject)=>{
    waiting.set(++reportSerial,{finish:()=>fail?reject(new Error("mock error")):resolve(value)});renderPending();
  });
}
function clearReport(state,text){
  reportCurrent=null;$("report-result").replaceChildren();$("export-report").disabled=true;
  $("report-status").dataset.state=state;$("report-status").textContent=text;
}
async function loadReport(){
  if(!$("report-dialog").open)return;
  const ticket=reportFence.issue("report"),period=periodInside.value;
  $("report-context").textContent="محیط "+ticket.scope+" | "+periodInside.selectedOptions[0].textContent+" | واحد: عدد";
  clearReport("loading","در حال تولید گزارش");
  const values=period==="empty"?[]:[{label:"مقدار ثبت‌شده",value:period==="P1"?0:12},{label:"مقدار نامشخص",value:null}];
  try{
    const rows=await reportResponse(values);
    if(!reportFence.isCurrent(ticket)||!$("report-dialog").open){ignored++;return;}
    if(!rows.length){clearReport("empty","رکوردی برای این دوره وجود ندارد.");return;}
    const table=document.createElement("table");
    const cap=document.createElement("caption");cap.textContent="نتیجه ساختگی؛ واحد عدد";table.append(cap);
    const head=table.createTHead().insertRow();
    for(const text of ["شاخص","مقدار"]){const th=document.createElement("th");th.scope="col";th.textContent=text;head.append(th);}
    const body=table.createTBody();
    for(const row of rows){const tr=body.insertRow();tr.insertCell().textContent=row.label;tr.insertCell().textContent=row.value===null?"نامشخص":fmt.format(row.value);}
    $("report-result").append(table);
    reportCurrent={ticket,period,rows};$("report-status").dataset.state="ready";$("report-status").textContent="گزارش آماده است.";$("export-report").disabled=false;
  }catch{
    if(!reportFence.isCurrent(ticket)||!$("report-dialog").open){ignored++;return;}
    clearReport("error","خطای آزمایشی؛ بازخوانی کنید.");
  }
}
function cancelReport(){reportFence.invalidate("report");clearReport("closed","");close("report-dialog","open-report");}
$("open-report").addEventListener("click",()=>{periodInside.value=$("period").value;$("report-dialog").showModal();loadReport();});
$("period").addEventListener("change",()=>{reportFence.invalidate("report");clearReport("closed","");});
periodInside.addEventListener("change",()=>{$("period").value=periodInside.value;loadReport();});
$("hold-report").addEventListener("click",()=>{held=true;$("report-outer").textContent="درخواست بعدی معوق می‌شود.";});
$("fail-report").addEventListener("click",()=>{failed=true;$("report-outer").textContent="درخواست بعدی ناموفق می‌شود.";});
$("refresh-report").addEventListener("click",loadReport);
$("close-report").addEventListener("click",cancelReport);
$("cancel-report").addEventListener("click",cancelReport);
dialog("report-dialog","open-report",cancelReport);
$("export-report").addEventListener("click",()=>{
  const r=reportCurrent;if(!r||!reportFence.isCurrent(r.ticket)||!$("report-dialog").open)return;
  // Fixed fixture labels and values only; not a general CSV injection-safe exporter.
  const text="scope,period,unit,label,value\n"+r.rows.map(x=>[r.ticket.scope,r.period,"count",x.label,x.value??""].join(",")).join("\n");
  const url=URL.createObjectURL(new Blob([text],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="fictional-report-"+r.period+".csv";a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  $("report-status").textContent="خروجی آزمایشی درخواست شد.";
});

let reviewWrites=0,reviewOwner=null;
const reviewedScopes=new Set();
const reviewDone=()=>reviewedScopes.has(scope());
function canReview(){return $("review-role").value==="reviewer"&&$("review-details").open&&$("review-ready").checked&&!reviewDone();}
function renderReview(){
  $("review-confirm").disabled=!canReview();
  $("review-reason").textContent=reviewDone()?"تصمیم آزمایشی ثبت شده است.":$("review-role").value!=="reviewer"?"نقش فرضی مجاز نیست.":!$("review-details").open?"ابتدا جزئیات را باز کنید.":!$("review-ready").checked?"پیش‌نیاز بررسی مدرک تکمیل نشده است.":"آماده تأیید صریح.";
}
for(const [id,event] of [["review-role","change"],["review-details","toggle"],["review-ready","change"]])$(id).addEventListener(event,renderReview);
function cancelReview(){reviewOwner=null;close("review-dialog","review-confirm");}
$("review-confirm").addEventListener("click",()=>{if(canReview()){reviewOwner=scope();$("review-dialog").showModal();}});
$("cancel-review").addEventListener("click",cancelReview);
dialog("review-dialog","review-confirm",cancelReview);
$("apply-review").addEventListener("click",()=>{if(canReview()&&reviewOwner===scope()){reviewWrites++;reviewedScopes.add(scope());cancelReview();renderReview();$("review-details").querySelector("summary").focus();$("review-status").textContent="تأیید فرضی انجام شد.";}else cancelReview();});
$("scope").addEventListener("change",()=>{
  if(previousScope===scope())return;
  datesByScope.set(previousScope,savedDate);notesByScope.set(previousScope,$("command-note").value);
  if($("calendar").open)cancelDate();
  savedDate=datesByScope.get(scope())??null;
  $("date-value").value=savedDate?[savedDate.year,savedDate.month,savedDate.day].map((n,i)=>String(n).padStart(i?2:4,"0")).join("/"):"";
  $("date-status").textContent="";$("command-note").value=notesByScope.get(scope())??"درخواست نمونه";
  previousScope=scope();
  if($("report-dialog").open)cancelReport();
  reportFence.switchScope(scope());clearReport("closed","");
  if($("evidence-dialog").open)cancelEvidence();
  if($("review-dialog").open)cancelReview();
  $("queue-status").textContent="";$("evidence-status").textContent="";
  $("review-ready").checked=false;$("review-details").open=false;$("review-status").textContent="";
  renderQueue();renderAttached();renderReview();
});
$("theme").addEventListener("click",()=>{
  const dark=document.documentElement.dataset.theme!=="dark";document.documentElement.dataset.theme=dark?"dark":"light";
  $("theme").setAttribute("aria-pressed",String(dark));$("theme").textContent=dark?"پوسته روشن":"پوسته تیره";
});
window.recoveryLab=Object.freeze({
  date:()=>savedDate,commands:()=>queue.list(scope()),counts:receiver.counts,
  pending:()=>[...waiting.keys()],releaseReport,ignored:()=>ignored,
  reviewWrites:()=>reviewWrites
});
renderQueue();renderAttached();renderReview();document.documentElement.dataset.labReady="true";
