"""Run from the modular AquaPlastic folder with Python 3.9 or newer."""
import re, json, shutil, subprocess, sys, tempfile
from pathlib import Path
from html import escape
root=Path.cwd()
app=root/'app'
def stop(msg):sys.exit(msg+' No project files changed.')
if not (root/'build.py').is_file() or not (app/'data/datasets.json').is_file():stop('Run beside build.py in the project folder.')
updates={}
def read(p):return (app/p).read_text(encoding='utf-8-sig')
def dump(x):return json.dumps(x,ensure_ascii=False,indent=2,allow_nan=False)+'\n'
def replace(p,old,new):
    s=updates[p] if p in updates else read(p)
    if s.count(old)!=1:stop('Unexpected layout in '+p+' near '+old[:40]+'.')
    updates[p]=s.replace(old,new)
def aftertitle(view,html):
    p='views/'+view+'.html'
    s=read(p)
    if '</h2>' not in s:stop('Missing heading in '+p)
    updates[p]=s.replace('</h2>','</h2>'+html,1)
pa='water-lookup-pennsylvania.html'
cat=json.loads(read('data/datasets.json'))
prefix='chesapeake-2026-'
existing=[x for x in cat if x['recordKey'].startswith(prefix)]
if len(existing)==15 and (app/pa).exists() and 'cbSurvey2026' in read(pa):
    print('15 Chesapeake records already present. Catalog size:',len(cat));sys.exit()
if existing or (app/pa).exists() or 'value="pennsylvania"' in read('index.html') or any('Microplastics in the Chesapeake Bay Watershed-2.pdf'.replace(' ','-') in str(x) for x in cat):stop('A Chesapeake or Pennsylvania update is already present. Check for overlap.')
if sum(x['recordKey']=='maryland-10' for x in cat)!=1 or sum(x['recordKey'].startswith('new-york-') for x in cat)<57:stop('Expected the New York update and the existing Maryland pilot.')
states={'DC':('Washington, D.C.','washington-dc'),'MD':('Maryland','maryland'),'NY':('New York','new-york'),'PA':('Pennsylvania','pennsylvania'),'VA':('Virginia','virginia')}
sites="""DC|Anacostia River|Washington, D.C.|1100
DC|Potomac River|Washington, D.C.|1100
MD|Patapsco River|Baltimore City|1100
MD|Choptank River|Dorchester County|1101
MD|Nanticoke River|Dorchester County|1100
MD|Susquehanna River Mouth|Harford County|1100
MD|Chesapeake Bay|Talbot County|1100
NY|Susquehanna Headwaters|Otsego County|1111
PA|Big Elk Creek|Chester County|1111
PA|Juniata River|Perry County|1110
PA|Middle Susquehanna River|Dauphin County|1111
PA|East Branch Susquehanna River|Luzerne County|1110
VA|Rappahannock River|Essex County|1100
VA|James River|James City County|1010
VA|York River|Gloucester County|1110"""
source='PennEnvironment and Environment America Research & Policy Centers (2026). Microplastics in the Chesapeake Bay Watershed, Table 1, p. 13.'
url='https://publicinterestnetwork.org/wp-content/uploads/2026/11/Microplastics-in-the-Chesapeake-Bay-Watershed-2.pdf#page=14'
landing='https://environmentamerica.org/center/resources/microplastics-in-the-chesapeake-bay-watershed/'
types=['Fibers','Fragments','Film','Beads']
new=[]
for code,(name,slug) in states.items():
    p='data/water-lookup-'+slug+'.json'
    local=[] if code=='PA' else json.loads(read(p))
    for line in sites.splitlines():
        region,river,place,bits=line.split('|')
        if region!=code:continue
        yes=', '.join(t.lower() for t,b in zip(types,bits) if b=='1')
        no=', '.join(t.lower() for t,b in zip(types,bits) if b=='0')
        r=dict(recordKey=prefix+str(len(new)+1).zfill(2),id=max((x['id'] for x in local),default=-1)+1,state=name,coveragePage=name,river=river,site=place,period='April 2024–October 2026 (survey window)',years=[],matrix='Water',metric='Site screening by particle shape',value='Detected: '+yes+('. Not detected: '+no if no else ''),unit='Presence / non-detection',method='Grab sampling in glass jars followed by membrane filtration',methods=dict(samplingVolume='Six samples per site. Approximately 250–500 mL filtered per sample.',sizeRange='0.45 µm membrane pore size. Validated detection range unspecified.',identification='Visual microscopy (36–56×) and squeeze test. Polymer identity unconfirmed.',qualityChecks='Blanks and independent recounts reported. Site-specific dates and particle concentrations unavailable in Table 1.'),source=source,citation=source,links=[['Survey table',url],['Report overview',landing]],latitude=None,longitude=None,coordinateSource='',resultType='study',resultLabel='Qualitative occurrence',evidence='Chesapeake watershed survey (2026)',occurrence=dict(zip(types,map(int,bits))))
        new.append(r);local.append(r)
    if code!='PA':
        updates[p]=dump(local)
        hp='water-lookup-'+slug+'.html'
        marker='</header>' if code=='NY' else '<main class="shell">'
        replace(hp,marker,marker+f'<p style="padding:10px 14px;background:#e4f5f3;color:#153c49;border-radius:8px"><a style="color:#005a68;font-weight:bold" target="_blank" rel="noopener" href="{pa}?region={code}">Chesapeake survey · {name} detections and watershed comparison ↗</a></p>')
