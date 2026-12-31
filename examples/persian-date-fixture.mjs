// Restricted educational Persian date-only adapter, backed by Intl/ICU.
// UTC is used only as a stable calendar conversion coordinate, not as the
// stored value of a date-only field or the application's operational zone.
const fmt = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  timeZone:"UTC", year:"numeric", month:"numeric", day:"numeric",
});
if (fmt.resolvedOptions().calendar !== "persian") throw new Error("Persian calendar unavailable");
const dayMs=86400000;
const cache=new Map();
export function persianParts(date) {
  const values=Object.fromEntries(fmt.formatToParts(date).filter(p=>["year","month","day"].includes(p.type)).map(p=>[p.type,Number(p.value)]));
  return values;
}
function yearIndex(year) {
  if(!Number.isInteger(year)||year<1390||year>1420) throw new RangeError("Demo year outside 1390–1420");
  if(cache.has(year))return cache.get(year);
  const index=new Map();
  // Search a bounded Gregorian interval covering this demo's Persian year.
  for(let t=Date.UTC(year+621,1,1);t<Date.UTC(year+622,4,1);t+=dayMs) {
    const p=persianParts(new Date(t));
    if(p.year===year)index.set(p.month+"/"+p.day,t);
  }
  if(!index.has("1/1")||!index.has("12/29"))throw new Error("Calendar conversion incomplete");
  cache.set(year,index);
  return index;
}
export function monthLength(year,month) {
  if(!Number.isInteger(month)||month<1||month>12)throw new RangeError("Invalid month");
  const index=yearIndex(year);
  let length=0;
  while(index.has(month+"/"+(length+1)))length++;
  if(length<29||length>31)throw new Error("Calendar conversion incomplete");
  return length;
}
export function dateOnly(year,month,day) {
  if(!Number.isInteger(day)||day<1||day>monthLength(year,month))throw new RangeError("Invalid Persian date");
  return Object.freeze({kind:"date-only",calendar:"persian",year,month,day});
}
export function shiftMonth(year,month,delta) {
  monthLength(year,month);
  if(!Number.isInteger(delta))throw new TypeError("Month delta must be integral");
  const n=year*12+month-1+delta;
  const y=Math.floor(n/12),m=n-y*12+1;
  monthLength(y,m);
  return {year:y,month:m};
}
export function weekday(year,month,day) {
  dateOnly(year,month,day);
  return new Date(yearIndex(year).get(month+"/"+day)).getUTCDay();
}
export function operationalDay(iso,zone) {
  if(typeof iso!=="string"||!/(Z|[+-]\d\d:\d\d)$/.test(iso))throw new TypeError("Explicit instant required");
  if(typeof zone!=="string"||!zone)throw new TypeError("Explicit zone required");
  const date=new Date(iso);
  if(!Number.isFinite(date.getTime()))throw new RangeError("Invalid instant");
  const formatter=new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn",{
    timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"
  });
  const p=Object.fromEntries(formatter.formatToParts(date).filter(v=>["year","month","day"].includes(v.type)).map(v=>[v.type,v.value]));
  return p.year+"-"+p.month+"-"+p.day;
}
