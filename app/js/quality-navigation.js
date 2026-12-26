(()=>{
 const root=document.getElementById('qualityPanel');
 const buttons=[...root.querySelectorAll('.dq-nav button')];
 const back=document.getElementById('dqBack');
 function show(id){
  for(const button of buttons){
   const key=button.getAttribute('aria-controls');
   document.getElementById(key).hidden=key!==id;
   button.setAttribute('aria-pressed',String(key===id));
  }
  back.hidden=id==='dqMain';
 }
 buttons.forEach(button=>button.addEventListener('click',()=>show(button.getAttribute('aria-controls'))));
 root.addEventListener('dq-enter',()=>show('dqMain'));
 back.addEventListener('click',()=>{show('dqMain');buttons[0].focus();buttons[0].scrollIntoView({block:'center'})});
 document.getElementById('dqView').addEventListener('click',()=>{
  const results=document.getElementById('dqResults');
  results.focus({preventScroll:true});results.scrollIntoView({block:'start'});
 });
})();