assert [sum(r['occurrence'][t] for r in new) for t in types]==[15,14,7,4]
cat+=new
if len({r['recordKey'] for r in cat})!=len(cat):stop('Duplicate catalog identifier.')
updates['data/datasets.json']=dump(cat)
replace('index.html','<option value="north-carolina">North Carolina</option>','<option value="north-carolina">North Carolina</option><option value="pennsylvania">Pennsylvania</option>')
def insert_js(p,pattern,addition,what):
    s=updates[p] if p in updates else read(p)
    matches=list(re.finditer(pattern,s))
    if len(matches)!=1:
        print('Could not uniquely locate '+what+' in '+p+'. Matching lines:')
        for line in [ln for ln in s.splitlines() if what in ln][:3]:
            pos=line.index(what)
            print(line[max(0,pos-40):pos+95])
        stop('Please share this output.')
    pos=matches[0].end()
    updates[p]=s[:pos]+addition+s[pos:]
for file,var,token,entry in [('js/state-lookup.js','states','pennsylvania',"pennsylvania:'Pennsylvania',"),('js/coverage.js','pages','PA',"PA:'pennsylvania',")]:
    s=read(file)
    start=r"\b(?:const|let|var)\s+"+var+r"\s*=\s*(?:Object\s*\.\s*(?:freeze|seal)\s*\(\s*)?\{"
    for m in re.finditer(start,s):
        body=s[m.end():].split('}',1)[0]
        if re.search(r"""(?:^|,)\s*['"]?"""+token+r"""['"]?\s*:""",body):
            stop('Existing Pennsylvania mapping in '+file+'.')
    insert_js(file,start,entry,var)
view='views/downloads.html'
for pat,rep in [(r'\d+ catalog entries · \d+ state pages',f'{len(cat)} catalog entries · {len(set(x["coveragePage"] for x in cat))} state pages'),(r'Surface water \(\d+\)',f'Surface water ({sum(x["matrix"]=="Water" for x in cat)})')]:
    matches=re.findall(pat,updates.get(view,read(view)))
    if len(matches)!=1:stop('Could not verify download totals.')
    replace(view,matches[0],rep)
