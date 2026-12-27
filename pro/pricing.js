'use strict';
const form=document.querySelector('form'),preview=document.getElementById('preview');
const inbox='ali.nanakar@gmail.com';
const channel=document.getElementById('channel');
if(!inbox)channel.querySelector('[value=mail]').disabled=true;
channel.onchange=()=>{
 form.querySelector('input').checked=false;
 const email=channel.value==='mail';
 document.getElementById('method').textContent=!channel.value?'':email?
  'گیرندهٔ ایمیل خصوصی · '+inbox+' — نشانی فرستنده فقط در صورت ارسال ایمیل در اختیار گیرنده قرار می‌گیرد.':
  'متن درخواست و حساب شما برای همه در GitHub قابل مشاهده خواهد بود.';
 document.getElementById('consent').textContent=email?'با فرستادن درخواست از ایمیل خودم موافقم.':'می‌دانم درخواست نهایی در GitHub عمومی است.';
};
form.oninput=()=>{preview.hidden=true;document.getElementById('send').removeAttribute('href')};
form.onsubmit=event=>{
 event.preventDefault();
 const body='درخواست آزمایش RTL Audit Pro · '+Array.from(form.querySelectorAll('select:not(#channel)'),s=>s.value).join(' · ');
 document.getElementById('summary').textContent=body;
 const url=new URL('https://github.com/alinanakar-click2all/rtl-vibe-ui/issues/new');
 url.searchParams.set('title','RTL Audit Pro · Trial request');
 url.searchParams.set('body',body);
 const email=channel.value==='mail';
 if(email&&!inbox)return;
 const send=document.getElementById('send');
 send.href=email?'mailto:'+inbox+'?subject=RTL%20Audit%20Pro%20Trial&body='+encodeURIComponent(body):url.href;
 send.target=email?'_self':'_blank';
 send.textContent=email?'باز کردن در برنامهٔ ایمیل':'بازبینی و ثبت در GitHub ↗';
 document.getElementById('next').textContent=email?'هنوز ارسال نشده است. ارسال را در برنامهٔ ایمیل تأیید کنید. اگر باز نشد، متن بالا را به نشانی گیرنده ایمیل کنید.':'هنوز ارسال نشده است. در GitHub با انتخاب Create ثبت نهایی می‌شود.';
 preview.hidden=false;
};
