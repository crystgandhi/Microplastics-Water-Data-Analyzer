"""Run from the AquaPlastic project root. Preview by default. Use --apply or --undo."""
import argparse, json, os, subprocess, sys
from pathlib import Path
from datetime import datetime
from uuid import uuid4

ROOT = Path.cwd()
BASE = ROOT / 'local-work'
GROUPS = {
    'patches': '''AquaPlastic-Seasonal-Analysis.patch AquaPlastic-NY-Research.patch
    add-galveston-bay-record.patch add-neuse-sediment-record.patch
    add-pennsylvania-and-truckee-records.patch add-truckee-river-records.patch''',
    'experiments/experiment-5': '''Experiment5_Error_Diagnostic Experiment5_Log_Transformation_Comparison
    Experiment5_Source_Audit Experiment5_Target_Sensitivity''',
    'experiments/models': '''Great_Lakes_Small_Fraction_Model microplastics-first-ml-results
    microplastics-third-ml-results microplastics-watershed-characteristics
    microplastics-discharge-precipitation''',
    'research/milwaukee': '''Milwaukee_Model_Diagnostic.md Milwaukee_Source_Verification
    microplastics-milwaukee-external-results microplastics-milwaukee-validation-candidates''',
    'research/northeast': '''Northeast_Alternative_Watershed_Candidates Northeast_Approximate_Inputs.csv
    Northeast_Boundary_Review Northeast_Count_Passed_Input_Review Northeast_Count_Reconciliation
    Northeast_Data_Quality_Review Northeast_Expanded_Precipitation Northeast_Input_Readiness
    Northeast_Precipitation_Matches Northeast_Predictor_Source_Comparison Northeast_Small_Fraction_Screening
    Northeast_Watershed_Boundary_Check Northeast_Watershed_Input_Expansion Northeast_Watershed_Matches
    aqua-northeast-validation''',
    'research/maryland': 'maryland-microplastics-measurements.csv',
    'research/reports': 'APP_2.pdf Environment-New-York-FY26-annual-report_Dec26.pdf',
}
ITEMS = {name: BASE / folder / name for folder, names in GROUPS.items() for name in names.split()}

def git(*args):
    return subprocess.check_output(['git',*args],cwd=ROOT)

def exists(path):
    return os.path.lexists(path)

def linked(p):
    return p.is_symlink() or bool(getattr(p.lstat(),'st_file_attributes',0) & 1024) or p.is_mount()

def unsafe(src,dst):
    if exists(dst): return 'destination exists'
    for p in (src,dst):
        while p != ROOT:
            if exists(p) and linked(p): return 'link or mount'
            if p not in (src,dst) and exists(p) and (not p.is_dir() or exists(p/'.git')):
                return 'invalid parent or nested repository'
            p=p.parent
    if git('ls-files','-z','--',src.relative_to(ROOT).as_posix(),dst.relative_to(ROOT).as_posix()):
        return 'tracked file or directory'
    if src.is_dir():
        def fail(e): raise e
        for current,dirs,files in os.walk(src,onerror=fail):
            if '.git' in dirs+files or any(linked(Path(current)/n) for n in dirs+files):
                return 'contains a link, mount or repository'
    return ''

def references(names):
    # Avoid breaking references in application code and project-level scripts.
    paths=[p for p in ROOT.iterdir() if p.is_file() and p.resolve()!=Path(__file__).resolve()]
    for folder in ('app','scripts','tools','tests'):
        base=ROOT/folder
        if base.is_dir() and not linked(base):
            for parent,dirs,files in os.walk(base):
                dirs[:]=[n for n in dirs if n not in ('.git','node_modules') and not linked(Path(parent)/n)]
                paths.extend(Path(parent)/f for f in files)
    found={}
    for p in paths:
        if p.suffix.lower() not in '.py .js .jsx .ts .tsx .mjs .cjs .html .css .json .ps1 .cmd .bat .sh .yml .yaml .toml'.split() or linked(p): continue
        s=p.read_text(encoding='utf-8',errors='ignore').casefold()
        for name in names:
            if name.casefold() in s: found[name]=p.relative_to(ROOT)
    return found

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--apply',action='store_true')
    mode.add_argument('--undo',action='store_true',help='Restore files from the latest cleanup')
    args=parser.parse_args()
    if Path(os.fsdecode(git('rev-parse','--show-toplevel')).strip()).resolve()!=ROOT.resolve() or not (ROOT/'build.py').is_file() or not (ROOT/'app/data/datasets.json').is_file():
        sys.exit('Run from the AquaPlastic Git root containing build.py and app/data/datasets.json.')
    if exists(BASE) and (linked(BASE) or not BASE.is_dir() or exists(BASE/'.git')):
        sys.exit('Unsafe local-work directory. No changes.')
    undo=args.undo
    logs=sorted(BASE.glob('moves-*.jsonl'),key=lambda p:p.stat().st_mtime_ns,reverse=True)
    if undo:
        if not logs: sys.exit('No pending cleanup to undo.')
        log=logs[0]
        if linked(log): sys.exit('Unsafe log.')
        names=[json.loads(line) for line in log.read_text(encoding='utf-8').splitlines()]
        if not all(n in ITEMS for n in names): sys.exit('Unexpected log entry.')
        names=list(reversed(names))
    else:
        names=[n for n in ITEMS if exists(ROOT/n)]
        refs=references(names)
        log=BASE/('moves-'+datetime.now().strftime('%Y%m%d-%H%M%S')+'-'+uuid4().hex[:8]+'.jsonl')
    plan=[]
    blocked=0
    for name in names:
        src,dst=ROOT/name,ITEMS[name]
        if undo: src,dst=dst,src
        if not exists(src) and exists(dst): continue
        reason=unsafe(src,dst) if exists(src) else 'missing source'
        if not undo and name in refs: reason='referenced by '+str(refs[name])
        if reason:
            print('SKIP',name,'-',reason)
            blocked+=1
            continue
        plan.append((src,dst))
        print(src.relative_to(ROOT),'->',dst.relative_to(ROOT))
    if undo and blocked: sys.exit('Resolve conflicts first. No files restored.')
    if not (args.apply or undo):
        print('Preview only.',len(plan),'moves.',blocked,'skipped. Review paths before using --apply.')
        return
    if not plan and not undo:
        print('No eligible items.');return
    BASE.mkdir(exist_ok=True)
    if not undo: log.touch(exist_ok=False)
    for src,dst in plan:
        dst.parent.mkdir(parents=True,exist_ok=True)
        reason=unsafe(src,dst)
        if reason: sys.exit('Stopped: '+reason)
        if not undo:
            with log.open('a',encoding='utf-8') as f:
                f.write(json.dumps(src.name)+'\n')
                f.flush()
                os.fsync(f.fileno())
        src.rename(dst)
    if undo:
        log.rename(log.with_suffix('.restored-'+uuid4().hex[:8]))
    print('Restored' if undo else 'Moved',len(plan),'items. No Git staging or commits.')
    if not undo: print('Keep the undo log:',log.relative_to(ROOT))

if __name__=='__main__': main()
