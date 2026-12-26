document.querySelectorAll('[data-ww-tab]').forEach(btn=>btn.onclick=()=>{
 const tab=btn.dataset.wwTab;
 document.getElementById(tab+'Tab').click();
 if(tab==='treatment'){const guide=document.getElementById('wwGuide');guide.open=true;guide.querySelector('summary').focus();guide.scrollIntoView({block:'center'});}
});
