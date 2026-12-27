'use strict';
const form=document.querySelector('form'),preview=document.getElementById('preview');
form.oninput=()=>{preview.hidden=true;document.getElementById('send').removeAttribute('href')};
form.onsubmit=event=>{
 event.preventDefault();
 const body='درخواست آزمایش RTL Audit Pro · '+Array.from(form.querySelectorAll('select'),s=>s.value).join(' · ');
 document.getElementById('summary').textContent=body;
 const url=new URL('https://github.com/alinanakar-click2all/rtl-vibe-ui/issues/new');
 url.searchParams.set('title','RTL Audit Pro · Trial request');
 url.searchParams.set('body',body);
 document.getElementById('send').href=url.href;
 preview.hidden=false;
};
