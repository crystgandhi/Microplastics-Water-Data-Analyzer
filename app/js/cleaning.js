(()=>{
 const form=document.getElementById('cleaningEstimate');
 const fields=Array.from(form.querySelectorAll('input'));
 const mass=document.getElementById('cleanMass'),count=document.getElementById('cleanCount');
 const fmt=n=>n.toLocaleString('en-US',{maximumSignificantDigits:6});
 function refresh(){
  const [b,p,g,r,w,c]=fields.map(f=>f.valueAsNumber);
  const bottles=b*12*p/100,wipes=w*12*c/100;
  const missing=Number.isNaN(g)||Number.isNaN(r);
  const grams=bottles*(g-r);
  if(fields.some(f=>!f.validity.valid)||![bottles,wipes].every(Number.isFinite)||(!missing&&!Number.isFinite(grams))){
   mass.textContent='Check your entries'; count.textContent='Use nonnegative weights, whole monthly counts and percentages from 0 to 100.';return;
  }
  count.textContent=fmt(bottles)+' bottles avoided · '+fmt(wipes)+' wipes avoided';
  mass.textContent=bottles===0?'0 kg of bottle packaging saved':missing?'Enter both weights to estimate packaging savings':fmt(Math.abs(grams)/1000)+' kg of plastic packaging '+(grams<0?'added':'saved');
 }
 form.addEventListener('input',refresh);
 form.addEventListener('reset',()=>setTimeout(refresh,0));
 form.addEventListener('submit',e=>e.preventDefault());
 refresh();
})();
