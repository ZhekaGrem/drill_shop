"""Текстури різдвяного розпродажу: «Щільний Дріл» чорна і біла (tshirt.glb, розміщення дизайну 7) і сіра боба
«Проклятий вершник» (hoodie-3.glb, проєкція дизайну 11 «на всі груди»). Спершу: node scripts/sale/rasterize-prints.cjs
Запуск: /opt/homebrew/bin/python3.14 scripts/sale/build-textures.py
Пише: 3d/artists/rozprodazh/uv/<stem>-UV.png (повний атлас), public/3d/textures/rozprodazh/<stem>.webp (4096², q94),
mapUrl з ?v= у src/shared/config/sale.json і звіт 3d/artists/rozprodazh/layout.json."""
from pathlib import Path
import hashlib, json, sys, unicodedata
from PIL import Image, ImageChops, ImageOps

Image.MAX_IMAGE_PIXELS = None
FRONT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(FRONT / 'scripts/new-merch'))
from prepare_artwork import load, trim  # noqa: E402
from uv_layout import mesh_mask, atlas  # noqa: E402

NEW_MERCH = FRONT / '3d/artists/prokliatyi/new-merch'  # mesh JSON чинних моделей (scripts/new-merch/export-mesh.cjs)
OUT = FRONT / '3d/artists/rozprodazh'
PRINTS = OUT / 'prints'
UV = OUT / 'uv'
PUBLIC = FRONT / 'public/3d/textures/rozprodazh'
MANIFEST = FRONT / 'src/shared/config/sale.json'


def folder(parent, name):
    return next(p for p in parent.iterdir() if p.is_dir() and unicodedata.normalize('NFC', p.name).strip() == name)


SALE_DIR = folder(Path.home(), 'розпродаж')
RIDER = folder(SALE_DIR, 'худі вершник')  # ті самі файли, що в «новий мерч/футба 6» (перевірено cmp)

# Колір тканини: чорна як у всього «Проклятого»; біла футболка і сіра (темний меланж) боба — нові
CLOTH = {'chorna': (8, 8, 8), 'bila': (244, 244, 244), 'sira': (120, 120, 120)}


def raster(name):
    """Растр SVG з прозорим тлом (rasterize-prints.cjs); чорний текст білої футболки лишається чорним"""
    return trim(Image.open(PRINTS / f'{name}.png').convert('RGBA'))


def ink_dark(im):
    """Світла фарба для чорної тканини → чорна для сірої (поправка власника 2026-12-24): нейтральні пікселі
    інвертуються (біла → майже чорна, сірий растр → темний), кольорові (червоний рот, зелені очі) лишаються."""
    r, g, b, a = im.split()
    hi = ImageChops.lighter(ImageChops.lighter(r, g), b)
    lo = ImageChops.darker(ImageChops.darker(r, g), b)
    neutral = ImageChops.subtract(hi, lo).point(lambda v: 255 if v < 40 else 0)
    inv = ImageOps.invert(hi).point(lambda v: max(12, v))
    rgb = Image.composite(Image.merge('RGB', (inv, inv, inv)), Image.merge('RGB', (r, g, b)), neutral)
    rgb.putalpha(a)
    return rgb


BUILDS = {
    'tshirt-shchilnyi-dril-chorna': ('tshirt', 7, CLOTH['chorna'],
                                     lambda: {'front': raster('shd-chorna-hrudy'), 'back': raster('shd-chorna-spyna')}),
    'tshirt-shchilnyi-dril-bila': ('tshirt', 7, CLOTH['bila'],
                                   lambda: {'front': raster('shd-bila-hrudy'), 'back': raster('shd-bila-spyna')}),
    # load() — як у конвеєрі new-merch, але фарба чорна (ink_dark), бо тканина сіра
    'hoodie-vershnyk-sira': ('hoodie', 11, CLOTH['sira'],
                             lambda: {'front': ink_dark(load(RIDER / 'front-print-4096x5120.png')),
                                      'back': ink_dark(load(RIDER / 'back-upscaled-4104x5120.png'))}),
}


def main():
    UV.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST.read_text())
    by_texture = {p['texture']: p for p in manifest['products'] if p.get('texture')}
    missing = set(by_texture) - set(BUILDS)
    assert not missing, f'У sale.json є texture без збірки: {missing}'
    masks, report = {}, []
    for stem, (kind, number, cloth, sides) in BUILDS.items():
        if kind not in masks:
            masks[kind] = mesh_mask(NEW_MERCH / f'{kind}-mesh.json')
        texture, placements = atlas(kind, sides(), masks[kind], number, NEW_MERCH / f'{kind}-mesh.json', cloth=cloth)
        full = UV / f'{stem}-UV.png'
        texture.save(full)
        runtime = PUBLIC / f'{stem}.webp'
        texture.resize((4096, 4096), Image.Resampling.LANCZOS).save(runtime, 'WEBP', quality=94, method=6)
        sha = hashlib.sha256(runtime.read_bytes()).hexdigest()
        by_texture[stem]['mapUrl'] = f'/3d/textures/rozprodazh/{stem}.webp?v={sha[:12]}'
        report.append({'stem': stem, 'kind': kind, 'layoutOf': number, 'cloth': cloth,
                       'runtimeSha256': sha, 'placements': placements})
        print(f'{stem}: атлас {texture.width}², WebP {runtime.stat().st_size:,} байт', flush=True)
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    (OUT / 'layout.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