link=f'<a href="{pa}?region=all" target="_blank" rel="noopener">Explore the 15-site Chesapeake survey and biological monitoring notes ↗</a>'
replace(view,'<h3>State research catalog</h3>','<h3>State research catalog</h3><p>'+link+' · Filter by Presence / non-detection to export the survey.</p>')
replace('views/dashboard.html','</p></div><section','</p><p>'+link.replace('<a ','<a style="color:inherit;text-decoration:underline" ')+'</p></div><section') if read('views/dashboard.html').count('</p></div><section')==1 else aftertitle('dashboard','<p>'+link.replace('<a ','<a style="color:inherit;text-decoration:underline" ')+'</p>')
aftertitle('quality-assessment','<details class="particle-properties"><summary>Chesapeake survey · how to review the evidence</summary><p>Check replication and polymer identification separately. Six jars per site document sampling effort. Blanks and recounts address contamination and counting consistency. Visual screening and squeezing do not establish polymer identity. Record chemical confirmation as undocumented unless the source supplies it. No score is assigned automatically.</p></details>')
aftertitle('harmonization','<details class="particle-properties"><summary>Chesapeake size terminology · PPAT, slide 9</summary><p>The 2021 Chesapeake guide uses 1 nm to below 1 µm for nanoplastics and 1 µm through 5 mm for microplastics. Use the actual validated detection range for each study. A 0.45 µm filter does not establish detection at 0.45 µm. Site detections cannot be recounted or extrapolated without size-resolved measurements.</p></details>')
aftertitle('comparability','<details class="particle-properties"><summary>Flow conditions and site detections</summary><p>In each record’s additional details, enter baseflow or stormflow when known. Review differences in rainfall and sampling timing. A site detection has no concentration denominator.</p></details>')
insert_js('js/comparability.js',r"""\bconst\s+sides\s*=\s*\[\s*['"]A['"]\s*,\s*['"]B['"]\s*,?\s*\]\s*;?""","""
if([aKey,bKey].some(k=>k?.startsWith('chesapeake-2026-')))add('Site occurrence','The survey records detection by shape. Compare the site matrix only. Concentrations cannot be calculated.','fail');
const cbFlow=sides.map(p=>{const text=val(p,'details');return [/\\bbase[ -]?flow\\b/.test(text),/\\bstorm[ -]?flow\\b/.test(text)].join('/')});
if(cbFlow[0]!==cbFlow[1]||cbFlow.includes('true/true')||[aKey,bKey].includes('maryland-10'))add('Flow conditions','Review flow timing. Separate baseflow and stormflow observations before comparing. Pooled site counts cannot establish event concentrations.','review');""",'sides')
insert_js('js/comparability.js',r"""\bconst\s+keys\s*=\s*\{(?=\s*['"]FTIR fiber identification['"])""","'Flow conditions':['details'],'Site occurrence':['catalog'],",'keys')
updates[pa]="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chesapeake watershed · AquaPlastic</title><style>
*{box-sizing:border-box}body{background:#eff6f7;color:#183c4a;font:16px/1.5 system-ui;margin:0}main{max-width:1100px;margin:auto;padding:14px}header,section{padding:clamp(14px,3vw,26px);border:1px solid #cfdee2;border-radius:14px;background:white;margin-bottom:14px}header{background:#0b384b;color:white}h1,h2,p{margin:0 0 10px}h1{font-size:clamp(24px,4vw,34px)}h2{font-size:21px}small{letter-spacing:.1em;font-weight:700}a{color:#006573}header a{color:#a5f3dd}label{font-weight:600}select,button{max-width:100%;font:inherit;padding:9px;border:1px solid #91aab4;border-radius:7px;background:white;color:#143747;margin:4px}button{cursor:pointer;background:#006c65;color:white}#bars{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:15px;margin:20px 0}.rail{background:#e1eaed;border-radius:5px}.rail div{height:9px;background:#087c72;border-radius:5px}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:9px;border-bottom:1px solid #d9e4e7}thead{background:#ecf4f7}td.hit,td.miss{text-align:center;font-weight:600}.hit{background:#d4f4e8;color:#075a4c}.miss{background:#f5f7f8;color:#495b65}.note{padding:12px;background:#fff6df;border-left:4px solid #c58924;margin:14px 0}summary{font-weight:600;cursor:pointer}details{margin:14px 0}header a{display:inline-block;margin-right:18px}
</style><main id="cbSurvey2026"><header><small>AQUAPLASTIC &nbsp; / &nbsp; CHESAPEAKE BAY</small><h1 id="heading">Watershed survey</h1><p>April 2024 – October 2026 · 15 sites · six samples per site</p><a href="#matrix">Site detections</a><a href="#fish">Biological monitoring</a><a href="#tracking">Source tracking</a></header>
<section id="matrix"><h2>Which particle shapes were observed?</h2>
<label>Region <select id="region"><option value="all">Entire watershed survey</option>OPTIONS</select></label><button id="export">Download selected sites (CSV)</button>
<p id="total" role="status"></p><div id="bars"></div><p>Bars show the share of selected sites with a detection. A site can appear in several categories. ND means the survey did not detect that shape.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Survey results by site"><table><thead><tr><th>Waterway</th><th>Location</th><th>Fibers</th><th>Fragments</th><th>Film</th><th>Beads</th></tr></thead><tbody id="sites"></tbody></table></div>
<p class="note">Visual screening only. These results cannot establish polymer identity, particles per liter or which river has the highest concentration.</p>
<details><summary>Sample collection and quality checks</summary><p>Teams collected six glass jars per site and filtered about 250–500 mL per sample through a 0.45 µm membrane. Analysts inspected particles at 36–56× and used a squeeze test. They also ran blanks and repeated counts on selected filters. The membrane pore size alone cannot establish the smallest particle identified.</p></details>
<p><a href="REPORT" target="_blank" rel="noopener">2026 survey · Table 1 and methods</a> · <a href="LANDING" target="_blank" rel="noopener">Environment America</a></p>
<p id="sediment">Separate Pennsylvania study · <a href="https://doi.org/10.3133/fs20203071" target="_blank" rel="noopener">Bushkill Creek sediment at Easton (USGS)</a></p></section>
<section id="fish"><small>REGIONAL EVIDENCE · SEPARATE FROM SURVEY FILTERS</small><h2>Biological monitoring</h2>
<p>In the tidal Anacostia and Potomac study near Washington, D.C., researchers reported microplastics in the stomachs of <b>23% of fish sampled</b>. Occurrence exceeded <b>25% in young-of-year striped bass</b>. These figures describe fish, not water samples.</p>
<p>The team completed field sampling in the Patuxent and Potomac. The planned laboratory study of striped bass fed mysid shrimp ended before completion. The April update described the Virginia fish analysis as planned, with a report expected in summer 2027.</p>
<small>Kelly Somers · Plastic Pollution Action Team Updates · April 2026 · slides 19, 24, 28</small></section>
<section id="tracking"><h2>Potomac source tracking</h2><p>The 2025 pilot report covers 18 tidal watershed sites (catalog entry maryland-10). It reported fibers as the most frequent shape and polyethylene as the dominant wastewater polymer. Keep cellulose and unconfirmed particles separate from confirmed plastics.</p>
<p>Lower concentrations during stormflow may reflect dilution. Limited replication makes estimates uncertain. Compare corresponding flow conditions and report the sampled volume for each event. A count summed across events cannot establish concentration or pollutant load.</p>
<details><summary>Monitoring and source reduction priorities</summary><p>PPAT recommended integrating water and sediment monitoring and examining plastic type in 20% of samples. This is a monitoring recommendation, not a universal quality threshold. The 2026–2027 strategy was planned to assess source reduction options, including targeted prevention and outreach.</p></details>
<small>Plastic Pollution Action Team Updates · slides 23, 25, 27</small></section></main>
<script id="survey" type="application/json">DATA</script><script>
const get=id=>document.getElementById(id),rows=JSON.parse(get('survey').textContent),types=Object.keys(rows[0].occurrence),region=get('region');
const add=(e,t,s,c='')=>{const a=document.createElement(t);a.textContent=s;a.className=c;e.append(a);return a};
let selected=[];
function render(){
const name=region.selectedOptions[0].text;
selected=rows.filter(r=>region.value==='all'||r.state===name);
get('heading').textContent=region.value==='all'?'Chesapeake watershed survey':name+' · Chesapeake survey';
get('total').textContent=selected.filter(r=>Object.values(r.occurrence).includes(1)).length+' of '+selected.length+' selected sites had at least one reported shape.';
get('sediment').hidden=!['PA','all'].includes(region.value);
get('sites').replaceChildren();get('bars').replaceChildren();
for(const t of types){let n=selected.reduce((a,r)=>a+r.occurrence[t],0),pct=100*n/selected.length;
const card=add(get('bars'),'div','');add(card,'strong',t);add(card,'div',n+' / '+selected.length+' · '+Math.round(pct)+'%');add(add(card,'div','','rail'),'div','').style.width=pct+'%'}
for(const r of selected){const tr=add(get('sites'),'tr','');add(tr,'th',r.river).scope='row';add(tr,'td',r.site===r.state?r.site:r.site+', '+r.state);for(const t of types)add(tr,'td',r.occurrence[t]?'Yes':'ND',r.occurrence[t]?'hit':'miss')}
}
function restore(q){const p=new URLSearchParams(q),v=p.get('region')||(p.get('state')==='Pennsylvania'?'PA':'all');region.value=[...region.options].some(o=>o.value===v)?v:'all';render()}
restore(location.search);window.apRestoreView=restore;
region.onchange=()=>{render();if(location.protocol!=='file:'){const u=new URL(location.href);u.searchParams.set('region',region.value);history.replaceState(null,'',u)}};
get('export').onclick=()=>{const data=[['Record','State','Waterway','Site','Survey period',...types,'Method','Source'],...selected.map(r=>[r.recordKey,r.state,r.river,r.site,r.period,...types.map(t=>r.occurrence[t]?'Detected':'Not detected'),r.methods.identification,r.links[0][1]])];
const csv=data.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\\r\\n');
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='chesapeake-'+region.value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
</script></html>""".replace('OPTIONS',''.join(f'<option value="{code}">{escape(name)}</option>' for code,(name,_) in states.items())).replace('REPORT',url).replace('LANDING',landing).replace('DATA',json.dumps(new,ensure_ascii=False))
backup=Path(tempfile.mkdtemp(prefix='AquaPlastic-before-Chesapeake-',dir=root.parent))
for name in ['app','public']:
    if (root/name).exists():shutil.copytree(root/name,backup/name)
print('Backup:',backup,flush=True)
try:
    for p,s in updates.items():(app/p).write_bytes(s.encode('utf-8'))
    subprocess.run([sys.executable,'build.py'],check=True)
    def embedded(path,key):
        s=(root/'public'/path).read_text(encoding='utf-8-sig')
        return json.loads(re.search('<script id="'+key+'" type="application/json">(.*?)</script>',s,re.S)[1])
    if embedded('index.html','rdData')!=cat or embedded(pa,'survey')!=new:raise ValueError('Catalog verification failed')
    for code,(name,slug) in states.items():
        if code=='PA':continue
        key='water-lookup-'+slug
        if embedded(key+'.html',key)!=json.loads(updates['data/'+key+'.json']):raise ValueError('State build mismatch: '+name)
except BaseException:
    for name in ['app','public']:
        if (backup/name).exists():shutil.copytree(backup/name,root/name,dirs_exist_ok=True)
        if not (backup/name/pa).exists():(root/name/pa).unlink(missing_ok=True)
    raise
print('Verified 15 Chesapeake sites. Total catalog records:',len(cat))
print('Refresh the local site and choose Pennsylvania. Select Entire watershed survey for all sites.')
