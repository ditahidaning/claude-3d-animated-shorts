#!/usr/bin/env python3
"""Fetch CC0 low-poly GLBs (Poly Pizza, licence verified per model page: CC0 only)
+ Poly Haven CC0 textures into engine/assets/cc0/. Writes manifest.json + CREDITS.md.
Usage: python3 scripts/fetch-cc0-assets.py [--max-per-cat 8]"""
import argparse, hashlib, html, json, os, re, sys, urllib.request

UA = {'User-Agent': 'Mozilla/5.0 claude-3d-animated-shorts'}
ROOT = os.path.join(os.path.dirname(__file__), '..', 'engine', 'assets', 'cc0')
CATS = {  # category -> poly.pizza search terms
 'hewan': ['cow', 'chicken', 'horse', 'pig', 'sheep', 'dog', 'cat', 'duck'],
 'alam': ['tree', 'palm tree', 'rock', 'flower', 'bush', 'grass'],
 'bangunan': ['house', 'barn', 'hut', 'fence', 'bridge', 'well'],
 'kendaraan': ['car', 'motorcycle', 'bicycle', 'boat', 'truck', 'bus'],
 'furnitur': ['chair', 'table', 'bed', 'lamp', 'sofa', 'shelf'],
}
TEXTURES = ['aerial_grass_rock', 'coast_sand_01', 'clay_roof_tiles', 'brick_wall_001',
            'brown_mud_rocks_01', 'blue_plaster_wall']  # Poly Haven, CC0

def get(u, binary=False):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60)
    d = r.read()
    return d if binary else d.decode('utf8', 'ignore')

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-') or 'model'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--max-per-cat', type=int, default=8)
    args = ap.parse_args()
    manifest = []
    for cat, terms in CATS.items():
        got, seen = 0, set()
        for term in terms:
            if got >= args.max_per_cat: break
            term_got = 0
            try: page = get(f'https://poly.pizza/search/{urllib.parse.quote(term)}')
            except Exception as e: print('search fail', term, e); continue
            for mid in dict.fromkeys(re.findall(r'/m/([A-Za-z0-9]{6,})', page)):
                if got >= args.max_per_cat or term_got >= 2 or mid in seen: continue
                seen.add(mid)
                try: mp = get(f'https://poly.pizza/m/{mid}')
                except Exception: continue
                if 'CC0' not in mp or 'Public Domain' not in mp: continue  # CC0 only
                m = re.search(r'https://static\.poly\.pizza/[^"]+\.glb', mp)
                if not m: continue
                og = re.search(r'og:title" content="([^"]+)"', mp)
                title = html.unescape(og.group(1)).split(' - Free')[0].strip() if og else term
                author = re.search(r'By ([A-Za-z0-9_ .\-]+)"', mp)
                try: data = get(m.group(0), binary=True)
                except Exception: continue
                if len(data) > 3_000_000 or data[:4] != b'glTF': continue
                name = f'{slug(title)}-{mid}.glb'
                dest = os.path.join(ROOT, cat); os.makedirs(dest, exist_ok=True)
                open(os.path.join(dest, name), 'wb').write(data)
                manifest.append(dict(category=cat, file=f'{cat}/{name}', title=title,
                    author=author.group(1).strip() if author else 'unknown',
                    source=f'https://poly.pizza/m/{mid}', license='CC0 1.0',
                    bytes=len(data), sha256=hashlib.sha256(data).hexdigest()))
                got += 1; term_got += 1; print(cat, name, len(data))
    # Poly Haven textures (CC0): 1k diffuse jpg per id
    for tid in TEXTURES:
        try:
            files = json.loads(get(f'https://api.polyhaven.com/files/{tid}'))
            url = files['Diffuse']['1k']['jpg']['url']
            data = get(url, binary=True)
        except Exception as e: print('texture fail', tid, e); continue
        dest = os.path.join(ROOT, 'tekstur'); os.makedirs(dest, exist_ok=True)
        open(os.path.join(dest, f'{tid}.jpg'), 'wb').write(data)
        manifest.append(dict(category='tekstur', file=f'tekstur/{tid}.jpg', title=tid,
            author='Poly Haven', source=f'https://polyhaven.com/a/{tid}', license='CC0 1.0',
            bytes=len(data), sha256=hashlib.sha256(data).hexdigest()))
        print('tekstur', tid, len(data))
    os.makedirs(ROOT, exist_ok=True)
    json.dump(manifest, open(os.path.join(ROOT, 'manifest.json'), 'w'), indent=1)
    lines = ['# CC0 asset credits', '',
      'All files in this folder are CC0 1.0 (public domain, commercial use OK, no attribution required).',
      'Licence was verified on each model page at fetch time by `scripts/fetch-cc0-assets.py`.',
      'Existing packs in `../props/`: Kenney Furniture Kit (CC0), KayKit Furniture Bits (CC0) — see their LICENSE files.', '',
      '| File | Title | Author | Source | Licence |', '|---|---|---|---|---|']
    lines += [f"| {m['file']} | {m['title']} | {m['author']} | {m['source']} | {m['license']} |" for m in manifest]
    open(os.path.join(ROOT, 'CREDITS.md'), 'w').write('\n'.join(lines) + '\n')
    print('TOTAL', len(manifest), 'assets,', sum(m['bytes'] for m in manifest), 'bytes')

if __name__ == '__main__':
    main()
