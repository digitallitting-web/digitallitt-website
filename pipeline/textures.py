"""Tileable PBR texture sets generated from periodic (FFT) noise. No third-party imagery involved.
usage: python textures.py <out_dir>"""
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
N = 1024


def noise(seed, beta=2.0, lo=1, hi=400, ax=1.0, ay=1.0, n=N):
    r = np.random.default_rng(seed)
    f = np.fft.fft2(r.standard_normal((n, n)))
    fx, fy = np.meshgrid(np.fft.fftfreq(n) * n * ax, np.fft.fftfreq(n) * n * ay)
    k = np.sqrt(fx ** 2 + fy ** 2)
    k[0, 0] = 1
    a = k ** (-beta / 2) * (k >= lo) * (k <= hi)
    x = np.real(np.fft.ifft2(f * a))
    x = (x - x.mean()) / x.std()
    return x


def u(x, w=2.2):
    return np.clip(x / (2 * w) + .5, 0, 1)


def normal(h, s):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s
    v = np.dstack([-gx, gy, np.ones_like(h)])
    v /= np.linalg.norm(v, axis=2, keepdims=True)
    return v * .5 + .5


def save(name, rgb=None, h=None, s=6, rough=None):
    if rgb is not None:
        Image.fromarray((np.clip(rgb, 0, 1) * 255 + .5).astype('uint8')).save(f'{OUT}/{name}_c.jpg', quality=90)
    if h is not None:
        Image.fromarray((normal(h, s) * 255 + .5).astype('uint8')).save(f'{OUT}/{name}_n.jpg', quality=90)
    if rough is not None:
        g = np.clip(rough, 0, 1)
        Image.fromarray((np.dstack([np.ones_like(g), g, np.zeros_like(g)]) * 255 + .5).astype('uint8')).save(f'{OUT}/{name}_r.jpg', quality=88)


def mix(a, b, t):
    t = t[..., None] if t.ndim == 2 else t
    return np.array(a) * (1 - t) + np.array(b) * t


yy, xx = np.mgrid[0:N, 0:N] / N


def cells(cols, rows, offset, gap, seed, wob=0.0):
    """running-bond grid -> (mortar mask 0..1, per-cell random, edge distance)"""
    wx, wy = noise(seed + 90, 2.4, 2, 60) * wob, noise(seed + 91, 2.4, 2, 60) * wob
    y = ((yy + wy) % 1) * rows
    r = np.floor(y).astype(int) % rows
    x = (((xx + wx) % 1) * cols + (r % 2) * offset) % cols
    c = np.floor(x).astype(int) % cols
    fx, fy = x - np.floor(x), y - np.floor(y)
    dx = np.minimum(fx, 1 - fx) / cols
    dy = np.minimum(fy, 1 - fy) / rows
    d = np.minimum(dx, dy)
    rnd = np.random.default_rng(seed).random((rows, cols, 3))[r, c]
    m = np.clip((d - gap * .5) / (gap * .7), 0, 1)
    return m * m * (3 - 2 * m), rnd, d


# --- brick (tile = 1.8 m: 8 x 24 courses)
m, r, _ = cells(8, 24, .5, .0055, 3, .0006)
g, g2 = noise(11, 1.4, 4, 500), noise(12, 2.2, 2, 80)
base = mix([.36, .17, .125], [.50, .27, .19], r[..., 0])
base = mix(base, [.23, .125, .11], np.clip(r[..., 1] * 1.8 - 1.15, 0, 1))
base = base * (1 + .11 * g[..., None]) * (1 + .07 * g2[..., None])
save('brick', mix(np.array([.40, .37, .34]) * (1 + .1 * g[..., None]), base, m), m * .75 + g * .05 + r[..., 2] * .16, 5)

# --- paving slabs (tile = 3 m)
m, r, _ = cells(5, 5, .5, .0045, 21, .0004)
g, g2 = noise(22, 1.2, 8, 500), noise(23, 2.4, 1, 40)
c = mix([.36, .355, .35], [.47, .46, .45], r[..., 0]) * (1 + .055 * g[..., None]) * (1 + .09 * g2[..., None])
save('paving', mix(np.array([.17, .165, .16]), c, m), m * .8 + g * .045 + r[..., 1] * .1, 4,
     .62 + .1 * g * .5 - .22 * np.clip(g2, 0, 2) + (1 - m) * .2)

# --- asphalt (tile = 4 m) with damp patches
g, g2, g3 = noise(31, .5, 40, 512), noise(32, 2.6, 1, 24), noise(33, 1.6, 6, 200)
wet = np.clip((g2 - .1) * 1.4, 0, 1)
c = np.array([.105, .107, .115]) * (1 + .22 * g[..., None]) * (1 + .1 * g3[..., None])
save('asphalt', c * (1 - .42 * wet[..., None]), (g * .11 + g3 * .1) * (1 - .8 * wet), 5, .78 - .62 * wet + .05 * g)

# --- cast concrete (tile = 3 m) with board joints and tie holes
g, g2, g3 = noise(41, 1.3, 6, 512), noise(42, 2.6, 1, 30), noise(43, 2.0, 1, 60, 5, .6)
c = np.array([.44, .445, .46]) * (1 + .035 * g[..., None]) * (1 + .06 * g2[..., None]) * (1 + .035 * g3[..., None])
j = np.minimum(np.abs((yy * 2) % 1 - .5) / 2, np.abs((xx * 2) % 1 - .5) / 2)
jm = np.clip((j - .0012) / .0018, 0, 1)
h = jm * .6 + g * .03 + g2 * .05
for cx in (.125, .375, .625, .875):
    for cy in (.125, .375, .625, .875):
        d = np.hypot(xx - cx, yy - cy)
        k = np.clip((d - .006) / .002, 0, 1)
        h -= (1 - k) * .7
        c *= (.62 + .38 * k)[..., None]
save('concrete', c * (.78 + .22 * jm)[..., None], h, 4, .58 + .05 * g + .07 * g2)

# --- oak boards (tile = 1.6 m), grain along v
m, r, _ = cells(8, 1, 0, .003, 51)
sx = (xx * 1 + 0)
g = noise(52, 1.7, 1, 512, .35, 9)          # long streaks
g2 = noise(53, 1.1, 20, 512, .5, 14)
shift = (r[..., 0] * N).astype(int)
g = g[(np.arange(N)[:, None] + shift) % N, np.arange(N)[None, :]]
c = mix([.44, .30, .19], [.60, .43, .29], u(g)) * (1 + .06 * g2[..., None]) * (.84 + .3 * r[..., 1:2])
save('oak', c * (.35 + .65 * m)[..., None], m * .5 + g2 * .05 + g * .05, 3, .52 + .06 * g2)

# --- plaster / painted render (tile = 3 m)
g, g2 = noise(61, 1.6, 6, 400), noise(62, 2.6, 1, 20)
save('plaster', np.array([.80, .79, .77]) * (1 + .025 * g[..., None]) * (1 + .05 * g2[..., None]), g * .06 + g2 * .02, 4)

# --- woven fabric (tile = .25 m)
w = np.sin(xx * 2 * np.pi * 64) * np.sin(yy * 2 * np.pi * 64)
g = noise(71, 1.2, 8, 400)
save('fabric', np.array([.72, .72, .72]) * (1 + .12 * w[..., None]) * (1 + .06 * g[..., None]), w * .3 + g * .05, 3)
print('textures ok')
