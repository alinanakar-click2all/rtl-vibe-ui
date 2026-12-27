import {test,expect} from "@playwright/test";
import {readFileSync,mkdirSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const here=dirname(fileURLToPath(import.meta.url));
const root=resolve(here,"../../skills/rtl-vibe-ui/examples");
const origin="http://rtl-vibe-recovery.test";
const allowed=new Map([
  ["/assets/fonts/vazirmatn.css","../assets/fonts/vazirmatn.css"],
  ["/assets/fonts/Vazirmatn.woff2","../assets/fonts/Vazirmatn.woff2"],
  ["/","recovery-lab.html"],...["operational-lab.css","recovery-lab.css","recovery-lab.mjs","recovery-fixtures.mjs","persian-date-fixture.mjs","operational-fixtures.mjs"].map(n=>["/"+n,n])
]);
async function open(page,width=1440){
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.setViewportSize({width,height:900});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.route("**/*",route=>{
    const url=new URL(route.request().url()),name=url.origin===origin&&allowed.get(url.pathname);
    if(!name)return route.abort();
    if(name.endsWith(".woff2"))return route.fulfill({contentType:"font/woff2",body:readFileSync(join(root,name))});
    const type=name.endsWith(".html")?"text/html":name.endsWith(".css")?"text/css":"text/javascript";
    return route.fulfill({contentType:type+"; charset=utf-8",body:readFileSync(join(root,name))});
  });
  await page.goto(origin+"/");
  await expect(page.locator("html")).toHaveAttribute("data-lab-ready","true");
  return errors;
}
async function screenshot(page,name){
  const dir=resolve(here,"../artifacts");mkdirSync(dir,{recursive:true});
  await page.screenshot({path:join(dir,"operational-lab-recovery-"+name+".png"),fullPage:true,animations:"disabled"});
}
const state=(page,id)=>page.locator(id);
test("OP-03 Persian calendar keyboard, leap day, month invalidation and date-only commit",async({page})=>{
  const errors=await open(page,400);
  await page.locator("#open-calendar").click();
  await expect(page.locator("[data-day='1']")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("[data-day='2']")).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.locator("[data-day='30']")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#apply-date")).toBeEnabled();
  await page.locator("#next-month").click();
  await expect(page.locator("#apply-date")).toBeDisabled();
  await expect(page.locator("[data-day='31']")).toBeVisible();
  await page.locator("#prev-month").click();
  await page.locator("[data-day='30']").click();
  await screenshot(page,"calendar-400");
  await page.locator("#apply-date").click();
  await expect(page.locator("#date-value")).toHaveValue("1399/12/30");
  expect(await page.evaluate(()=>window.recoveryLab.date())).toEqual({kind:"date-only",calendar:"persian",year:1399,month:12,day:30});
  await expect(page.locator("#open-calendar")).toBeFocused();
  await page.locator("#open-calendar").click();
  await page.locator("#next-month").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#calendar")).toBeHidden();
  await expect(page.locator("#date-value")).toHaveValue("1399/12/30");
  expect(errors).toEqual([]);
});
test("OP-05 mock offline retry: immutable body, one effect and separate completion",async({page})=>{
  await open(page);
  await page.locator("#save-local").click();
  const entry=page.locator(".command");
  await expect(entry).toHaveAttribute("data-state","saved-local");
  await entry.getByRole("button",{name:"قرار دادن در صف"}).click();
  await page.locator("#network").click();
  await entry.getByRole("button",{name:"ارسال فرضی"}).click();
  await expect(entry).toHaveAttribute("data-state","queued");
  expect(await page.evaluate(()=>window.recoveryLab.counts())).toEqual({attempts:0,effects:0});
  await page.locator("#network").click();
  await page.locator("#lose-reply").check();
  await entry.getByRole("button",{name:"ارسال فرضی"}).click();
  await expect(entry).toHaveAttribute("data-state","uncertain");
  const original=await page.evaluate(()=>window.recoveryLab.commands()[0]);
  await page.locator("#command-note").fill("تغییر متن");
  await entry.getByRole("button",{name:"تلاش مجدد"}).click();
  await expect(entry).toHaveAttribute("data-state","accepted");
  const retry=await page.evaluate(()=>window.recoveryLab.commands()[0]);
  expect(retry.id).toBe(original.id);expect(retry.bodyJson).toBe(original.bodyJson);
  expect(await page.evaluate(()=>window.recoveryLab.counts())).toEqual({attempts:2,effects:1});
  await entry.getByRole("button",{name:"اعلام تکمیل آزمایشی"}).click();
  await expect(entry).toHaveAttribute("data-state","domain-complete");
  await page.locator("#scope").selectOption("B");
  await expect(entry).toHaveCount(0);
  await page.locator("#scope").selectOption("A");
  await expect(entry).toHaveAttribute("data-state","domain-complete");
});
test("evidence selection, removal, cancel, scope and focus stay local",async({page})=>{
  await open(page,400);
  await page.locator("#open-evidence").click();
  const options=page.locator("#evidence-options");
  await options.locator('[data-photo-id="1"] button').click();
  await options.locator('[data-photo-id="2"] button').click();
  await options.locator('[data-photo-id="1"] button').click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#evidence-dialog")).toBeHidden();
  await expect(page.locator("#open-evidence")).toBeFocused();
  await expect(page.locator("#attached img")).toHaveCount(0);
  await page.locator("#open-evidence").click();
  await expect(options.locator('[data-photo-id="2"] button')).toHaveAttribute("aria-pressed","false");
  await options.locator('[data-photo-id="2"] button').click();
  await page.locator("#apply-evidence").click();
  await expect(page.locator("#attached [data-photo-id='2']")).toHaveCount(1);
  await page.locator("#scope").selectOption("B");
  await expect(page.locator("#attached img")).toHaveCount(0);
  await page.locator("#scope").selectOption("A");
  await expect(page.locator("#attached img")).toHaveCount(1);
});
test("OP-06 stale report after period change and close/reopen; export uses current snapshot",async({page})=>{
  await open(page);
  await page.locator("#hold-report").click();
  await page.locator("#open-report").click();
  await expect(page.locator("#report-status")).toHaveAttribute("data-state","loading");
  await expect(page.locator("#export-report")).toBeDisabled();
  const pending=await page.evaluate(()=>window.recoveryLab.pending()[0]);
  await page.locator("#report-period").selectOption("P2");
  await expect(page.locator("#report-status")).toHaveAttribute("data-state","ready");
  await expect(page.locator("#report-result")).toContainText("۱۲");
  await page.evaluate(id=>window.recoveryLab.releaseReport(id),pending);
  await expect.poll(()=>page.evaluate(()=>window.recoveryLab.ignored())).toBe(1);
  await expect(page.locator("#report-result")).toContainText("۱۲");
  const download=page.waitForEvent("download");
  await page.locator("#export-report").click();
  const file=await download;
  expect(file.suggestedFilename()).toBe("fictional-report-P2.csv");
  const path=await file.path();
  expect(readFileSync(path,"utf8")).toContain("A,P2,count,مقدار ثبت‌شده,12");
  await page.keyboard.press("Escape");
  await page.locator("#hold-report").click();
  await page.locator("#open-report").click();
  await expect(page.locator("#report-status")).toHaveAttribute("data-state","loading");
  const old=await page.evaluate(()=>window.recoveryLab.pending()[0]);
  await page.keyboard.press("Escape");
  await page.locator("#scope").selectOption("B");
  await page.locator("#period").selectOption("P1");
  await page.locator("#open-report").click();
  await expect(page.locator("#report-result")).toContainText("۰");
  await expect(page.locator("#report-result")).toContainText("نامشخص");
  await page.evaluate(id=>window.recoveryLab.releaseReport(id),old);
  await expect.poll(()=>page.evaluate(()=>window.recoveryLab.ignored())).toBe(2);
  await expect(page.locator("#report-context")).toContainText("B");
  await expect(page.locator("#report-result")).toContainText("۰");
  await page.locator("#report-period").selectOption("empty");
  await expect(page.locator("#report-status")).toHaveAttribute("data-state","empty");
  await expect(page.locator("#export-report")).toBeDisabled();
});
test("OP-06 report failure keeps export disabled; retry recovers",async({page})=>{
  await open(page);
  await page.locator("#fail-report").click();
  await page.locator("#open-report").click();
  await expect(page.locator("#report-status")).toHaveAttribute("data-state","error");
  await expect(page.locator("#export-report")).toBeDisabled();
  await page.locator("#refresh-report").click();
  await expect(page.locator("#report-status")).toHaveAttribute("data-state","ready");
  await expect(page.locator("#export-report")).toBeEnabled();
});
test("OP-04 guarded decision requires expanded detail and role; cancel has zero writes",async({page})=>{
  await open(page);
  await expect(page.locator("#review-confirm")).toBeDisabled();
  await page.locator("#review-details summary").focus();
  await page.keyboard.press("Enter");
  await page.locator("#review-ready").check();
  await expect(page.locator("#review-confirm")).toBeEnabled();
  await page.locator("#review-role").selectOption("viewer");
  await expect(page.locator("#review-confirm")).toBeDisabled();
  await page.locator("#review-role").selectOption("reviewer");
  await page.locator("#review-confirm").click();
  await page.locator("#cancel-review").click();
  expect(await page.evaluate(()=>window.recoveryLab.reviewWrites())).toBe(0);
  await expect(page.locator("#review-confirm")).toBeFocused();
  await page.locator("#review-confirm").click();
  await page.locator("#apply-review").click();
  expect(await page.evaluate(()=>window.recoveryLab.reviewWrites())).toBe(1);
  await expect(page.locator("#review-confirm")).toBeDisabled();
});
for(const width of [320,1440])test("recovery fixture responsive and theme "+width,async({page})=>{
  const errors=await open(page,width);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)).toBe(true);
  await page.locator("#theme").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await page.locator("#open-calendar").click();
  expect(await page.locator("#calendar").evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.keyboard.press("Escape");
  await screenshot(page,"dark-"+width);
  expect(errors).toEqual([]);
});

