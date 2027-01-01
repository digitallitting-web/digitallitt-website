"""Turns the renders into the files the website serves.
   python optimise.py <renders_dir> [fallback_dir ...]   (needs Pillow; writes public/scenes and public/photos)"""
import os, sys
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
SRC = sys.argv[1:]
SCENES = 'strategy branding website content seo local management marketing performance conversion leads crm analytics'.split()


def find(n):
    return next((f'{d}/{n}.png' for d in SRC if os.path.exists(f'{d}/{n}.png')), None)


def save(im, path, q, w=None):
    if w and im.width != w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(f'{ROOT}/{path}'), exist_ok=True)
    im.convert('RGB').save(f'{ROOT}/{path}', quality=q, method=6)


for s in SCENES:
    on, off = find(f'{s}-on'), find(f'{s}-off')
    if on:
        save(Image.open(on), f'scenes/{s}.webp', 86, 1200)
    if off:
        save(Image.open(off), f'scenes/{s}-off.webp', 74, 760)
    elif on:  # until the unlit exposure is rendered
        save(Image.open(on).convert('RGB').point(lambda v: v * .16), f'scenes/{s}-off.webp', 70, 760)
if find('site-strip'):
    save(Image.open(find('site-strip')), 'scenes/site-strip.webp', 78, 700)
# product photographs used inside the example interfaces and projects
for n in ('cups', 'pack', 'shelf'):
    f = find(f'{n}-on')
    if f:
        im = Image.open(f)
        save(im, f'photos/p-{n}.webp', 84, 1000)
        save(im, f'photos/p-{n}-sm.webp', 78, 420)
# photographs of the scale models (models.py)
for n, q, w in (('shop-build', 82, 1920), ('shop-find', 82, 1920), ('shop-win', 82, 1920), ('shop-grow', 84, 1920), ('hyderabad', 84, 2400), ('pencils', 84, 1500), ('scales', 84, 1860), ('answer', 84, 1860), ('rupee', 84, 1920), ('table', 76, 1920), ('piles', 84, 1860), ('chairs', 84, 1860)):
    f = find('city' if n == 'hyderabad' else n)
    if f:
        save(Image.open(f), f'photos/{n}.webp', q, w)
if find('lens'):  # the only one with a see-through background
    im = Image.open(find('lens')).convert('RGBA')
    im.resize((900, 900), Image.LANCZOS).save(f'{ROOT}/photos/lens.webp', quality=86, method=6)
if find('keys'):  # wide for the section on Our Work, cropped for the article
    im = Image.open(find('keys'))
    save(im, 'photos/keys-wide.webp', 84, 1860)
    save(im.crop((im.width - im.height * 3 // 2, 0, im.width, im.height)), 'photos/keys.webp', 84, 1200)
