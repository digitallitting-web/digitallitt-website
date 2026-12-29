"""Encodes the baked float lightmaps as sRGB WebP. The runtime multiplies by `SCALE` (see src/components/journey/world/baked.ts).
usage: python lightmaps.py <work_dir> <public_dir>"""
import sys, os
import numpy as np
from PIL import Image

W, P = sys.argv[1:3]
SCALE = {'street_a': 3.0, 'street_b': 3.0, 'office': 5.0}
os.makedirs(P + '/models', exist_ok=True)
rng = np.random.default_rng(4)
for n, s in SCALE.items():
    a = np.load(f'{W}/out/lm_{n}.npy').astype('float32') / s
    a = np.clip(a, 0, 1)
    e = np.where(a <= .0031308, a * 12.92, 1.055 * np.power(np.maximum(a, 1e-6), 1 / 2.4) - .055)
    e = np.clip(e * 255 + rng.random(e.shape) - .5, 0, 255).round().astype('uint8')
    f = f'{P}/models/light-{n.replace("_", "-")}.webp'
    Image.fromarray(e).save(f, quality=90, method=5)
    print(os.path.basename(f), os.path.getsize(f) // 1024, 'KB', a.shape)
