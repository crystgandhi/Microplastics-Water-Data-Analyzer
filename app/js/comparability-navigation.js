(()=>{
 const root=document.getElementById('categoriesPanel');
 const buttons=[...root.querySelectorAll('.mc-nav button')];
 const back=document.getElementById('mcReturn');
 const examples=root.querySelector('.mc-examples');
 let origin=null;
 function displayPage(id){
  for(const button of buttons){
   const target=button.getAttribute('aria-controls');
   document.getElementById(target).hidden=target!==id;
   button.setAttribute('aria-pressed',String(target===id));
  }
  back.hidden=id==='mcCheck';
 }
 buttons.forEach(button=>button.addEventListener('click',()=>{
  origin=null;
  displayPage(button.getAttribute('aria-controls'));
 }));
 examples.addEventListener('click',()=>{
  origin=examples;
  displayPage('mcRefs');
  document.getElementById('categoriesPanelReferences').open=true;
  const title=document.getElementById('compatExampleReferences');
  title.tabIndex=-1;title.focus();title.scrollIntoView({block:'center'});
 });
 back.addEventListener('click',()=>{
  displayPage('mcCheck');
  const target=origin||buttons[0];origin=null;
  target.focus();target.scrollIntoView({block:'center'});
 });
 root.addEventListener('mc-enter',()=>{origin=null;displayPage('mcCheck')});
})();
