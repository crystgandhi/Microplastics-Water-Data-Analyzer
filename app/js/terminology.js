(()=>{const $=id=>document.getElementById(id);const kind=$('apTermKind'),input=$('apTermInput'),evidence=$('apTermEvidence');const polymer=new Map([['polyethylene','PE'],['polypropylene','PP'],['polyethylene terephthalate','PET'],['polystyrene','PS'],['polyvinyl chloride','PVC'],['polyamide','PA'],['polyurethane','PU'],['polymethyl methacrylate','PMMA']]);for(const v of [...polymer.values()])polymer.set(v.toLowerCase(),v);const shape=new Map();for(const [label,aliases] of [['Fiber',['fiber','fibers','fibre','fibres']],['Fragment',['fragment','fragments']],['Film',['film','films']],['Foam',['foam','foams']],['Bead',['bead','beads']],['Pellet',['pellet','pellets']]])for(const a of aliases)shape.set(a,label);const terms=()=>kind.value==='polymer'?polymer:shape;
const lines=$('termLines'),study=$('termStudy'),body=$('termRows'),wrap=$('termWrap'),progress=$('termProgress'),save=$('termExport');
let review=[];
function invalidate(){
 const had=review.length;review=[];body.replaceChildren();wrap.hidden=true;save.disabled=true;
 progress.textContent=had?'Inputs changed. Review the terms again.':'';
}
function decisions(){
 return review.map(({line,original,suggestion,choice,note})=>{
  const selected=choice.value,reason=note.value.trim(),override=selected&&selected!==suggestion;
  const pending=!selected||(override&&!reason);
  note.required=!!override;
  note.setAttribute('aria-invalid',String(!!(override&&!reason)));
  return {line,original,suggestion:suggestion||null,decision:pending?'Needs review':override?'Reviewer mapping':'Accepted suggestion',selected:selected||null,standardized:pending?null:selected,note:reason};
 });
}
function refresh(){
 const rows=decisions(),n=rows.filter(r=>!r.standardized).length;
 progress.textContent=rows.length+' terms · '+(rows.length-n)+' reviewed · '+n+' pending. Changes require a reason. Pending rows retain their original terms without an assigned label.'+(!study.value.trim()?' Add a study reference to export.':'');
 save.disabled=!rows.length||!study.value.trim();
}
$('termBuild').onclick=()=>{
 if(review.length){refresh();return;}
 const options=[...new Set(terms().values())];
 lines.value.split(/\r?\n/).forEach((original,i)=>{
  if(!original.trim())return;
  const suggestion=terms().get(original.trim().toLowerCase().replace(/\s+/g,' '))||'';
  const tr=document.createElement('tr');
  const cell=t=>{const c=document.createElement('td');c.textContent=t;tr.append(c);return c};
  cell(String(i+1));cell(original).style.whiteSpace='pre-wrap';cell(suggestion||'Manual review');
  const choice=document.createElement('select'),note=document.createElement('input');
  choice.setAttribute('aria-label','Decision for line '+(i+1));note.setAttribute('aria-label','Evidence for line '+(i+1));
  choice.add(new Option('Needs review',''));
  for(const term of options)choice.add(new Option(term===suggestion?'Accept '+term:term,term));
  choice.onchange=refresh;note.oninput=refresh;cell('').append(choice);cell('').append(note);body.append(tr);
  review.push({line:i+1,original,suggestion,choice,note});
 });
 if(!review.length){progress.textContent='Enter at least one term.';return;}
 wrap.hidden=false;refresh();
};
save.onclick=()=>{
 if(!review.length||!study.value.trim())return;
 const data={study:study.value.trim(),type:kind.value,evidence:kind.value==='shape'?'Morphology only':evidence.value==='Not applicable'?'Not documented':evidence.value,method:'AquaPlastic exact aliases and manual review',limitations:'No spectrum analysis or independent verification. No changes to reported measurements.',rows:decisions()};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='aquaplastic-term-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
lines.oninput=invalidate;study.oninput=()=>{if(review.length)refresh()};
kind.addEventListener('change',()=>{invalidate();evidence.selectedIndex=0;evidence.disabled=kind.value==='shape';});
evidence.addEventListener('change',invalidate);
$('apTermReset').addEventListener('click',()=>{lines.value=study.value='';invalidate();progress.textContent='';evidence.disabled=false;});
function update(){const raw=input.value;const key=raw.trim().toLowerCase().replace(/\s+/g,' ');const result=(kind.value==='polymer'?polymer:shape).get(key);$('apTermResult').textContent=!key?'Enter a term':result||'Manual review required';$('apTermOriginal').textContent=raw?'Original: '+raw:'';$('apTermStatus').textContent=key?'Evidence: '+(kind.value==='shape'?'Shape label only; polymer evidence not assessed':evidence.value==='Not applicable'?'Not documented':evidence.value)+' — terminology mapping is not verification.':'';}for(const el of [kind,input,evidence])el.addEventListener(el===input?'input':'change',update);$('apTermReset').addEventListener('click',()=>{kind.value='polymer';input.value='';evidence.selectedIndex=0;update();});for(const [link,tab] of [['apTermQuality','qualityTab'],['apTermCompatibility','categoriesTab']])$(link).addEventListener('click',e=>{e.preventDefault();$(tab).click();});update();})();
