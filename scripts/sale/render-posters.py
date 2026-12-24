"""Постери різдвяного розпродажу: та сама сцена Blender, що в new-merch (build_scene), по одному рендеру переду
і спини для кожного товару з sale.json — і нових текстур, і чинних «Проклятого» (фото карток для фази images).
Blender --disable-autoexec -b -P scripts/sale/render-posters.py -- REPO [--only=slug1,slug2]
Пише 3d/artists/rozprodazh/renders/<slug>-{front,back}.png (1000², прозоре тло)."""
import importlib.util, json, math, sys
from pathlib import Path

import bpy

args = sys.argv[sys.argv.index('--') + 1:]
ROOT = Path(args[0]).resolve()
ONLY = {s for a in args[1:] if a.startswith('--only=') for s in a[len('--only='):].split(',') if s}
RENDERS = ROOT / '3d/artists/rozprodazh/renders'
RENDERS.mkdir(parents=True, exist_ok=True)

# build_scene читає mesh JSON і нормалі з 3d/artists/prokliatyi/new-merch за тим самим argv
spec = importlib.util.spec_from_file_location('new_merch_render', ROOT / 'scripts/new-merch/render-posters.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

sale = json.loads((ROOT / 'src/shared/config/sale.json').read_text())
by_kind = {}
for product in sale['products']:
    if ONLY and product['slug'] not in ONLY:
        continue
    by_kind.setdefault(product['garment'], []).append(product)

for kind, products in by_kind.items():
    garment, color, scene = module.build_scene(kind)
    for product in products:
        texture = ROOT / 'public' / product['mapUrl'].split('?')[0].lstrip('/')
        color.image = bpy.data.images.load(str(texture))
        for side, angle in [('front', 0), ('back', math.pi)]:
            garment.rotation_euler.z = angle
            scene.render.filepath = str(RENDERS / f'{product["slug"]}-{side}.png')
            bpy.ops.render.render(write_still=True)
        print(f'RENDERED {product["slug"]}: front and back from {texture.name}', flush=True)