test("audit: scope-owned review cannot repeat after switching away and back",async({page})=>{
  const errors=await open(page);
  async function approve(){
    await page.locator("#review-details summary").click();
    await page.locator("#review-ready").check();
    await page.locator("#review-confirm").click();
    await page.locator("#apply-review").click();
  }
  await approve();
  await expect(page.locator("#review-details summary")).toBeFocused();
  await page.locator("#scope").selectOption("B");
  await approve();
  await page.locator("#scope").selectOption("A");
  await page.locator("#review-details summary").click();
  await page.locator("#review-ready").check();
  await expect(page.locator("#review-confirm")).toBeDisabled();
  expect(await page.evaluate(()=>window.recoveryLab.reviewWrites())).toBe(2);
  expect(errors).toEqual([]);
});
test("audit: detached queue actions are inert and replacement focus is retained",async({page})=>{
  const errors=await open(page);
  await page.locator("#save-local").click();
  const entry=page.locator(".command");
  await page.evaluate(()=>{window.oldQueueButton=document.querySelector(".command button");});
  await entry.getByRole("button",{name:"قرار دادن در صف"}).click();
  await expect(entry.getByRole("button",{name:"ارسال فرضی"})).toBeFocused();
  await page.evaluate(()=>window.oldQueueButton.click());
  await expect(entry).toHaveAttribute("data-state","queued");
  await page.evaluate(()=>{window.oldQueueButton=document.querySelector(".command button");});
  await page.locator("#scope").selectOption("B");
  await page.evaluate(()=>window.oldQueueButton.click());
  await expect(entry).toHaveCount(0);
  await page.locator("#scope").selectOption("A");
  await page.evaluate(()=>window.oldQueueButton.click());
  expect(await page.evaluate(()=>window.recoveryLab.counts())).toEqual({attempts:0,effects:0});
  await entry.getByRole("button",{name:"ارسال فرضی"}).click();
  await expect(entry.getByRole("button",{name:"اعلام تکمیل آزمایشی"})).toBeFocused();
  await entry.getByRole("button",{name:"اعلام تکمیل آزمایشی"}).click();
  await expect(entry).toBeFocused();
  expect(errors).toEqual([]);
});
test("audit: calendar keyboard crosses year and scoped date and command drafts are isolated",async({page})=>{
  const errors=await open(page);
  await page.locator("#open-calendar").click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("[data-day='1']")).toBeFocused();
  await expect(page.locator("#apply-date")).toBeDisabled();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-day='30']")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.locator("#apply-date").click();
  await page.locator("#command-note").fill("پیش‌نویس الف");
  await page.locator("#scope").selectOption("B");
  await expect(page.locator("#date-value")).toHaveValue("");
  await expect(page.locator("#command-note")).toHaveValue("درخواست نمونه");
  await page.locator("#command-note").fill("پیش‌نویس ب");
  await page.locator("#scope").selectOption("A");
  await expect(page.locator("#date-value")).toHaveValue("1399/12/30");
  await expect(page.locator("#command-note")).toHaveValue("پیش‌نویس الف");
  expect(errors).toEqual([]);
});

test("polish: calendar at 320px and disabled contrast in both themes",async({page})=>{
  const errors=await open(page,320);
  const contrast=async locator=>locator.evaluate(el=>{
    const css=getComputedStyle(el);
    const luminance=color=>{
      const rgb=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{const s=v/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;});
      return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    };
    const a=luminance(css.color),b=luminance(css.backgroundColor);
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  });
  for(const theme of ["light","dark"]){
    if(theme==="dark")await page.locator("#theme").click();
    await page.locator("#open-calendar").click();
    const dialog=page.locator("#calendar");
    expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    const day=page.locator("[data-day='1']");
    expect((await day.boundingBox()).height).toBeGreaterThanOrEqual(40);
    await expect(page.locator("#apply-date")).toBeDisabled();
    expect(await contrast(page.locator("#apply-date"))).toBeGreaterThanOrEqual(4.5);
    await screenshot(page,"calendar-320-"+theme);
    await page.keyboard.press("Escape");
  }
  expect(errors).toEqual([]);
});
