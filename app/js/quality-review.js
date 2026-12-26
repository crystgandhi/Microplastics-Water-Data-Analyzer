document.querySelectorAll('#dqLab .reviewGrid').forEach(grid=>{
 const boxes=[...grid.querySelectorAll('input')];
 const summary=grid.nextElementSibling;
 const bar=summary.querySelector('progress');
 const clear=summary.querySelector('button');
 function refresh(){
  const total=boxes.length, checked=boxes.filter(box=>box.checked).length;
  bar.max=total;
  bar.value=checked;
  summary.querySelector('strong').textContent=checked+' of '+total+' checked · '+(total-checked)+' unverified';
  clear.disabled=!checked;
 }
 boxes.forEach(box=>box.addEventListener('change',refresh));
 clear.addEventListener('click',()=>{boxes.forEach(box=>box.checked=false);refresh();boxes[0].focus()});
 window.addEventListener('pageshow',refresh);
 refresh();
});
