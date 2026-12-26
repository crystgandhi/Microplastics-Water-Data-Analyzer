"""Run with Python 3.9+ in the AquaPlastic folder containing build.py."""
import re,sys,json,tempfile,shutil,subprocess,os
from pathlib import Path
from datetime import datetime
root=Path.cwd()
app=root/'app'
if not (root/'build.py').is_file() or not (app/'data/datasets.json').is_file():
    sys.exit('Open the AquaPlastic folder containing build.py and run python add_new_york.py there.')
records=[]
def add(key,river,site,period,years,metric,value,unit,method,volume,size,ident,qc,source,links,kind='concentration'):
    records.append(dict(recordKey='new-york-'+key,id=len(records),state='New York',coveragePage='New York',river=river,site=site,period=period,years=years,matrix='Water',metric=metric,value=value,unit=unit,method=method,methods=dict(samplingVolume=volume,sizeRange=size,identification=ident,qualityChecks=qc),citation=source,source=source,links=links,latitude=None,longitude=None,coordinateSource='',resultType=kind,resultLabel='Observed fibers' if unit=='fibers/L' else 'Study context' if kind=='context' else 'Concentration / surface abundance',evidence=source.split(' · ')[0]))
dep='https://www.nyc.gov/assets/dep/downloads/pdf/about/filtration-avoidance-determination/fad_5.1_watershed_water_quality_annual_report_07-24.pdf#page=92'
for lake,mean,span in [('Kensico',142,'0.3–417'),('Croton',52,'1.8–132')]:
    add(lake.lower(),lake+' Reservoir','Reservoir source water before treatment','2023',['2023'],'Mean of four samples (range '+span+' particles/L)',f'{mean} particles/L','particles/L','Grab sampling and filtration','4 L per sample','>50 µm','Fourier transform infrared spectroscopy (FTIR)','Particles in control blanks indicate possible contamination. Interpret as experimental source-water data.','NYC DEP · 2023 Watershed Water Quality Annual Report, Table 3.15',[['DEP Table 3.15',dep]])
bay='https://www.nynjbaykeeper.org/wp-content/uploads/2019/03/NYNJBaykeeper-Plastics-Report-February-2016-2.pdf#page=15'
for key,river,site,metric,value in [('east','East River','NYC • single highest sample','Maximum floating plastic density','556,484'),('harbor','NY–NJ Harbor Estuary','New York and New Jersey • 18 samples','Mean floating plastic density across sites','256,322')]:
    add(key,river,site,'March–August 2015',['2015'],metric,value+' particles/km²','particles/km²','Manta net sampling at the surface','Area basis','333 µm mesh. Includes pieces above 4.75 mm.','Visual sorting by size and type','All plastic sizes combined. No direct conversion to particles/L.','NY/NJ Baykeeper · Harbor Estuary Plastic Collection Report (2016), Figures 14–16',[['Baykeeper report',bay]])
col='https://news.climate.columbia.edu/2017/08/16/new-york-waters-swimming-in-plastics/'
est='https://hudsonriverpark.org/app/uploads/2021/01/Hudson-River-Foundation-2018.-State-of-the-Estuary-Report.pdf#page=26'
add('estuary','New York Harbor and surrounding waterways','Lamont / Riverkeeper • multiple sites near wastewater discharges','2017 study',['2017'],'Study-wide range reported in the 2018 synthesis','15,000–80,000 particles/L','particles/L','Fine-mesh plankton net','Filtered volume unverified','Lower size limit unverified','Microscopy • polymer confirmation unverified','Secondary summary only. Avoid site attribution or comparison with reservoir samples.','State of the Estuary 2018 · Lim et al. (2017), regional range',[['Estuary report',est],['Columbia field notes',col]])
add('newtown','Newtown Creek','Brooklyn / Queens','2017 study',['2017'],'Qualitative observation','Plastic debris observed','Qualitative','Plankton net','Unverified','Unverified','Microscopy • apparent microbeads','No site concentration assigned. Part of the same Lamont study.','Columbia University · Krajick (2017), New York waterways',[['Columbia field notes',col]],'context')
cary='https://www.caryinstitute.org/education/hudson-data-jam-competition/datasets/new-microplastics-hudson-river-watershed'
sheet='https://docs.google.com/spreadsheets/d/1oG6IiGJgLRVZ1GZque31MB9gVxBIRlkiKaEIdphxCGQ/edit#gid='
def fiber(key,river,site,date,years,metric,value,vol,gid,note):
    add(key,river,site,date,years,metric,value+' fibers/L','fibers/L','Grab sampling in glass jars followed by filtration',vol,'Filter cutoff unverified','Microscopy • observed fibers including anthropogenic fibers','Polymer identity unconfirmed. '+note,'NYSDEC community science · Cary Institute, Microplastics in the Hudson River Watershed',[['NYSDEC spreadsheet',sheet+gid],['Cary Institute',cary]])
