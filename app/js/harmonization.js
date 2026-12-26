function hzIntegral(l,h,a){const k=1-a;return k===0?Math.log(h)-Math.log(l):Math.exp(k*Math.log(l))*Math.expm1(k*(Math.log(h)-Math.log(l)))/k;}
function updateHz(){const [c,l,h,t,u,a]=['hzC','hzLo','hzHi','hzTL','hzTH','hzA'].map(id=>el(id).valueAsNumber);const out=el('hzResult');const study=el('hzMode').value==='study';const model=el('hzModel').value;el('hzMetadata').hidden=!study;el('hzModelNote').textContent=model==='2.68'?'Literature reference: verify particle length and the actual model fit bounds; not a universal exponent.':model==='custom'?'Custom exponent requires documented justification for study use.':'Illustrative exponent; not a universal freshwater model.';el('hzVisual').hidden=true;el('hzExplanation').hidden=true;
const invalid = message => { out.textContent = 'Enter valid values. ' + message; };
if(!Number.isFinite(c)||c<0) return invalid('Original concentration must be zero or greater.');
if(![l,h,t,u].every(x=>Number.isFinite(x)&&x>0)) return invalid('All four size bounds must be positive.');
if(h<=l) return invalid('Original maximum size must be greater than the original minimum.');
if(u<=t) return invalid('Target maximum size must be greater than the target minimum.');
if(!Number.isFinite(a)||a<=0||a>5) return invalid('The exponent must be greater than zero and no more than 5.');
if(t<l||u>h){out.textContent='Blocked: target extends beyond measured size range; extrapolation requires separate validation.';return;}if(study){const fl=el('hzFitLo').valueAsNumber,fh=el('hzFitHi').valueAsNumber;if(el('hzMatrix').value!=='surface'||!el('hzSize').value||(model==='2.68'&&el('hzSize').value!=='length')||![fl,fh].every(Number.isFinite)||fl<=0||fh<=fl||l<fl||h>fh||!el('hzEvidence').value.trim()||!el('hzConfirm').checked){out.textContent='Blocked: confirm surface-water units, size definition, model fit bounds covering the original interval, and model justification.';return;}}const factor=p=>{const v=hzIntegral(t,u,p)/hzIntegral(l,h,p);return Number.isFinite(v)&&v>=-1e-12&&v<=1+1e-12?Math.max(0,Math.min(1,v)):NaN;};const f=factor(a);const bounds=[c*factor(a*.9),c*factor(a*1.1)].sort((x,y)=>x-y);const fmt=x=>Number(x.toPrecision(5)).toLocaleString();out.textContent=` ${study?"Reported input":"Illustrative input (not measured)"}: ${fmt(c)} particles/m³ | Model-based estimate: ${fmt(c*f)} particles/m³ | Correction factor: ${fmt(f)} | Exponent sensitivity (±10%, endpoint estimates): ${bounds.map(fmt).join('–')} particles/m³.`;const estimate=c*f;if(!Number.isFinite(estimate)||!bounds.every(Number.isFinite)){out.textContent='Numerical limits exceeded; use realistic size bounds.';return;}el('hzVisual').hidden=false;el('hzExplanation').hidden=false;el('hzInside').style.width=(100*f)+'%';const fractionText=(c===0?'Zero input. These percentages describe the assumed distribution only. ':'')+`Within target: ${fmt(100*f)}% | Outside target (within original range): ${fmt(100*(1-f))}%`;el('hzFractionText').textContent=fractionText;el('hzFraction').setAttribute('aria-label',fractionText);el('hzStep1').textContent=`Original: ${fmt(c)} particles/m³ across ${fmt(l)}–${fmt(h)} µm. Target: ${fmt(t)}–${fmt(u)} µm.`;el('hzStep2').textContent=`Differential number distribution: dN/dd ∝ d^(−${fmt(a)}).`;const power=fmt(1-a);const expression=Math.abs(a-1)<1e-8?`ln(${fmt(u)}/${fmt(t)}) / ln(${fmt(h)}/${fmt(l)})`:`(${fmt(u)}^(${power}) − ${fmt(t)}^(${power})) / (${fmt(h)}^(${power}) − ${fmt(l)}^(${power}))`;el('hzStep3').textContent=`F = ${expression} = ${fmt(f)}`;el('hzStep4').textContent=c===0?'With zero input, the factor describes only the modeled distribution. No observed fraction can be calculated.':`${fmt(f)} × 100 = ${fmt(f*100)}% of the original particles are estimated to fall within the target interval.`;el('hzStep5').textContent=`${fmt(c)} × ${fmt(f)} ≈ ${fmt(estimate)} particles/m³`;el('hzStep6').textContent=`Under the assumed distribution, approximately ${fmt(estimate)} particles/m³ fall within ${fmt(t)}–${fmt(u)} µm. The remaining estimated concentration (${fmt(Math.max(0,c-estimate))} particles/m³) lies outside the target interval but within the original range.`;const scale=Math.max(c,estimate)||1;el('hzOriginalBar').style.width=(100*c/scale)+'%';el('hzEstimateBar').style.width=(100*estimate/scale)+'%';el('hzOriginalValue').textContent=fmt(c);el('hzEstimateValue').textContent=fmt(estimate);const body=el('hzSensitivity');body.replaceChildren();for(const p of [a*.9,a,a*1.1]){const tr=document.createElement('tr');for(const v of [fmt(p),fmt(c*factor(p))]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}}
let hzResetTimer;
el('hzReset').addEventListener('click',(event)=>{event.preventDefault();el('hzMode').value='example';el('hzModel').value='1.6';el('hzA').readOnly=true;for(const id of ['hzMatrix','hzSize','hzFitLo','hzFitHi','hzEvidence'])el(id).value='';el('hzConfirm').checked=false;for(const [id,value] of Object.entries({hzC:45,hzLo:300,hzHi:5000,hzTL:355,hzTH:1000,hzA:1.6})) el(id).value=String(value);updateHz();clearTimeout(hzResetTimer);el('hzResetStatus').textContent='Defaults restored ✓';hzResetTimer=setTimeout(()=>{el('hzResetStatus').textContent='';},3000);});
el('hzCompatibility').addEventListener('click',()=>showSection('categories'));
el('hzBack').addEventListener('click',()=>{showSection('harmonization');el('hzCompatibility').focus({preventScroll:true});el('hzCompatibility').scrollIntoView({block:'center'});});
document.querySelectorAll('#hzPageCalculate input, #hzPageCalculate select').forEach(x=>x.addEventListener('input',()=>{el('hzResetStatus').textContent='';if(x.id==='hzModel'){el('hzA').readOnly=x.value!=='custom';if(x.value!=='custom')el('hzA').value=x.value;}if(x.id!=='hzConfirm')el('hzConfirm').checked=false;updateHz();}));updateHz();

// Switch views without rebuilding form controls or discarding study inputs.
(() => {
  const root = el('harmonizationPanel');
  const menu = [...root.querySelectorAll('.hz-menu button')];
  function show(key, focus) {
    for (const button of menu) {
      const id = button.getAttribute('aria-controls');
      const active = id === 'hzPage' + key;
      el(id).hidden = !active;
      button.setAttribute('aria-pressed', String(active));
    }
    el('hzReturn').hidden = key === 'Calculate';
    if (focus) {
      el('hzNav' + key).focus({preventScroll:true});
      el('harmonizationTitle').scrollIntoView({block:'start'});
    }
  }
  for (const button of menu)
    button.onclick = () => show(button.id.slice(5), false);
  for (const button of root.querySelectorAll('[data-hz-go]'))
    button.onclick = () => show(button.dataset.hzGo, true);
  el('harmonizationTab').addEventListener('click', () => show('Calculate', false));
  el('hzBack').addEventListener('click', () => show('Calculate', false), true);
  function sync() {
    const valid = !el('hzVisual').hidden;
    el('hzPending').hidden = valid;
    el('hzCaution').hidden = !valid;
    el('hzResult').classList.toggle('hz-warning', !valid);
    el('hzModeHelp').textContent = el('hzMode').value === 'study'
      ? 'Study inputs are user-reported. Check the fit and size definition against the original source.'
      : 'The example uses hypothetical values. Keep the target interval within the original size range.';
  }
  new MutationObserver(sync).observe(el('hzVisual'), {attributes:true,attributeFilter:['hidden']});
  sync();
})();
