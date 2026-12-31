import { normalizeSearchKey, normalizeCodeDigits, createRequestFence } from "./operational-fixtures.mjs";

const $ = id => document.getElementById(id);
const scopeLabel = { A: "الف", B: "ب" };
const records = {
  A: [
    { id: "00072", name: "كتاب\u200Cيادداشت Alpha", quantity: 0, image: "ready", version: 1 },
    { id: "PR-00109", name: "پوشه نمونه با نام طولانی برای آزمون نمایش متن و جدول راست‌به‌چپ", quantity: 12, image: "pending", version: 1 },
    { id: "PR-00210", name: "کاغذ نمونه", quantity: null, image: "missing", version: 2 },
    { id: "PR-00310", name: "جعبه نمونه", quantity: 8, image: "error", version: 1 },
  ],
  B: [
    { id: "PR-00420", name: "دفتر نمونه شعبه ب", quantity: 4, image: "ready", version: 1 },
    { id: "PR-00520", name: "مداد نمونه شعبه ب", quantity: 0, image: "missing", version: 1 },
    { id: "PR-00620", name: "کارت نمونه شعبه ب", quantity: null, image: "error", version: 1 },
  ],
};
const fence = createRequestFence("A");
const draftByScope = new Map();
const emptyDraft = () => ({ title: "", notes: "", selected: null });
let draft = emptyDraft();
const tabs = [$("tab-info"), $("tab-notes")];
let listPage = 1, pickerPage = 1, ascending = null;
const pageSize = 2;
let rowSet = [], pickerSet = [];
let listTicket = null;
let pickerOpener = null;
let pickerSession = 0;
let pickerActive = false;
let writes = 0, ignored = 0, nextRequest = 0;
let pending = new Map();
const hold = { list: false, picker: false };
let failList = false;
const imageStates = new Map();
const format = new Intl.NumberFormat("fa-IR");
const current = () => fence.getScope();
const idKey = value => normalizeSearchKey(normalizeCodeDigits(value));
function matching(scope, query, sort = null) {
  const key = idKey(query);
  const rows = records[scope].filter(row =>
    normalizeSearchKey(row.name).includes(key) || idKey(row.id).includes(key));
  if (sort !== null) rows.sort((a,b) => sort ? a.id.localeCompare(b.id,"en") : b.id.localeCompare(a.id,"en"));
  return rows;
}
function makeButton(text, handler, label) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = text;
  if (label) el.setAttribute("aria-label", label);
  el.addEventListener("click",handler);
  return el;
}
function renderPending() {
  const container = $("pending");
  container.replaceChildren();
  for (const [id, request] of pending) {
    container.append(makeButton("آزادسازی " + request.kind + " #" + id, () => release(id), "آزادسازی درخواست " + id));
  }
  $("sim-status").textContent = "درخواست‌های معوق: " + format.format(pending.size) + " | پاسخ ردشده: " + format.format(ignored);
}
function release(id, fail = false) {
  const item = pending.get(id);
  if (!item) return false;
  pending.delete(id);
  if (fail || item.fail) item.reject(new Error("mock failure"));
  else item.resolve(item.value);
  renderPending();
  return true;
}
function request(kind, value) {
  const shouldFail = kind === "list" && failList;
  if (kind === "list") failList = false;
  if (!hold[kind]) return shouldFail ? Promise.reject(new Error("mock failure")) : Promise.resolve(value);
  hold[kind] = false;
  return new Promise((resolve,reject) => {
    pending.set(++nextRequest, { kind, value, resolve, reject, fail: shouldFail });
    renderPending();
  });
}
function ignoredResponse() { ignored++; renderPending(); }
function setPager(prefix,page,total) {
  const pages = Math.max(1,Math.ceil(total/pageSize));
  $(prefix === "list" ? "prev" : "picker-prev").disabled = page <= 1;
  $(prefix === "list" ? "next" : "picker-next").disabled = page >= pages;
  $(prefix === "list" ? "page-label" : "picker-page").textContent = "صفحه " + format.format(page) + " از " + format.format(pages);
}
function resetPager(prefix) {
  $(prefix === "list" ? "prev" : "picker-prev").disabled = true;
  $(prefix === "list" ? "next" : "picker-next").disabled = true;
  $(prefix === "list" ? "page-label" : "picker-page").textContent = "";
}
const mockSvg = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dbecea"/><rect x="14" y="12" width="36" height="40" rx="4" fill="#327c79"/><path d="M22 22h20M22 30h20M22 38h12" stroke="white" stroke-width="3"/></svg>');
function thumbnail(row) {
  const slot = document.createElement("div");
  slot.className = "thumb";
  slot.dataset.imageId = row.id;
  const state = imageStates.get(current() + ":" + row.id) ?? row.image;
  slot.dataset.state = state;
  function fallback(state,label) {
    slot.dataset.state = state;
    slot.replaceChildren(document.createTextNode(label));
  }
  if (state === "pending") fallback("pending","در حال بارگیری");
  else if (state === "missing") fallback("missing","بدون تصویر");
  else {
    const img = document.createElement("img");
    img.alt = "تصویر آزمایشی " + row.name;
    img.width = 64; img.height = 64;
    img.addEventListener("load",()=>{ slot.dataset.state = "ready"; });
    img.addEventListener("error",()=>fallback("error","خطای تصویر"),{once:true});
    slot.append(img);
    img.src = state === "error" ? "data:image/png;base64,invalid" : mockSvg;
  }
  return slot;
}
function renderRows(rows,ticket) {
  rowSet = rows;
  $("rows").replaceChildren();
  for (const row of rows) {
    const tr = document.createElement("tr");
    tr.dataset.rowId = row.id;
    const imageCell = document.createElement("td");
    imageCell.append(thumbnail(row));
    const nameCell = document.createElement("td");
    nameCell.dir = "auto";
    nameCell.textContent = row.name;
    const codeCell = document.createElement("td");
    const code = document.createElement("bdi");
    code.dir = "ltr"; code.textContent = row.id; codeCell.append(code);
    const quantity = document.createElement("td");
    quantity.textContent = row.quantity === null ? "نامشخص" : format.format(row.quantity);
    if(row.quantity===0){quantity.classList.add("quantity-zero");}
    const action = document.createElement("td");
    const button = makeButton("جزئیات",()=>{
      if (!fence.isCurrent(ticket) || !rowSet.some(r=>r.id===row.id && r.version===row.version)) return;
      $("row-status").textContent = "رکورد " + row.id + " در محیط " + scopeLabel[current()];
      $("row-status").dataset.recordId = row.id;
    },"جزئیات " + row.id);
    button.dataset.rowAction = row.id;
    action.append(button);
    tr.append(imageCell,nameCell,codeCell,quantity,action);
    $("rows").append(tr);
  }
}
function clearRows() {
  rowSet = [];
  $("rows").replaceChildren();
  $("row-status").textContent = "";
  delete $("row-status").dataset.recordId;
}
// Only committed text owns search results. Some keyboards also emit a
// final input after compositionend. Reset the committed value per view.
function bindSearch(input,run) {
  let committed=input.value;
  let composing=false;
  function commit(event) {
    if (composing || event.isComposing || input.value===committed) return;
    committed=input.value;
    run();
  }
  input.addEventListener("input",commit);
  input.addEventListener("compositionstart",()=>{composing=true;});
  input.addEventListener("compositionend",event=>{composing=false;commit(event);});
  return {
    value:()=>committed,
    reset(){composing=false;input.value=committed="";}
  };
}
const directoryQuery=bindSearch($("search"),()=>{listPage=1;loadList();});
const pickerQuery=bindSearch($("picker-search"),()=>{pickerPage=1;loadPicker();});
async function loadList() {
  const ticket = fence.issue("directory");
  listTicket = ticket;
  const all = matching(ticket.scope,directoryQuery.value(),ascending);
  const page = Math.min(listPage,Math.max(1,Math.ceil(all.length/pageSize)));
  clearRows();
  resetPager("list");
  $("list-status").textContent = "در حال دریافت فهرست";
  $("list-status").dataset.state = "loading";
  try {
    const result = await request("list",{rows:all.slice((page-1)*pageSize,page*pageSize),total:all.length,page});
    if (!fence.isCurrent(ticket)) { ignoredResponse(); return; }
    listPage = result.page;
    renderRows(result.rows,ticket);
    setPager("list",listPage,result.total);
    $("list-status").dataset.state = result.total ? "ready" : "empty";
    $("list-status").textContent = result.total ? format.format(result.total) + " کالای ساختگی" : "نتیجه‌ای یافت نشد.";
  } catch {
    if (!fence.isCurrent(ticket)) { ignoredResponse(); return; }
    $("list-status").dataset.state = "error";
    $("list-status").textContent = "بازخوانی ناموفق بود؛ دوباره تلاش کنید.";
  }
}
function setTab(index,focus=false) {
  tabs.forEach((tab,i)=>{
    tab.setAttribute("aria-selected",String(index===i));
    tab.tabIndex=index===i?0:-1;
    $(tab.getAttribute("aria-controls")).hidden=index!==i;
  });
  if (focus) tabs[index].focus();
}
tabs.forEach((tab,i)=>{
  tab.addEventListener("click",()=>setTab(i));
  tab.addEventListener("keydown",event=>{
    const rtl=document.documentElement.dir==="rtl";
    let next;
    if (event.key==="Home") next=0;
    if (event.key==="End") next=tabs.length-1;
    if (event.key==="ArrowLeft") next=(i+(rtl?1:-1)+tabs.length)%tabs.length;
    if (event.key==="ArrowRight") next=(i+(rtl?-1:1)+tabs.length)%tabs.length;
    if (next!==undefined) { event.preventDefault(); setTab(next,true); }
  });
});
function showDraft() {
  $("title").value=draft.title;
  $("notes").value=draft.notes;
  $("selected").value=draft.selected ? draft.selected.name+" ("+draft.selected.id+")" : "";
  $("draft-scope").textContent=scopeLabel[current()];
  clearTitleError();
  $("form-status").textContent="";
}
function clearTitleError() {
  $("title-error").hidden=true;
  $("title").removeAttribute("aria-invalid");
  $("title").removeAttribute("aria-describedby");
}
function clearSubmission(){
  if ($("title-error").hidden) $("form-status").textContent="";
}
$("title").addEventListener("input",()=>{
  draft.title=$("title").value;
  if (draft.title.trim()) clearTitleError();
  clearSubmission();
});
$("notes").addEventListener("input",()=>{ draft.notes=$("notes").value; clearSubmission(); });
$("draft").addEventListener("submit",event=>{
  event.preventDefault();
  if (!draft.title.trim()) {
    setTab(0);
    $("title-error").hidden=false;
    $("title").setAttribute("aria-describedby","title-error");
    $("title").setAttribute("aria-invalid","true");
    $("form-status").textContent="اطلاعات الزامی را تکمیل کنید.";
    $("title").focus();
    return;
  }
  writes++;
  $("form-status").textContent="درخواست آزمایشی دریافت شد؛ بدون ثبت واقعی.";
});
function clearPicker() {
  pickerSet=[];
  $("picker-results").replaceChildren();
  resetPager("picker");
}
async function loadPicker() {
  if (!pickerActive || !$("picker").open) return;
  const session=pickerSession;
  const ticket=fence.issue("picker");
  const all=matching(ticket.scope,pickerQuery.value());
  const page=Math.min(pickerPage,Math.max(1,Math.ceil(all.length/pageSize)));
  clearPicker();
  $("picker-status").textContent="در حال جست‌وجو";
  $("picker-status").dataset.state="loading";
  try {
    const result=await request("picker",{rows:all.slice((page-1)*pageSize,page*pageSize),total:all.length,page});
    if (!pickerActive || !$("picker").open || session!==pickerSession || !fence.isCurrent(ticket)) { ignoredResponse(); return; }
    pickerSet=result.rows;
    pickerPage=result.page;
    setPager("picker",pickerPage,result.total);
    $("picker-status").dataset.state=result.total?"ready":"empty";
    $("picker-status").textContent=result.total?format.format(result.total)+" نتیجه":"نتیجه‌ای یافت نشد.";
    for (const row of pickerSet) {
      const button=makeButton(row.name+" — "+row.id,()=>{
        if (!pickerActive || session!==pickerSession || !fence.isCurrent(ticket) || !pickerSet.some(r=>r.id===row.id&&r.version===row.version)) return;
        draft.selected={id:row.id,name:row.name};
        clearSubmission();
        $("selected").value=row.name+" ("+row.id+")";
        closePicker();
      });
      button.dataset.pickerId=row.id;
      $("picker-results").append(button);
    }
  } catch {
    if (!pickerActive || session!==pickerSession || !fence.isCurrent(ticket)) { ignoredResponse(); return; }
    $("picker-status").dataset.state="error";
    $("picker-status").textContent="جست‌وجو ناموفق بود.";
  }
}
function closePicker(restore=true) {
  if (!pickerActive) return;
  pickerActive=false;
  pickerSession++;
  fence.invalidate("picker");
  clearPicker();
  if ($("picker").open) $("picker").close();
  if (restore && pickerOpener?.isConnected && !pickerOpener.closest("[hidden]")) pickerOpener.focus();
}
$("open-picker").addEventListener("click",()=>{
  if (pickerActive) return;
  pickerOpener=$("open-picker");
  pickerActive=true; pickerSession++; pickerPage=1;
  pickerQuery.reset();
  $("picker").showModal();
  $("picker-search").focus();
  loadPicker();
});
// A nonempty native search input may consume Escape to clear its text.
// Handle the dialog's dismissal contract before that browser default.
$("picker").addEventListener("keydown",event=>{
  if (event.key!=="Escape" || event.isComposing || !pickerActive) return;
  event.preventDefault();
  event.stopPropagation();
  closePicker();
}, { capture:true });
$("picker").addEventListener("cancel",event=>{ event.preventDefault(); closePicker(); });
$("picker").addEventListener("close",()=>{ if (!$("picker").open && pickerActive) closePicker(); });
$("close-picker").addEventListener("click",()=>closePicker());
$("cancel-picker").addEventListener("click",()=>closePicker());
$("picker-prev").addEventListener("click",()=>{pickerPage--;loadPicker();});
$("picker-next").addEventListener("click",()=>{pickerPage++;loadPicker();});
$("scope").addEventListener("change",()=>{
  const next=$("scope").value;
  if (!records[next] || next===current()) return;
  if (pickerActive) closePicker(false);
  draftByScope.set(current(),draft);
  fence.switchScope(next);
  draft=draftByScope.get(next)??emptyDraft();
  $("scope-status").textContent="محیط فعال: "+scopeLabel[next]+"؛ داده‌های ساختگی";
  directoryQuery.reset(); listPage=1;
  setTab(0);
  showDraft();
  loadList();
});
$("refresh").addEventListener("click",loadList);
$("prev").addEventListener("click",()=>{listPage--;loadList();});
$("next").addEventListener("click",()=>{listPage++;loadList();});
$("sort-code").addEventListener("click",()=>{
  ascending=ascending===true?false:true;
  $("code-header").setAttribute("aria-sort",ascending?"ascending":"descending");
  listPage=1; loadList();
});
$("theme").addEventListener("click",()=>{
  const dark=document.documentElement.dataset.theme!=="dark";
  document.documentElement.dataset.theme=dark?"dark":"light";
  $("theme").setAttribute("aria-pressed",String(dark));
  $("theme").textContent=dark?"پوسته روشن":"پوسته تیره";
});
$("direction").addEventListener("click",()=>{
  const ltr=document.documentElement.dir!=="ltr";
  document.documentElement.dir=ltr?"ltr":"rtl";
  $("direction").setAttribute("aria-pressed",String(ltr));
  $("direction").textContent=ltr?"چیدمان RTL":"چیدمان LTR";
});
$("hold-list").addEventListener("click",()=>{hold.list=true;$("sim-status").textContent="درخواست بعدی فهرست معوق می‌شود.";});
$("hold-picker").addEventListener("click",()=>{hold.picker=true;$("sim-status").textContent="درخواست بعدی انتخاب‌گر معوق می‌شود.";});
$("fail-list").addEventListener("click",()=>{failList=true;$("sim-status").textContent="درخواست بعدی فهرست ناموفق می‌شود.";});

// Deterministic mock controls for browser evidence; no server or persistence.
window.operationalLab=Object.freeze({
  holdNext(kind){if(kind!=="list"&&kind!=="picker")throw new Error("unknown resource");hold[kind]=true;},
  pending(){return [...pending].map(([id,item])=>({id,kind:item.kind}));},
  release,
  failNextList(){failList=true;},
  writes:()=>writes,
  ignored:()=>ignored,
  scope:current,
  resolveImage(id){
    if (!listTicket || !fence.isCurrent(listTicket) || !rowSet.some(r=>r.id===id)) return false;
    const row = rowSet.find(r=>r.id===id);
    const slot = [...$("rows").querySelectorAll(".thumb")].find(el=>el.dataset.imageId===id);
    if (!slot) return false;
    imageStates.set(current()+":"+id,"ready");
    slot.replaceWith(thumbnail(row));
    return true;
  },
});
showDraft();
renderPending();
loadList();
document.documentElement.dataset.labReady="true";
