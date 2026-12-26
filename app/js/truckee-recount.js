(()=>{
const $=id=>document.getElementById(id),rows=[["2","A-1 Trailhead","2023-04-26",65,4.2],["3","Glenshire","2022-11-04",50,0.2],["3","Glenshire","2023-04-19",65,1.1],["4","Verdi","2022-11-03",65,0.1],["4","Verdi","2023-05-05",65,3.3],["5","Mayberry Park","2022-10-26",49,0.7],["6","Rock Park","2022-12-02",65,0.4],["6","Rock Park","2023-04-11",65,10],["7","Downstream Wastewater Treatment Plant","2022-11-11",60,1],["7","Downstream Wastewater Treatment Plant","2023-04-18",65,3.1],["8","Lockwood","2023-04-21",65,3.6],["9","Mustang","2022-11-10",60,0.2],["9","Mustang","2023-04-24",65,1],["10","Wadsworth","2023-05-04",65,3.4]];
const selected=()=>rows.filter(r=>r[2].startsWith($('trSeason').value));
function save(name,body,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function render(){
 const data=selected();$('trStatus').textContent=data.length+' site visits · surface water';$('trRows').replaceChildren(...data.map(row=>{
 const tr=document.createElement('tr');row.forEach((v,i)=>{const td=document.createElement('td');td.textContent=i===4?v.toFixed(1):v;tr.append(td)});return tr;
 }));
}
$('trSeason').onchange=render;render();
$('trDownload').onclick=()=>{
 const csv=[['Local record key','River','Matrix','Site number','Site','Sampling date','Volume L','Concentration','Unit','Collection','Mesh µm','Size bounds','Identification','QA/QC','Raw count','Publication year','Article DOI','Dataset DOI'],...selected().map(([id,site,date,v,c])=>['TR-'+id+'-'+date,'Truckee River','Surface water',id,site,date,v,c.toFixed(1),'MP/L','Peristaltic pump in upper 3 cm',100,'Full interval not assigned','µFTIR with manual review','Blank correction using four field and two lab blanks','Not provided in Tables 1–2',2026,'10.1021/acsestwater.6c00609','10.5061/dryad.66t1g1kg4'])];
 save('truckee-'+($('trSeason').value||'all')+'.csv','\ufeff'+csv.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8');
};
let result=null;
const message=t=>{result=null;$('sizeSave').disabled=true;$('sizeOutcome').textContent=t};
const inputs=[...$('recount').querySelectorAll('input,select,textarea')];
inputs.forEach(e=>e.oninput=e.onchange=()=>message('Inputs changed. Count again.'));
$('sizeClear').onclick=()=>{inputs.forEach(e=>e.value='');message('Enter the reported bounds for both records.')};
$('countSizes').onclick=()=>{
 if($('sizeFormat').value!=='raw')return message('Exact recount requires individual particle sizes. Bins and summary totals cannot be split here.');
 if(!$('dimA').value||$('dimA').value!==$('dimB').value)return message('Choose the same measured dimension for both records.');
 const records=[];
 for(const p of ['A','B']){
  const lo=$('min'+p).valueAsNumber,hi=$('max'+p).valueAsNumber,raw=$('sizes'+p).value.trim();
  if(!(lo>0&&hi>lo))return message('Record '+p+' needs positive, increasing bounds.');
  const tokens=raw.split(/[\s,]+/),sizes=tokens.map(Number);
  if(!raw||/,\s*,/.test(raw)||tokens.some((v,i)=>! /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v)||!Number.isFinite(sizes[i])||sizes[i]<lo||sizes[i]>hi))return message('Check record '+p+' for missing, invalid or out-of-range sizes.');
  records.push({record:p,lower:lo,upper:hi,original:raw,sizes});
 }
 const low=Math.max(...records.map(r=>r.lower)),high=Math.min(...records.map(r=>r.upper));
 if(high<=low)return message('No positive-width overlap. Original sizes remain unchanged.');
 for(const r of records)r.count=r.sizes.filter(v=>v>=low&&v<=high).length;
 result={unit:'µm',dimension:$('dimA').value,inclusiveBounds:[low,high],records};
 $('sizeOutcome').textContent=low+'–'+high+' µm inclusive · '+records.map(r=>r.record+' = '+r.count+' of '+r.sizes.length).join(' · ')+'. Check sampling volumes and method compatibility separately.';
 $('sizeSave').disabled=false;
};
$('sizeSave').onclick=()=>{if(result)save('particle-recount.json',JSON.stringify(result,null,2),'application/json')};
})();
