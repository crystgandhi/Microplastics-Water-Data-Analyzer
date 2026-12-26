"""Run from AquaPlastic project root. Updates only the catalog and downloads view, then rebuilds."""
from pathlib import Path
import json, re, sys, subprocess, tempfile, shutil
root=Path.cwd()
data=Path('app/data/datasets.json')
view=Path('app/views/downloads.html')
if not all(p.is_file() for p in (data,view,Path('build.py'),Path('app/water-lookup-texas.html'))):
    sys.exit('Run from the project folder containing build.py and the Texas page.')
records=json.loads(data.read_text(encoding='utf-8-sig'))
citation=('Texas Commission on Environmental Quality, Nonpoint Source Pollution Management in Texas 2023 Annual Report, Galveston Bay tributaries (Fig. 3.13 and accompanying text). USGS (2026), Microplastics in Galveston Bay tributaries, Texas, 2020-2021. https://doi.org/10.5066/P13GHXRE')
row=dict(recordKey='texas-0',id=0,state='Texas',coveragePage='Texas',river='Galveston Bay tributaries',
 site='10 tributary stations, 20 surface-water samples across baseflow and runoff. Maximum at Clear Creek near Friendswood during stormflow.',
 period='June 2020 to September 2021',years=['2020','2021'],matrix='Water',
 metric='Concentration range among detections (>1,000 to 4,760 µm, 18 of 20 samples)',
 value='0.02–6.74 particles/m³',unit='particles/m³',method='Boat-towed net sampling during baseflow and runoff. Mesh opening unverified.',
 methods=dict(samplingVolume='Individual filtered volumes unverified.',sizeRange='Reported range applies only to >1,000 to 4,760 µm. Full analyzed range 300–4,760 µm.',
 identification='Raman spectroscopy. Fraction confirmed unverified.',qualityChecks='Blank corrections and recovery checks unverified.'),
 source=citation,citation=citation,latitude=None,longitude=None,coordinateSource='',
 resultType='concentration',resultLabel='Concentration / surface abundance',evidence='State annual report and USGS data release',
 links=[['Texas 2023 annual report','https://www.tceq.texas.gov/downloads/water-quality/nonpoint/plans-reports/nps-2023-annual-report-sfr-066-23.pdf/%40%40download/file/nps-2023-annual-report-sfr-066-23.pdf#page=34'],['USGS data release','https://doi.org/10.5066/P13GHXRE']])
if row in records: sys.exit('Texas summary already present. No changes made.')
if any(r['recordKey']=='texas-0' or 'galveston' in str(r).lower() or 'P13GHXRE' in str(r).upper() for r in records):
    sys.exit('Possible existing Galveston record. No changes made.')
records.append(row)
waters=sum(r['matrix']=='Water' for r in records)
pages=len({r['coveragePage'] for r in records})
html=view.read_text(encoding='utf-8-sig')
html,n=re.subn(r'\d+ catalog entries · \d+ state pages',f'{len(records)} catalog entries · {pages} state pages',html)
html,m=re.subn(r'Surface water \(\d+\)',f'Surface water ({waters})',html)
if (n,m)!=(1,1):sys.exit('Unexpected download labels. No changes made.')
backup=Path(tempfile.mkdtemp(prefix='AquaPlastic-Texas-backup-',dir=root.parent))
for p in [data,view]:
    (backup/p).parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(p,backup/p)
print('Backup:',backup,flush=True)
try:
    data.write_text(json.dumps(records,ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf-8',newline='\n')
    view.write_text(html,encoding='utf-8',newline='\n')
    subprocess.run([sys.executable,'build.py'],check=True)
    built=Path('public/index.html').read_text(encoding='utf-8')
    result=json.loads(re.search(r'<script id="rdData" type="application/json">(.*?)</script>',built,re.S)[1])
    if result!=records or f'Surface water ({waters})' not in built:raise ValueError('Build verification failed')
except Exception:
    for p in [data,view]:shutil.copy2(backup/p,p)
    print('Original source files restored. Run python build.py to restore public output.')
    raise
print(f'Checked {len(records)} records, {waters} surface-water entries and {pages} state pages.')
