const samplingOptions={
 'Water column':['Niskin bottle sampling','Grab sampling','Pump-based sampling','Depth-integrated sampling','Composite sampling'],
 'Surface water':['Grab sampling','Composite sampling','Manta net sampling','Neuston net sampling','Plankton net sampling','Pump-based sampling','Bulk water sampling'],
 'Drinking water':['Grab sampling','Composite sampling','Pump-based sampling','Bulk water sampling','Direct tap sampling','Bottled water sampling'],
 'Wastewater influent':['Grab sampling','Composite sampling','Pump-based sampling','Bulk water sampling'],
 'Wastewater effluent':['Grab sampling','Composite sampling','Pump-based sampling','Bulk water sampling'],
 'Groundwater':['Grab sampling','Pump-based sampling','Bulk water sampling','Passive sampling'],
 'Sediment':['Sediment grab sampling','Sediment core sampling','Surface sediment sampling','Composite sampling']};
for(const p of ['A','B']){
 const refresh=()=>{const duration=el(p+'duration'), wrap=el(p+'durationWrap');
 duration.value='';wrap.hidden=true;const m=el(p+'method');m.replaceChildren(new Option('Select method',''),...(samplingOptions[el(p+'cat').value]||[]).concat(['Other — specify','Not reported']).map(v=>new Option(v,v)));el(p+'methodOtherWrap').hidden=true;el(p+'methodOther').value='';};
 el(p+'cat').addEventListener('change',refresh);refresh();
 el(p+'method').addEventListener('change',()=>{
 el(p+'durationWrap').hidden=!isWWComposite(el(p+'cat').value,el(p+'method').value);
 el(p+'duration').value='';
 });
 for(const k of ['method','idmethod'])el(p+k).addEventListener('change',()=>{el(p+k+'OtherWrap').hidden=el(p+k).value!=='Other — specify';if(el(p+k+'OtherWrap').hidden)el(p+k+'Other').value='';});
}
const isFTIR=p=>/ftir/i.test(el(p+'idmethod').value);
for(const p of ['A','B']){
 const sync=()=>{
  const active=isFTIR(p),fibers=el(p+'unit').value==='fibers/L';
  el(p+'ftirBox').hidden=!active;el(p+'fiberWrap').hidden=!fibers;
  if(!active||!fibers)el(p+'fiber').value='';
 };
 el(p+'idmethod').addEventListener('change',()=>{for(const k of ['library','rule','selection','fiber'])el(p+k).value='';sync();});
 el(p+'unit').addEventListener('change',sync);sync();
}
function clearHints(){document.querySelectorAll('.compatHint').forEach(h=>{
const f=el(h.dataset.field);
const ids=(f.getAttribute('aria-describedby')||'').split(' ').filter(id=>id&&id!==h.id);
if(ids.length)f.setAttribute('aria-describedby',ids.join(' '));else f.removeAttribute('aria-describedby');
h.remove()})}
el('categoriesPanel').addEventListener('input',clearHints);
function checkCompatibility(){
clearHints();
function saveAssessment(report){const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='compatibility-assessment.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const aKey=el('Acatalog').selectedOptions?.[0]?.dataset.recordKey;
const bKey=el('Bcatalog').selectedOptions?.[0]?.dataset.recordKey;
if(aKey&&aKey===bKey){
 const output=el('compatResult');
 output.replaceChildren();
 const addText=(parent,tag,text)=>{
  const item=document.createElement(tag);item.textContent=text;parent.append(item);return item;
 };
 const title='Compatibility Assessment Results';
 const status='Same record selected';
 const detail='Record A and Record B both use catalog entry '+aKey+'.';
 const reason='A comparison requires two distinct records. Choose a different record for B to run the assessment.';
 addText(output,'h3',title);
 const notice=addText(output,'div','');
 notice.className='ca-verdict ca-duplicate';
 addText(notice,'b',status).className='ca-label';
 addText(notice,'p',detail+' '+reason);
 const change=addText(output,'button','Choose a different Record B');
 change.type='button';
 change.onclick=()=>{
  const field=el('Bcatalog');
  field.focus({preventScroll:true});
  field.scrollIntoView({block:'center',inline:'nearest'});
 };
 const report=addText(output,'button','Download assessment report');
 report.type='button';
 report.addEventListener('click',()=>saveAssessment([title,status,detail,'Assessment not run.',reason].join('\n')));
 return;
}
const rows=[], val=(p,k)=>{const v=el(p+k).value.trim().toLowerCase();return ['method','idmethod'].includes(k)&&v==='other — specify'?el(p+k+'Other').value.trim().toLowerCase():v;}, missing=v=>!v||/^(unknown|not reported|n\/a|none)$/.test(v), add=(label,result,state)=>rows.push({label,result,state});
const sides=['A','B'];
if([aKey,bKey].some(k=>k?.startsWith('chesapeake-2026-')))add('Site occurrence','The survey records detection by shape. Compare the site matrix only. Concentrations cannot be calculated.','fail');
const cbFlow=sides.map(p=>{const text=val(p,'details');return [/\bbase[ -]?flow\b/.test(text),/\bstorm[ -]?flow\b/.test(text)].join('/')});
if(cbFlow[0]!==cbFlow[1]||cbFlow.includes('true/true')||[aKey,bKey].includes('maryland-10'))add('Flow conditions','Review flow timing. Separate baseflow and stormflow observations before comparing. Pooled site counts cannot establish event concentrations.','review');
const reported=p=>el(p+'unit').selectedOptions?.[0]?.dataset.reportedUnit;
const unsupported=sides.filter(reported);
const units=sides.map(p=>el(p+'unit').value);
const unitMismatch=units.every(u=>!missing(u.toLowerCase()))&&units[0]!==units[1];
const massArea=units.includes('g/km²')&&units.some(u=>['particles/L','particles/m³','fibers/L'].includes(u));
const unitReason=massArea?'Mass per area and counts per volume cannot be compared directly.':'';
for(const [k,label] of [['cat','Sample category'],['unit','Measurement unit'],['method','Sampling method'],['idmethod','Polymer identification method']]){
 const gaps=sides.filter(p=>missing(val(p,k)));
 const different=val('A',k)!==val('B',k);
 if(k==='unit'&&(unsupported.length||unitMismatch)){
  const issues=sides.map((p,i)=>'Record '+p+': '+(units[i]||'missing')+(reported(p)?' (unsupported)':''));
  add(label,[...issues,unitReason].filter(Boolean).join('. '),'fail');
 }else if(gaps.length)add(label,'Missing or unknown for Record '+gaps.join(' and '),'review');
 else add(label,different?'Different':'Matching category',different?'fail':'pass');
}
const composite=['A','B'].filter(p=>isWWComposite(el(p+'cat').value,el(p+'method').value));
if(composite.length===2)add('Composite duration',...wwDuration(el('Aduration').valueAsNumber,el('Bduration').valueAsNumber));
else if(composite.length) {
 const p=composite[0],h=el(p+'duration').valueAsNumber;
 add('Record '+p+' composite duration',h>0?h+' h':'Enter the sampling duration in hours.',h>0?'pass':'review');
}
const evidence={"depth": "Collection depth or interval", "volume": "Sample volume, sediment mass or area sampled", "frequency": "Sampling frequency", "processing": "Filtration, digestion and separation", "recovery": "Recovery test and result", "definition": "Particle size definition", "limit": "Detection limit and units", "blanks": "Blank controls and results"};
const incomplete=v=>missing(v)||v.length<2||/^(?:n\/?a\b|not applicable|not available|not reported|unknown|none\b|tbd|test$|xxx|unspecified|missing|nr\b)/i.test(v)||!/[a-z0-9µ]/i.test(v);
// Parse one quantity. Preserve the reported units and never convert the reported value.
const quantityUnit=v=>{
 const t=v.normalize('NFKC').replace(/[−‐‑‒–—]/g,'-').replace(/μ/g,'µ').trim();
 const m=t.match(/^(?:(?:lod|loq|detection limit|sample volume|volume|area|dry mass|mass)\s*[:=]?\s*)?\+?((?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*([a-zµ].*)$/i);
 if(!m||!Number.isFinite(+m[1])||+m[1]<=0)return '';
 return m[2].replace(/\s+/g,' ').replace(/\^/g,'').replace(/\s*\/\s*/g,'/');
};
const quantityIssue=(p,k)=>{
 const u=quantityUnit(val(p,k)),result=val(p,'unit'),method=val(p,'method');
 if(!u)return 'Enter one positive value with units, such as '+(k==='volume'?'1 L.':'1 particle/L.');
 const area=result==='particles/km²',dry=result==='particles/kg dry sediment';
 if(k==='volume'){
  if(area){
   if(!/^(?:km|cm|m)2$/.test(u))return 'Area density requires a sampled area, such as 25 m².';
   if(!/net sampling$/.test(method))return 'Review the collection method and document the sampled area before using area density.';
  }else if(dry){
   if(!/^(?:mg|g|kg)(?: dry(?: weight| sediment| mass)?)?$/.test(u))return 'Enter the dry sediment mass in mg, g or kg.';
  }else if(!/^(?:[mµ]?l|lit(?:er|re)s?|millilit(?:er|re)s?|(?:cm|m)3)(?: sediment)?$/.test(u)||
   (/sediment/.test(u)&&val(p,'cat')!=='sediment'))return 'Enter the sampled volume in mL, L or m³ for this result.';
  if(method==='passive sampling')return 'Review the effective sampled volume for passive sampling.';
 }else{
  if(/^(?:nm|µm|um|mm|micron(?:s)?|micromet(?:er|re)s?)$/.test(u))return '';
  const normalized=u.replace(/^(particles?|fibres?|fibers?)\b/,x=>x.startsWith('p')?'particles':'fibers').replace(/ ([a-z]+[23]?)-1$/,'/$1');
  if(normalized!==result.normalize('NFKC').replace(/μ/g,'µ')&&
     !(dry&&normalized==='particles/kg')&&!(result==='particles/l sediment'&&normalized==='particles/l'))
    return 'Use the reported result unit or a size limit in nm, µm or mm. Review other units separately.';
 }
 return '';
};
const qaIssue=(k,v)=>{
 if(k==='recovery'){
  const m=v.normalize('NFKC').match(/^(?:(?:matrix )?spike(?:d)?\s*)?(?:recovery(?: test| rate| efficiency)?\s*)?(?:was |of |[:=]\s*)?(\d+(?:\.\d+)?|\.\d+)\s*%$/);
  if(!m||!(+m[1]>0&&+m[1]<=100))return 'Review recovery. Enter a documented positive percentage, such as 91%. Zero, failed, ambiguous or above 100% results require review.';
 }
 if(k==='blanks'){
  const clean=v.replace(/^(?:(?:field|procedural|method|laboratory|lab|process|equipment|filter|and|&|,)\s*)*blanks?\s*[,;:=–-]?\s*/,'');
  if(!/^(?:(?:0(?:\.0+)?|zero|no) (?:plastic )?(?:microplastics?|particles?|fibers?|fibres?)(?: (?:found|detected|observed|in blanks?))?|no contamination(?: detected)?|clean|negative|none detected|not detected|0)$/.test(clean))
    return 'Review blank controls. Positive, contaminated or unclear blanks need evaluation. For a documented zero, enter “Field and procedural blanks, 0 particles”.';
 }
 return '';
};
for(const [k,label] of Object.entries(evidence)){
 const a=val('A',k),b=val('B',k);
 if(['volume','limit','recovery','blanks'].includes(k)){
  let flagged=false;
  for(const p of ['A','B']){
   const issue=['volume','limit'].includes(k)?quantityIssue(p,k):qaIssue(k,val(p,k));
   if(issue){add(label,'Review '+p+': '+issue,'review');flagged=true;}
  }
  if(flagged)continue;
 }
 const gaps=['A','B'].filter(p=>{const v=val(p,k);return (k!=='blanks'&&incomplete(v))||(k==='depth'&&v!=='surface'&&(!/\d/.test(v)||!/[a-zµ]/i.test(v)));});
 add(label,gaps.length?'Review '+gaps.join(' and ')+': missing, inapplicable or incomplete evidence':a!==b?'Different entries — review protocols':'Matching entries',gaps.length||a!==b?'review':'pass');
}
for(const p of ['A','B']){
 const id=val(p,'idmethod'),unit=val(p,'unit'),label='Record '+p+' identification and unit';
 const pyro=id==='py-gc/ms',mass=unit==='µg/l'||unit==='g/km²';
 if(val(p,'cat')==='water column'&&(!/\d/.test(val(p,'depth'))||val(p,'depth')==='surface'))add(label,'Document the subsurface sampling depth with units.','review');
 if(el(p+'idmethod').value==='Other — specify'||el(p+'method').value==='Other — specify')add(label,'Custom method requires review','review');
 if(pyro&&!mass&&unit)add(label,'Py-GC/MS provides mass. Document an independent counting method for particle or fiber counts.','fail');
 else if(id==='visual identification')add(label,'Suspected particles only. Polymer confirmation required.','review');
 else if(mass&&!pyro&&!reported(p))add(label,'Mass requires a documented quantitative mass method. Review any conversion.','fail');
 else if(pyro)add(label,'Verify size fractionation before destructive mass analysis.','review');
 if(unit==='particles/km²'&&val(p,'cat')!=='surface water')add(label,'Area density requires surface-water sampling in this checker.','fail');
}
const da=val('A','details'),db=val('B','details');add('Additional methodological details',incomplete(da)||incomplete(db)||da!==db?'Different or incomplete':'Matching reported details',incomplete(da)||incomplete(db)||da!==db?'review':'pass');
const ranges=['A','B'].map(p=>[el(p+'lo').valueAsNumber,el(p+'hi').valueAsNumber]);const valid=ranges.every(([l,h])=>Number.isFinite(l)&&Number.isFinite(h)&&l>0&&h>l);const lo=Math.max(...ranges.map(r=>r[0])),hi=Math.min(...ranges.map(r=>r[1]));const same=valid&&ranges[0].every((v,i)=>v===ranges[1][i]);add('Particle-size range',!valid?'Invalid or missing':same?'Matching range':hi>lo?'Partial overlap':'No positive-width overlap',same?'pass':valid&&hi>lo?'review':'fail');
const bad=['A','B'].filter(p=>{const c=el(p+'conc').valueAsNumber;return !Number.isFinite(c)||c<0;});add('Measured concentration',bad.length?'Missing or invalid for Record '+bad.join(' and '):'Both available',bad.length?'review':'pass');
const outside=['A','B'].some(p=>['other / contextual evidence','biota','snowfall'].includes(val(p,'cat')));if(outside)add('Scope','Category outside this comparison tool','fail');
const matrixIssue=p=>!reported(p)&&!missing(val(p,'unit'))&&!missing(val(p,'cat'))&&((val(p,'cat')==='sediment')!==val(p,'unit').includes('sediment'));
const matrixBad=sides.some(matrixIssue);if(matrixBad)add('Sample matrix and unit','Unit does not match sample matrix','fail');
if([aKey,bKey].every(key=>['maryland-12','washington-dc-0'].includes(key)))add('Catalog selection','Both entries summarize the same Craig (2024) Anacostia sediment range. Choose independent evidence.','fail');
const ftirFields={library:'FTIR reference library',rule:'FTIR preprocessing and match rule',selection:'FTIR particle selection'};
const spectralNotes=[];
const ftirPair=isFTIR('A')&&isFTIR('B');
const hasProtocol=['A','B'].some(p=>isFTIR(p)&&Object.keys(ftirFields).some(k=>val(p,k)));
for(const p of ['A','B']){
 if(!isFTIR(p))continue;
 if(val(p,'selection').startsWith('partial'))add('Record '+p+' polymer coverage','Review partial confirmation. Separate visual counts from chemically confirmed particles.','review');
 const fibers=val(p,'unit')==='fibers/l';
 spectralNotes.push('Record '+p+' · '+el(p+'idmethod').value+' · '+Object.keys(ftirFields).map(k=>ftirFields[k]+': '+(el(p+k).value.trim()||'not documented')).join(' · ')+(fibers?' · '+el(p+'fiber').selectedOptions[0].text:''));
 if(fibers&&val(p,'fiber')!=='chemical')add('FTIR fiber identification','Review '+p+': document chemical confirmation of fibers. Visual fibers remain suspected.','review');
}
if(ftirPair&&hasProtocol)for(const [k,label] of Object.entries(ftirFields)){
 const gaps=['A','B'].filter(p=>incomplete(val(p,k)));
 const differs=val('A',k)!==val('B',k);
 add(label,gaps.length?'Review '+gaps.join(' and ')+': incomplete spectral documentation':differs?'Different protocols. Review before comparing.':'Matching entries',gaps.length||differs?'review':'pass');
}
if(ftirPair&&!hasProtocol)spectralNotes.push('FTIR protocol not assessed. A provisional match covers only the other metadata. Verify the spectral library, match rule and selection strategy before using these results.');
const keys={'Flow conditions':['details'],'Site occurrence':['catalog'],'FTIR fiber identification':['fiber'],'Composite duration':['duration'],'Record A composite duration':['duration'],'Record B composite duration':['duration'],'Catalog selection':['catalog'],'Sample category':['cat'],'Measurement unit':['unit'],'Sampling method':['method'],'Polymer identification method':['idmethod'],'Particle-size range':['lo','hi'],'Measured concentration':['conc'],'Additional methodological details':['details'],'Scope':['cat'],'Sample matrix and unit':['cat','unit']};
for(const [key,name] of Object.entries({...evidence,...ftirFields}))keys[name]=[key];
for(const row of rows.filter(r=>r.state!=='pass')){
 for(const p of ['A','B']){
 if(row.label.startsWith('Record ')&&!row.label.startsWith('Record '+p+' '))continue;
 if(row.label==='Measured concentration'&&!bad.includes(p))continue;
 if(row.label==='Scope'&&!['other / contextual evidence','biota','snowfall'].includes(val(p,'cat')))continue;
 if(row.label==='Sample matrix and unit'&&!matrixIssue(p))continue;
 if(row.result.startsWith('Missing or unknown for Record')&&!missing(val(p,keys[row.label][0])))continue;
 if(row.label==='Measurement unit'&&unsupported.length&&!reported(p)&&!missing(val(p,'unit')))continue;
 if(row.label==='Particle-size range'&&!valid){
  const [l,h]=ranges[p==='A'?0:1];if(Number.isFinite(l)&&Number.isFinite(h)&&l>0&&h>l)continue;
 }
 if(row.label==='Additional methodological details'&&(incomplete(da)||incomplete(db))&&!incomplete(val(p,'details')))continue;
 if(/^Review [AB]:/.test(row.result)&&!row.result.startsWith('Review '+p+':'))continue;
 const targets=row.label.endsWith(' polymer coverage')?['selection']:row.result.startsWith('Document the subsurface')?['depth']:row.result.startsWith('Custom method')?['method','idmethod'].filter(k=>el(p+k).value==='Other — specify'):row.result.startsWith('Suspected particles')||row.result.startsWith('Verify size')?['idmethod']:keys[row.label]||['idmethod','unit'];
 for(const k of targets){
 if(row.label==='Particle-size range'&&!valid&&el(p+k).valueAsNumber>0&&!(el(p+(k==='lo'?'hi':'lo')).valueAsNumber>0))continue;
 const field=el(p+k),hint=document.createElement('small');
 hint.className='compatHint';hint.style.cssText='display:block;color:#963610;background:#fff5eb;padding:5px;font-weight:600';
 hint.textContent=row.label==='Measurement unit'&&reported(p)?reported(p)+' is reported in the source but unsupported for direct comparison. '+unitReason:
 row.label==='Measurement unit'&&missing(val(p,'unit'))?'Missing or unknown':
 row.result.startsWith('Missing or unknown for Record')?'Missing or unknown':row.result==='Different'?'Records A and B differ on this field.':row.result==='Invalid or missing'?'Enter positive sizes with minimum below maximum.':row.result;
 hint.dataset.field=field.id;
 hint.id='compat-note-'+document.querySelectorAll('.compatHint').length;
 field.setAttribute('aria-describedby',((field.getAttribute('aria-describedby')||'')+' '+hint.id).trim());
 field.after(hint);
 }
 }
}
const methodOK=rows.filter(r=>r.label!=='Measured concentration').every(r=>r.state==='pass'), eligible=methodOK&&!bad.length;
const out=el('compatResult');out.replaceChildren();const node=(tag,text,parent=out)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;};node('h3','Compatibility Assessment Results');const unitVerdict=unitMismatch?'Not directly comparable — incompatible measurement units ('+units.join(' vs ')+').':unsupported.length?'Direct comparison blocked — unsupported measurement unit.':'';
const interpretation=unitVerdict?'Check the original sources for results on a common measurement basis. Keep the reported units unchanged.':eligible?'Review sampling conditions, analytical protocols, blanks and study quality before interpreting differences.':'Resolve flagged metadata and concentration gaps before direct comparison. Overlap alone does not justify rescaling; use size-resolved counts or a validated harmonization model where appropriate.';
const block=(tag,cls,label='',parent=out)=>{const n=node(tag,label,parent);n.className=cls;return n};
const groups={pass:'Passed',review:'Needs review',fail:'Failed'};
const counts={pass:0,review:0,fail:0};
for(const row of rows)counts[row.state]++;
const verdict=block('div','ca-verdict ca-'+(eligible?'pass':counts.fail?'fail':'review'));
block('b','ca-label',eligible?'Provisional metadata screen passed':'Quantitative comparison: Blocked',verdict);
if(unitVerdict)node('p',[unitVerdict,unitReason].filter(Boolean).join(' '),verdict);
else if(!eligible){
 const issue=rows.find(r=>r.state==='fail')||rows.find(r=>r.state==='review');
 if(issue)node('p',issue.label+' — '+issue.result,verdict);
}
if(eligible)node('p','Record A: '+el('Aconc').value+' · Record B: '+el('Bconc').value+' '+units[0],verdict);
node('p',interpretation,verdict);
const charts=block('div','ca-charts');
const checks=block('div','ca-box','',charts);
node('h4','Assessment checks ('+rows.length+')',checks);
const buttons=[];
for(const state of Object.keys(groups)){
 const btn=block('button','ca-chart-btn ca-'+state,'',checks);
 btn.type='button';btn.setAttribute('aria-pressed','false');btn.disabled=!counts[state];
 block('span','ca-name',groups[state],btn);
 const track=block('span','ca-track','',btn);track.setAttribute('aria-hidden','true');
 block('span','ca-fill','',track).style.width=(counts[state]/rows.length*100)+'%';
 block('b','ca-count',String(counts[state]),btn);
 buttons.push([state,btn]);
}
block('small','ca-note','Select a bar to filter the table. Counts refer to checks, not a compatibility score.',checks);
const size=block('div','ca-box','',charts);
node('h4','Particle-size overlap',size);
if(valid){
 const min=Math.min(...ranges.map(r=>r[0])),max=Math.max(...ranges.map(r=>r[1]));
 const sizeRow=(name,start,end,color)=>{
  const line=block('div','ca-line','',size);
  block('span','ca-name',name,line);
  block('b','ca-values',start+'–'+end+' µm',line);
  const track=block('div','ca-track','',line);track.setAttribute('aria-hidden','true');
  const bar=block('div','ca-fill','',track);
  bar.style.cssText='background:'+color+';left:'+100*((start-min)/(max-min))+'%;width:'+100*((end-start)/(max-min))+'%';
 };
 sizeRow('Record A',...ranges[0],'#20669b');sizeRow('Record B',...ranges[1],'#7254a3');
 if(hi>lo)sizeRow('Shared range',lo,hi,'#00776d');
 else node('p','No positive-width overlap.',size);
 block('small','ca-note','Both records use the same scale. Size overlap alone cannot establish comparability.',size);
}else{
 for(const [index,[low,high]] of ranges.entries()){
  const ready=Number.isFinite(low)&&Number.isFinite(high)&&low>0&&high>low;
  block('p','ca-range-note','Record '+(index?'B':'A')+' · '+(ready?low+'–'+high+' µm':'Missing or invalid size range'),size);
 }
 block('small','ca-note','Enter both minimum and maximum sizes in µm to display the overlap.',size);
}
const header=block('div','ca-header');
const title=node('h4','All checks ('+rows.length+')',header);
const reset=block('button','ca-reset','Show all',header);reset.type='button';reset.hidden=true;
const table=block('table','ca-table');
const head=node('thead','',table),hr=node('tr','',head);
for(const label of ['Parameter','Assessment'])node('th',label,hr).scope='col';
const body=node('tbody','',table),items=[];
for(const r of rows){
 const tr=node('tr','',body);items.push([r.state,tr]);
 node('th',r.label,tr).scope='row';
 const cell=node('td','',tr);
 block('span','ca-badge ca-'+r.state,groups[r.state],cell);
 node('span',r.result,cell);
}
let current='';
function filterChecks(key){
 current=key;
 for(const [state,tr] of items)tr.hidden=!!key&&state!==key;
 for(const [state,btn] of buttons)btn.setAttribute('aria-pressed',String(state===key));
 title.textContent=key?groups[key]+' ('+counts[key]+')':'All checks ('+rows.length+')';
 reset.hidden=!key;
}
for(const [state,btn] of buttons)btn.onclick=()=>filterChecks(current===state?'':state);
reset.onclick=()=>{const last=buttons.find(([state])=>state===current);filterChecks('');if(last)last[1].focus()};
if(spectralNotes.length){node('h4','FTIR documentation');for(const note of spectralNotes)node('p',note);}
const firstIssue=document.querySelector('.compatHint');
if(firstIssue){
 const jump=node('button','Review first flagged field');
 jump.type='button';jump.onclick=()=>el(firstIssue.dataset.field)?.focus();
}
const button=node('button','Download assessment report');button.type='button';button.addEventListener('click',()=>{const report=['AquaPlastic — Compatibility Assessment Results',...(unitVerdict?[unitVerdict]:[]),...rows.map(r=>r.label+': '+r.result),...spectralNotes,valid&&hi>lo?`Nominal overlap: ${lo}–${hi} µm`:'Overlap unavailable or absent','Methodological compatibility: '+(methodOK?'Provisional match':'Requires review'),'Quantitative comparison: '+(eligible?'Provisional screen passed':'Blocked'),interpretation].join('\n');saveAssessment(report);const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='compatibility-assessment.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
el('checkRecords').addEventListener('click',()=>{
 checkCompatibility();
 const heading=el('compatResult').querySelector('h3');
 if(!heading)return;
 const header=document.querySelector('body > header');
 const offset=header&&['sticky','fixed'].includes(getComputedStyle(header).position)?header.getBoundingClientRect().height:0;
 heading.tabIndex=-1;
 heading.style.scrollMarginTop=(Math.ceil(offset)+20)+'px';
 heading.focus({preventScroll:true});
 heading.scrollIntoView({block:'start',inline:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
document.querySelectorAll('#categoriesPanel input,#categoriesPanel select,#categoriesPanel textarea').forEach(x=>x.addEventListener('input',()=>el('compatResult').textContent='Metadata changed. Check compatibility again.'));
el('matrixFilter').addEventListener('change',()=>{let n=0;document.querySelectorAll('#comparisonPanel article[data-matrix]').forEach(x=>{x.hidden=!!el('matrixFilter').value&&!x.dataset.matrix.split('|').includes(el('matrixFilter').value);if(!x.hidden)n++;});el('matrixEmpty').hidden=n>0;});