for i,value in enumerate('6.476023 6.188398 5.816614 4.709091 3.866917 3.941367 3.97866 8.087895 9.106401'.split(),3):
    month='March April May June July August September October November'.split()[i-3]
    fiber('month-'+str(i),'Hudson River watershed','Peekskill to Staatsburg and tributaries',month+' • 2022–2026 pooled',[],'Monthly watershed mean',value,'Variable volumes','1149568705','Pooled across years and sites. May overlap tributary samples.')
samples=[
('Rondout Creek','Kingston','1946522821',
'230510/870/6/6.896552 230907/940/0/0 240522/960/4/4.166667 240530/960/10/10.41667 240625/940/3/3.191489 240725/950/1/1.052632 240905/1000/6/6 250608/910/11/12.08791 250807/926/14/15.11879 250904/925/6/6.486486 251108/950/8/8.421053 260612/1000/3/3',
'211029/950/1/1.052632 230510/850/9/10.58824 240522/975/1/1.025641 240530/960/6/6.25 240625/930/13/13.97849 240725/950/2/2.105263 240812/1000/0/0 240905/950/0/0 250401/910/11/12.08791 250608/890/22/24.7191 250904/950/11/11.57895 250907/950/8/8.421053 251108/932/9/9.656652 260612/900/3/3.333333 251108/950/10/10.52632'),
('Wallkill River','New Paltz','1005874328',
'230629/910/2/2.197802 230906/950/4/4.210526 240530/940/3/3.191489 240625/940/0/0 240725/950/3/3.157895 250401/950/10/10.52632 250401/950/2/2.105263 260612/950/11/11.57895',
'230629/920/3/3.26087 230906/1000/3/3 231019/950/5/5.263158 240530/975/19/19.48718 240625/925/4/4.324324 240725/950/10/10.52632 260612/950/10/10.52632')]
for river,plant,gid,up,down in samples:
    for where,series in [('Upstream',up),('Downstream',down)]:
        for entry in series.split():
            d,v,n,val=entry.split('/')
            if abs(int(n)*1000/int(v)-float(val))>0.00001:raise ValueError(entry)
            date=datetime.strptime(d,'%y%m%d').date().isoformat()
            note='Volume unit inferred from count and reported rate. '
            if d.startswith('21'):note+='Outside stated 2022–2026 window. Excluded from paired analysis.'
            if series.count(d+'/')>1:note+='Multiple readings on this date retained.'
            fiber(river.split()[0].lower()+'-'+where.lower()+'-'+d+'-'+v+'-'+n,river,where+' of '+plant+' wastewater outfall',date,[date[:4]],'Observed fiber count = '+n,val,v+' mL (inferred)',gid,note)
