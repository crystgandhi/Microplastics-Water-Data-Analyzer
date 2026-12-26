"""Build a portable static site from trusted local AquaPlastic sources."""
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent
APP = ROOT / 'app'
PUBLIC = ROOT / 'public'

def read(path):
    return path.read_text(encoding='utf-8')

def expand(match):
    kind, key = match.groups()
    if kind == 'view':
        return render(APP / 'views' / (key + '.html'))
    if kind == 'data':
        rows = data[key]
        if not isinstance(rows, list) or not rows:
            raise ValueError('Expected a nonempty record list for ' + key)
        if key == 'datasets':
            keys = [row['recordKey'] for row in rows]
            if len(keys) != len(set(keys)):
                raise ValueError('Duplicate recordKey in datasets.json')
        content = json.dumps(rows, ensure_ascii=False, allow_nan=False).replace('<', r'\u003c')
        field = 'rdData' if key == 'datasets' else key
        return f'<script id="{field}" type="application/json">{content}</script>'
    return data[kind][key]

def render(path):
    return re.sub(r'\{\{(view|data|references|policies):([\w-]+)\}\}', expand, read(path))

if __name__ == '__main__':
    data = {p.stem: json.loads(read(p)) for p in (APP / 'data').glob('*.json')}
    pages = {p.name: render(p) for p in APP.glob('*.html')}
    for name, page in pages.items():
        for asset in re.findall(r'(?:href|src)="((?:js|css)/[^"]+|water-lookup-[a-z-]+\.html)"', page):
            if asset not in pages and not (APP / asset).is_file():
                raise FileNotFoundError(asset)
    PUBLIC.mkdir(exist_ok=True)
    for folder in ['css', 'js']:
        shutil.copytree(APP / folder, PUBLIC / folder, dirs_exist_ok=True)
    for name, page in pages.items():
        (PUBLIC / name).write_text(page, encoding='utf-8')
    print(f'Built {len(pages)} pages with {len(data["datasets"])} catalog records in public/')
