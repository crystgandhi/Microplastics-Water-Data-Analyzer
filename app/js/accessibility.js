(()=>{
 function labelTables(){
  document.querySelectorAll('main table').forEach(table=>{
   table.querySelectorAll('thead th:not([scope])').forEach(th=>th.scope=th.colSpan>1?'colgroup':'col');
   const box=table.parentElement;
   const title=table.closest('details')?.querySelector('summary')?.textContent.trim() ||
     table.closest('article,section')?.querySelector('h2,h3,h4')?.textContent.trim();
   const columns=Array.from(table.querySelectorAll('thead tr:last-child th')).slice(0,3).map(x=>x.textContent.trim()).filter(Boolean).join(', ');
   const name=[title,columns].filter(Boolean).join(' — ');
   if(name&&!table.caption&&!table.hasAttribute('aria-label')&&!table.hasAttribute('aria-labelledby'))table.setAttribute('aria-label',name);
   if(box.tagName==='DIV'&&/auto|scroll/.test(getComputedStyle(box).overflowX)&&!box.hasAttribute('tabindex')){
    box.tabIndex=0;
    if(name&&!box.hasAttribute('role')&&!box.hasAttribute('aria-labelledby')){
      box.setAttribute('role','region');
      if(!box.hasAttribute('aria-label'))box.setAttribute('aria-label',name);
    }
   }
  });
 }
 labelTables();
 document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open)labelTables()},true);
 new MutationObserver(changes=>{
  if(changes.some(c=>Array.from(c.addedNodes).some(n=>n.nodeType===1&&(n.matches('table,thead,th')||n.querySelector('table,thead,th')))))labelTables();
 }).observe(document.querySelector('main'),{childList:true,subtree:true});
})();