assert len(records)==57
page="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>New York | AquaPlastic</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f3f8fa;color:#13344a;font:16px/1.5 system-ui}main{max-width:1140px;padding:16px;margin:auto}header,section,article{padding:clamp(15px,3vw,26px);border-radius:14px;background:white;border:1px solid #d6e4eb;margin-bottom:14px}header{background:#083b52;color:white}header a{color:#a4f3e5}small{font-weight:700;letter-spacing:.1em}h1,h2,h3,p{margin:0 0 9px}h1{font-size:clamp(24px,4vw,35px)}h2{font-size:21px}a{color:#05687b}button,select{padding:10px;font:inherit;border-radius:7px;max-width:100%;border:1px solid #8aaeba;background:white;color:#103e53}button{cursor:pointer;background:#006962;color:white;font-weight:bold}label{display:grid;gap:3px;font-weight:600}.controls{display:flex;gap:12px;align-items:end;flex-wrap:wrap;margin-bottom:12px}.bar{display:grid;grid-template-columns:52px 1fr 54px;align-items:center;gap:8px;margin:4px 0}.bar i{background:#09847c;border-radius:0 5px 5px 0;height:14px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:12px}.value{font-size:21px;font-weight:700;color:#006962}article{margin:0;background:#f8fbfc;overflow-wrap:anywhere}summary{cursor:pointer;color:#075f74;font-weight:600}details{margin:10px 0}.note{border-left:4px solid #c38516;background:#fff7e6;padding:10px}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;text-align:right;font-variant-numeric:tabular-nums}th,td{padding:7px;border-bottom:1px solid #d5e1e7}th:first-child,td:first-child{text-align:left}tbody tr:nth-child(even){background:#f0f7fa}
</style>
<main><header><small>AQUAPLASTIC &nbsp; / &nbsp; NEW YORK</small><h1>New York water studies</h1><p>Explore reservoir source water, floating plastics in the harbor and fibers in the Hudson watershed.</p><a href="#hudson">Monthly averages</a> &nbsp; · &nbsp; <a href="#pairs">Upstream and downstream</a></header>
<section><h2>Study records</h2><div class="controls"><label>Water body<select id="waterBody"></select></label><label>Reported unit<select id="unit"></select></label><button id="clear">Reset</button><button id="csv">Download CSV</button></div>
<p id="status" role="status"></p><p class="note">Reservoir samples precede treatment. Keep surface densities separate from counts per liter. Observed fibers may include nonplastic materials.</p>
<div class="grid" id="cards"></div><details id="more"><summary id="label"></summary><div class="grid" id="rest"></div></details></section>
<section id="hudson"><small>NYSDEC &nbsp; / &nbsp; WATERSHED SUMMARY</small><h2>Monthly averages · fibers/L</h2><p>Complete samples pooled across sites and years (2022–2026). Only March through November are reported. These averages can include the tributary samples below.</p><div id="chart"></div></section>
<section id="pairs"><h2>Upstream and downstream · fibers/L</h2><label>Waterway and wastewater outfall<select id="stream"><option value="Rondout Creek">Rondout Creek · Kingston</option><option value="Wallkill River">Wallkill River · New Paltz</option></select></label>
<p>Only matching dates in 2022–2026 are paired. Multiple readings at one site on a date are averaged first. Differences cannot establish treatment efficiency or causation.</p>
<p id="count" role="status"></p><div class="scroll"><table><thead><tr><th>Date</th><th>Upstream</th><th>Downstream</th><th>Down − up</th></tr></thead><tbody id="rows"></tbody></table></div>
<p class="note">The source includes one Rondout downstream reading from October 29, 2021. It remains in the catalog only. Sample volumes are interpreted as mL using counts and reported rates.</p><a href="SOURCE">NYSDEC workbook</a> · <a href="CARY">Sampling methods</a></section></main>
{{data:water-lookup-new-york}}
<script>
const $=id=>document.getElementById(id),data=JSON.parse($('water-lookup-new-york').textContent);
let shown=[];
function node(tag,txt,parent){let e=document.createElement(tag);e.textContent=txt;parent.append(e);return e}
for(const id of ['waterBody','unit']){
 let s=$(id);s.add(new Option(id==='unit'?'All units':'All water bodies',''));
 for(let v of [...new Set(data.map(r=>id==='unit'?r.unit:r.river))].sort())s.add(new Option(v,v));
 s.onchange=()=>render(true);
}
function render(push){
 let u=new URL(location.href);
 for(const id of ['waterBody','unit'])$(id).value?u.searchParams.set(id,$(id).value):u.searchParams.delete(id);
 if(push&&location.protocol!=='file:'){if(parent!==window&&parent.apViewChanged){history.replaceState(null,'',u);parent.apViewChanged(window,u.href,false)}else history.pushState(null,'',u)}
 shown=data.filter(r=>(!$('waterBody').value||r.river===$('waterBody').value)&&(!$('unit').value||r.unit===$('unit').value));
 $('status').textContent=shown.length+' of '+data.length+' records · filters apply to the catalog and CSV only.';
 $('csv').disabled=!shown.length;$('cards').replaceChildren();$('rest').replaceChildren();$('more').open=false;$('more').hidden=shown.length<=6;$('label').textContent='Show '+(shown.length-6)+' more records';
 shown.forEach((r,i)=>{let a=node('article','',$(i<6?'cards':'rest'));node('h3',r.river,a);node('p',r.period,a);node('div',r.value,a).className='value';node('p',r.metric,a);node('p',r.site,a);node('p',r.methods.qualityChecks,a);
 let d=node('details','',a);node('summary','Methods and sources',d);for(let v of [r.method,r.methods.samplingVolume,r.methods.sizeRange,r.methods.identification,r.source])node('p',v,d);
 for(let [title,url] of r.links){let l=node('a',title,d);l.href=url;l.target='_blank';l.rel='noopener';node('br','',d)}});
}
function restore(q){let p=new URLSearchParams(q);for(let id of ['waterBody','unit'])$(id).value=p.get(id)||'';render(false)}
window.apRestoreView=restore;window.onpopstate=()=>restore(location.search);restore(location.search);
$('clear').onclick=()=>{$('waterBody').value=$('unit').value='';render(true)};
$('csv').onclick=()=>{
 const rows=[['ID','Water body','Site','Period','Metric','Result','Unit','Sampling','Volume','Size','Identification','Quality notes','Citation','Links'],...shown.map(r=>[r.recordKey,r.river,r.site,r.period,r.metric,r.value,r.unit,r.method,r.methods.samplingVolume,r.methods.sizeRange,r.methods.identification,r.methods.qualityChecks,r.source,r.links.map(l=>l[1]).join(' | ')])];
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\\ufeff'+rows.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\\r\\n')],{type:'text/csv'}));a.download='aquaplastic-new-york.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
for(let r of data.filter(r=>r.river==='Hudson River watershed')){
 const b=node('div','',$('chart'));b.className='bar';node('span',r.period.slice(0,3),b);node('i','',b).style.width=parseFloat(r.value)*10+'%';node('b',parseFloat(r.value).toFixed(2),b)
}
function pairs(){
 let groups=new Map();$('rows').replaceChildren();
 for(let r of data.filter(r=>r.river===$('stream').value&&r.period>='2022'&&r.period<'2027')){
 if(!groups.has(r.period))groups.set(r.period,[[],[]]);groups.get(r.period)[r.site.startsWith('Up')?0:1].push(parseFloat(r.value))}
 for(let [date,g] of [...groups].sort())if(g.every(a=>a.length)){
 let [a,b]=g.map(v=>v.reduce((x,y)=>x+y,0)/v.length),tr=node('tr','',$('rows'));node('td',date,tr);for(let v of [a,b,b-a])node('td',v.toFixed(2),tr)}
 $('count').textContent=$('rows').children.length+' matched dates · differences calculated before rounding';
}
$('stream').onchange=pairs;pairs();
</script></html>""".replace('SOURCE',sheet+'1610630348').replace('CARY',cary)
def load(path):return (app/path).read_text(encoding='utf-8-sig')
def dump(rows):return json.dumps(rows,ensure_ascii=False,indent=2,allow_nan=False)+'\n'
def change(text,pattern,replacement):
    out,n=re.subn(pattern,replacement,text)
    if n!=1:sys.exit('Unexpected app structure at '+pattern+'. Nothing changed.')
    return out
catalog=json.loads(load('data/datasets.json'))
newFiles={'water-lookup-new-york.html':page,'data/water-lookup-new-york.json':dump(records)}
html='water-lookup-new-york.html'
data='data/water-lookup-new-york.json'
preview=page.replace('{{data:water-lookup-new-york}}','<script id="water-lookup-new-york" type="application/json">'+json.dumps(records,ensure_ascii=False).replace('<',r'\u003c')+'</script>')
def stop(path):
    sys.exit('Existing New York content differs in '+str(path)+'. Nothing changed. Keep this file and share this message.')
for f in [app/html,root/'public'/html]:
    if f.exists():
        content=f.read_text(encoding='utf-8-sig').strip()
        if content not in (page.strip(),preview.strip()):stop(f)
        print('Recognized', 'standalone preview' if content==preview.strip() else 'source template',f)
if (app/data).exists() and json.loads(load(data))!=records:stop(app/data)
known={r['recordKey']:r for r in records}
seen=set()
for row in catalog:
    k=row['recordKey']
    if k in known or row.get('coveragePage')=='New York':
        if k in seen or known.get(k)!=row:stop('app/data/datasets.json at '+k)
        seen.add(k)
print('Verified',len(seen),'existing New York records. Adding',len(records)-len(seen))
catalog.extend(r for r in records if r['recordKey'] not in seen)
index=load('index.html')
lookup=load('js/state-lookup.js')
coverage=load('js/coverage.js')
def ensure(src,marker,conflict,anchor,path):
    if re.search(conflict,src):
        if src.count(marker)!=1 or len(re.findall(conflict,src))!=1:stop(path)
        return src
    return change(src,anchor,lambda m:marker+m[0] if path=='app/index.html' else m[0]+marker)
index=ensure(index,'<option value="new-york">New York</option>',r"""value\s*=\s*['"]new-york['"]""",'<option value="north-carolina">','app/index.html')
lookup=ensure(lookup,"'new-york':'New York',",r"""['"]new-york['"]\s*:""",r'const states\s*=\s*\{','app/js/state-lookup.js')
coverage=ensure(coverage,"NY:'new-york',",r"""\bNY['"]?\s*:\s*['"]""",r'const pages\s*=\s*\{','app/js/coverage.js')
view=change(load('views/downloads.html'),r'\d+ catalog entries · \d+ state pages',f'{len(catalog)} catalog entries · {len(set(r["coveragePage"] for r in catalog))} state pages')
view=change(view,r'Surface water \(\d+\)',f'Surface water ({sum(r["matrix"]=="Water" for r in catalog)})')
view=re.sub(r'the (?:four|five|\d+) supplied state pages','the listed state pages',view)
changes={**newFiles,'data/datasets.json':dump(catalog),'views/downloads.html':view,
'index.html':index,'js/state-lookup.js':lookup,'js/coverage.js':coverage}
changes={p:v for p,v in changes.items() if not (app/p).exists() or load(p)!=v}
if not changes and (root/'public'/html).is_file() and (root/'public/index.html').is_file():
    if all((root/'public'/p).is_file() and (root/'public'/p).read_text(encoding='utf-8-sig')==load(p) for p in ['js/coverage.js','js/state-lookup.js']):
        built=(root/'public/index.html').read_text(encoding='utf-8-sig')
        match=re.search('<script id="rdData" type="application/json">(.*?)</script>',built,re.S)
        if match and json.loads(match[1])==catalog and '<option value="new-york">' in built and (root/'public'/html).read_text(encoding='utf-8-sig').strip()==preview.strip():
            print('New York already installed and verified. All 57 records present. No changes needed.')
            sys.exit(0)
