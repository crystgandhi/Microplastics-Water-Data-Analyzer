el('qualityTab').addEventListener('click',()=>showSection('quality'));
const qualityFields=[...document.querySelectorAll('#qualityPanel select[data-weight]')];
// Screen explicit contradictions. Leave ambiguous cases for the reviewer.
function qualityConflict(i, rating, note) {
 if (rating===0 && /\b(?:unknown|unspecified|unreported|not (?:reported|documented|specified|described))\b/i.test(note)) return 'Leave unknowns unrated unless the source confirms failure.';
 if (!(rating > 0)) return '';
 const v=note.normalize('NFKC').toLowerCase().replace(/[’']/g,"'").replace(/\b(?:was|were|did|is|are|has|have)n't\b/g,'not')
  .replace(/\bno (?:detectable )?(?:contamination|particles?|fibers?|fibres?|microplastics?|plastic|residue)(?: (?:was|were))?(?: detected| found| observed)? (?:in|on)\b/g,'clean result in')
  .replace(/\b(?:not contaminated|no (?:detectable )?contamination(?=\s*(?:[.,;]|$|(?:was )?(?:detected|observed|found)\b))|no particles detected|no microplastics detected)\b/g,'clean result');
 const absent=/\b(?:unknown|unavailable|undocumented|unreported|unspecified|unconfirmed|omitted|missing|absent|skipped|lacking|lacks?|without|none|never|neither|no(?!\s+(?:evidence of contamination|detects?|false positives?|issues?|loss|plastic particles detected)\b)|not(?!\s+only\b)|failed|failure|couldn't|cannot)\b/;
 if(absent.test(v) || (i===6 && /(?:^|[^\d.])0+(?:\.0+)?\s*%/.test(v)) ||
    (i===1 && /\bcontaminated\b/.test(v)))
   return 'Check the source. This note suggests missing or failed evidence. Leave unknowns unrated or select Does not meet for a confirmed failure.';
 if(rating===1 && i===0 && /\b(?:subset|selected particles only|partial(?:ly)?|visual only|only visual)\b/.test(v))
   return 'Check the tested fraction. Use partial credit if only a subset was confirmed.';
 return '';
}
function qualitySnapshot(){
 const name=el('qualityName').value.trim(),source=el('qualitySource').value.trim();
 const placeholder=/^(?:x+|test(?:ing)?|tbd|unknown|not reported|none|n\/?a|sample|dummy|placeholder|asdf\w*|lorem ipsum|yes|ok|data|example)(?:\s*\d*)?[.!]*$/i;
 const nameOK=name.length>=3&&/\p{L}/u.test(name)&&!placeholder.test(name)&&new Set(name.toLowerCase()).size>=3;
 let sourceOK=/^(?:doi:\s*)?10\.\d{4,9}\/\S+$/i.test(source);
 if(/^https?:\/\//i.test(source)){
  try{const url=new URL(source);sourceOK=url.hostname.includes('.')&&!/(^|\.)example\.(com|org|net)$/i.test(url.hostname)&&(!/(^|\.)doi\.org$/i.test(url.hostname)||/^\/10\.\d{4,9}\/.+/.test(url.pathname));}catch{sourceOK=false;}
 }else if(!sourceOK)sourceOK=/\b(?:19|20)\d{2}\b/.test(source)&&source.length>=15&&(source.match(/\p{L}{3,}/gu)||[]).length>=2;
 const criteria=Array.from(qualityFields,(f,i)=>({criterion:f.getAttribute('aria-label').replace(' assessment',''),weight:Number(f.dataset.weight),rating:f.value===''?null:Number(f.value),evidence:el('qualityEvidence'+i).value.trim()}));
 const locator=/\b(?:(?:p{1,2}\.?|pages?|tables?|fig(?:ure)?\.?|sec(?:tion)?\.?|appendix|supplement|line|row|sheet|dataset)\s*(?:s?\d+(?:\.\d+)*|[a-z]\b)|(?:materials and )?methods|results|abstract|supplementary (?:data|material|information)|data availability|supporting information|discussion|protocol)\b|https?:\/\/\S+|10\.\d{4,9}\/\S+/i;
 const topics=[/ftir|infrared|raman|spectro|polymer|identif|pyrolys|gc.ms|microscop|chemical confirmation/i,/blank|negative control/i,/contamin|airborne|covered|covering|rins|clean|cotton|hood|glassware|filter.*reagent/i,/sampl|grab|trawl|manta|pump|net tow|collection|transect/i,/size|mesh|diameter|length|µm|μm|\bum\b|micron|\bmm\b|cutoff/i,/volume|mass|weight|litre|liter|\d\s*(?:ml|l|kg|g|m³)\b/i,/recov|spik|positive control/i,/data|repository|raw|access|archive|supplement|doi|records|availab|download|zenodo|github/i];
 const details=criteria.map(c=>c.evidence.replace(locator,' ').toLowerCase().replace(/[^\p{L}\p{N}%]+/gu,' ').trim());
 criteria.forEach((c,i)=>{
  const t=details[i];
  c.issue=c.rating===null?'Select a rating':
   !locator.test(c.evidence)?'Add a page, table or section':
   !t||placeholder.test(t)||!topics[i].test(t)||t.split(' ').length<2||new Set(t).size<5||/^(?:test|dummy|placeholder|asdf|x+)\b/i.test(t)?'Describe the criterion-specific finding':
   details.indexOf(t)!==details.lastIndexOf(t)?'Provide distinct evidence for this criterion':
   qualityConflict(i,c.rating,c.evidence);
 });
 const documented=criteria.filter(c=>!c.issue);
 const coverage=documented.reduce((n,c)=>n+c.weight,0);
 const earned=documented.reduce((n,c)=>n+c.weight*c.rating,0);
 return {supplementaryChecks:{reference:el('wwReference').value.trim(),selection:el('wwSelection').value,coverage:el('wwCoverage').value.trim()},rubric:'AquaPlastic experimental /100; not validated',name,source,nameOK,sourceOK,criteria,coverage,documentedCount:documented.length,score:coverage===100&&nameOK&&sourceOK?earned:null,missing:criteria.filter(c=>c.issue).map(c=>c.criterion+' — '+c.issue),comparison:'Not established; separate measurement compatibility review required',mlEligibility:'Not established; independent model-specific validation required',notes:el('qualityNotes').value,limitations:'Reviewer-entered evidence is not independently verified. Unknown is not failure. Score is not a health-risk or accuracy measure.'};
}
function qualityInterpretation(r){const status=c=>!c||c.issue?['Not verified / documentation incomplete','review']:c.rating===1?['Marked as meeting criterion; not independently verified','met']:c.rating===0.5?['Partially meets; requires further review','review']:['Does not meet criterion as rated','limit'];const rows=[['Quality score: '+(r.score===null?'Pending':r.score+'/100'),r.score===null?'Complete required documentation before scoring':r.score===100?'All criteria marked as met; independent verification still required':'Methodological limitations exist',r.score===100?'met':'review'],['Assessment completeness: '+r.coverage+'% (weighted)',r.documentedCount===8?'All eight criteria have been addressed':r.documentedCount+' of 8 criteria rated with evidence notes',r.documentedCount===8?'met':'review']];for(const i of [0,1,6,2,3,4,5,7])rows.push([r.criteria[i].criterion,...status(r.criteria[i])]);rows.push(['Quantitative comparison','Requires separate compatibility assessment','review'],['ML eligibility','Requires independent model-specific validation','review']);return rows.map(([parameter,interpretation,status])=>({parameter,interpretation,status}));}
function qualityRecommendations(r){const weak=r.criteria.filter(c=>c.rating!==1||c.issue).map(c=>c.criterion);return [...(!r.nameOK||!r.sourceOK?['Provide study name and source / DOI.']:[]),...(weak.length?['Review or obtain supporting documentation for: '+weak.join('; ')+'.']:['Independently verify the documented evidence.']),'Check measurement compatibility before quantitative comparison; validate separately for ML.'].join(' ');}
function renderQualityInterpretation(r){const body=el('qualityInterpretation');body.replaceChildren();for(const row of qualityInterpretation(r)){const tr=document.createElement('tr');for(const value of [row.parameter,row.interpretation]){const td=document.createElement('td');td.textContent=value;td.style.padding='8px';td.style.borderBottom='1px solid #d1d5db';tr.appendChild(td);}const cell=tr.lastElementChild;cell.style.backgroundColor={met:'#e6f4ea',review:'#fff4d6',limit:'#fce8e6'}[row.status];cell.style.color='#243047';body.appendChild(tr);}el('qualityRecommendations').textContent=qualityRecommendations(r);}
el('qualityGoCompatibility').addEventListener('click',()=>el('categoriesTab').click());
function updateQuality(){const r=qualitySnapshot();
 const w=r.supplementaryChecks;
 el('wwReview').textContent=[!w.reference?'Document reference recovery.':'',!w.selection||!w.coverage?'Document how particles were selected and which groups were covered.':'',w.selection==='Targeted subset'?'Targeted selection can bias polymer proportions. Limit conclusions to the tested subset.':''].filter(Boolean).join(' ')||'Review the reported recovery and coverage against the intended particle range.';

 r.criteria.forEach((c,i)=>{
  const input=el('qualityEvidence'+i),id='qualityFeedback'+i;
  let msg=el(id);
  if(!msg){msg=document.createElement('small');msg.id=id;msg.style.display='block';input.after(msg);input.setAttribute('aria-describedby',id);}
  msg.textContent=c.rating===null?'':c.issue;
  input.setAttribute('aria-invalid',String(!!msg.textContent));
 });
 el('qualityResult').textContent=r.score===null?'Final score pending':r.score+'/100 — experimental rubric';el('qualityCoverage').textContent=r.documentedCount+' of 8 criteria rated with evidence notes; '+r.coverage+'% weighted completeness.';el('qualityProgress').value=r.coverage;el('qualityMissing').textContent='Items to review: '+([...(!r.nameOK?['Study name']:[]),...(!r.sourceOK?['Valid DOI, URL or citation with year']:[]),...r.missing].join('; ')||'None flagged');el('qualityWarning').textContent=r.criteria.slice(0,3).some(c=>c.rating!==1||c.issue)?'Review required: polymer identification or contamination controls are incomplete, inadequate or unverified.':'Core controls marked as met by reviewer; not independently verified.';el('qualityComparison').textContent='Quantitative comparison: '+r.comparison;renderQualityInterpretation(r);}
qualityFields.forEach(f=>f.addEventListener('change',updateQuality));const qualityInputs=['wwReference','wwSelection','wwCoverage','qualityName','qualitySource','qualityNotes',...Array.from({length:8},(_,i)=>'qualityEvidence'+i)];qualityInputs.forEach(id=>el(id).addEventListener('input',updateQuality));el('qualityReset').addEventListener('click',()=>{qualityFields.forEach(f=>f.value='');qualityInputs.forEach(id=>el(id).value='');updateQuality();});el('qualityDownload').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify((()=>{const r=qualitySnapshot();return {...r,interpretation:qualityInterpretation(r),recommendations:qualityRecommendations(r)};})(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='aquaplastic-quality-assessment.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});updateQuality();