if len(set(r['recordKey'] for r in catalog))!=len(catalog):sys.exit('Duplicate keys. Nothing changed.')
backup=Path(tempfile.mkdtemp(prefix='AquaPlastic-before-NY-',dir=root.parent))
print('Backup:',backup,flush=True)
for name in ['app','public']:
    if (root/name).is_dir():shutil.copytree(root/name,backup/name)
try:
    for path,content in changes.items():(app/path).write_bytes(content.encode('utf-8'))
    subprocess.run([sys.executable,'build.py'],check=True)
    for name,key,expected in [('index','rdData',catalog),('water-lookup-new-york','water-lookup-new-york',records)]:
        built=(root/'public'/(name+'.html')).read_text(encoding='utf-8')
        if json.loads(re.search('<script id="'+key+'" type="application/json">(.*?)</script>',built,re.S)[1])!=expected:raise ValueError('Build mismatch')
except BaseException:
    for name in ['app','public']:
        if (backup/name).is_dir():shutil.copytree(backup/name,root/name,dirs_exist_ok=True)
    for p in [app/x for x in newFiles]+[root/'public/water-lookup-new-york.html']:
        if not (backup/p.relative_to(root)).exists():p.unlink(missing_ok=True)
    raise
print('New York installed. Open index.html#new-york on your local server. Refresh with Ctrl+Shift+R.')
