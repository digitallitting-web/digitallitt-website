"""Path-traced photographs of scale models: the little shop at four times of day, a model of Hyderabad, thirteen used
pencils and three covers for articles. Same studio, same materials and same lamp as stills.py.
usage: python models.py <work_dir> <shop-build|shop-find|shop-win|shop-grow|city|pencils|keys|scales|answer|rupee|table|piles|chairs> [--w 1920] [--h 1080] [--spp 64] [--out dir]
<work_dir> is the folder stills.py uses."""
import bpy, bmesh, json, sys, os, math, random, argparse
ap = argparse.ArgumentParser()
ap.add_argument('work'); ap.add_argument('want')
ap.add_argument('--w', type=int, default=1920); ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--spp', type=int, default=64); ap.add_argument('--out')
A = ap.parse_args()
sys.argv = ['stills.py', A.work, 'none', '--spp', str(A.spp)] + (['--out', A.out] if A.out else [])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector, Matrix
import kit, props, stills as st
from kit import Mesh, mat, leaves, spline, POTS_HI, MATS
from stills import real, glass, light, put, picture, node, phone

pi = math.pi


def common():
    """weathered, hand-painted surfaces of a scale model"""
    st.surfaces('build')
    real('plaster_raw', (.50, .46, .42), .9, bump=.45, scale=22, vary=.05, spread=.12)
    real('render', (.80, .125, .035), .72, bump=.28, scale=20, vary=.08, spread=.09)
    real('render_b', (.035, .19, .15), .72, bump=.28, scale=20, vary=.08, spread=.09)
    real('trim', (.80, .75, .66), .6, bump=.25, scale=24, spread=.05)
    real('wood_green', (.018, .13, .095), .42, bump=.2, scale=26, spread=.1)
    real('tin', (.50, .51, .52), .38, .9, bump=.12, scale=18, vary=.12, spread=.08)
    real('rubber', (.018, .018, .02), .75, bump=.15, scale=40)
    real('tank', (.016, .017, .02), .42, bump=.06, scale=14)
    real('cloth_a', (.82, .78, .70), .9, bump=.3, scale=70)
    real('cloth_b', (.02, .15, .11), .9, bump=.3, scale=70)
    real('bark', (.14, .085, .055), .9, bump=.8, scale=14, spread=.2)
    real('leaf_a', (.055, .17, .045), .55, scale=30); real('leaf_b', (.10, .25, .06), .55, scale=30); real('leaf_c', (.03, .11, .045), .6, scale=30)
    real('soil', (.09, .055, .035), .95, bump=.9, scale=40)
    real('carton', (.50, .33, .18), .85, bump=.15, scale=40, spread=.06)
    real('yellow', (.86, .50, .03), .3, bump=.04, scale=18, coat=.5)
    mat('road', (.34, .33, .35), .9, tex='asphalt', tile=1.3, nrm=.9)
    mat('pave', (.86, .80, .74), .85, tex='paving', tile=1.5, nrm=.9)
    mat('oakb', (.66, .50, .36), .45, tex='oak', tile=1.8, nrm=.5)
    m = real('pane', (.02, .03, .04), .06, scale=6, vary=.03, spread=0, coat=1)


def glow(name, color, k):
    return mat(name, color, emit=k)


def sun(frm, to, e, angle, color):
    o = light(frm, to, e, 0, color, kind='SUN')
    o.data.angle = math.radians(angle)
    return o


def wall(color, k=1.0):
    """a painted studio wall that runs into the table in one curve"""
    m = real('back', color, .9, bump=.06, scale=3, vary=.04, spread=.018)
    M = Mesh('back')
    pts = [(14, -.36)] + [(-6.2 + 3.2 * math.cos(a), 2.84 - 3.2 * math.sin(a)) for a in [pi / 2 - i * pi / 2 / 14 for i in range(15)]][::1]
    prof = [(16, -.36)] + [(-6.0 - 3.0 * math.sin(a), 2.64 - 3.0 * math.cos(a)) for a in [i * pi / 2 / 16 for i in range(17)]] + [(-9.0, 16)]
    run, s = 0, [0]
    for (z0, y0), (z1, y1) in zip(prof, prof[1:]):
        run += math.hypot(z1 - z0, y1 - y0); s.append(run)
    for i in range(len(prof) - 1):
        (z0, y0), (z1, y1) = prof[i], prof[i + 1]
        M.face('back', [(-30, y0, z0), (30, y0, z0), (30, y1, z1), (-30, y1, z1)], True, uv=[(-30 / 5.5, s[i] / 5.5), (30 / 5.5, s[i] / 5.5), (30 / 5.5, s[i + 1] / 5.5), (-30 / 5.5, s[i + 1] / 5.5)])
    M.build()


def mark(M, disc, bowl, x, y, z, s, d=.02):
    """the invented shop's sign: a sun resting in a bowl"""
    n = 40
    for m, pts in ((disc, [(x + .21 * s * math.cos(2 * pi * i / n), y + .21 * s + .21 * s * math.sin(2 * pi * i / n)) for i in range(n)]),
                   (bowl, [(x - .5 * s * math.cos(pi * i / n), y - .5 * s * math.sin(pi * i / n)) for i in range(n + 1)])):
        M.face(m, [(a, b, z + d) for a, b in pts])
        for (a, b), (c, e) in zip(pts, pts[1:] + pts[:1]):
            M.face(m, [(a, b, z), (c, e, z), (c, e, z + d), (a, b, z + d)])


def window(M, x0, x1, y0, y1, z, lit=None, frame='trim', bars=(1, 1)):
    M.box(lit or 'pane', x0, x1, y0, y1, z - .12, z - .10)
    if lit:
        M.box('cloth_a', x0, x0 + (x1 - x0) * .2, y0, y1, z - .09, z - .085)
        M.box('cloth_a', x1 - (x1 - x0) * .2, x1, y0, y1, z - .09, z - .085)
    t = .045
    for a in ((x0 - t, x1 + t, y0 - t, y0), (x0 - t, x1 + t, y1, y1 + t), (x0 - t, x0, y0, y1), (x1, x1 + t, y0, y1)):
        M.cbox(frame, (a[0] + a[1]) / 2, (a[2] + a[3]) / 2, z + .01, a[1] - a[0], a[3] - a[2], .1, .008)
    for i in range(bars[0]):
        x = x0 + (x1 - x0) * (i + 1) / (bars[0] + 1)
        M.cbox(frame, x, (y0 + y1) / 2, z - .04, .026, y1 - y0, .04, .005)
    for i in range(bars[1]):
        y = y0 + (y1 - y0) * (i + 1) / (bars[1] + 1)
        M.cbox(frame, (x0 + x1) / 2, y, z - .04, x1 - x0, .026, .04, .005)


def louvre(M, m, x0, x1, y0, y1, z, out=0):
    """a wooden window shutter, standing a little open"""
    w, h = x1 - x0, y1 - y0
    for a, b, c, d in ((x0, x0 + .05, y0, y1), (x1 - .05, x1, y0, y1), (x0, x1, y0, y0 + .05), (x0, x1, y1 - .05, y1)):
        M.cbox(m, (a + b) / 2, (c + d) / 2, z, b - a, d - c, .04, .006)
    n = int(h / .06)
    for i in range(1, n):
        M.cbox(m, (x0 + x1) / 2, y0 + h * i / n, z, w - .09, .05, .012, .003, rx=-.6)


def wallwith(M, m, x0, x1, y0, y1, z0, z1, holes):
    """a wall with openings, as thick as z1 - z0"""
    xs = sorted({x0, x1, *[h[0] for h in holes], *[h[1] for h in holes]})
    ys = sorted({y0, y1, *[h[2] for h in holes], *[h[3] for h in holes]})
    for a, b in zip(xs, xs[1:]):
        for c, d in zip(ys, ys[1:]):
            if not any(h[0] <= a and b <= h[1] and h[2] <= c and d <= h[3] for h in holes):
                M.face(m, [(a, c, z1), (b, c, z1), (b, d, z1), (a, d, z1)])
    for a, b, c, d in holes:
        M.face(m, [(a, c, z0), (a, c, z1), (a, d, z1), (a, d, z0)][::-1]); M.face(m, [(b, c, z1), (b, c, z0), (b, d, z0), (b, d, z1)][::-1])
        M.face(m, [(a, d, z1), (b, d, z1), (b, d, z0), (a, d, z0)][::-1]); M.face(m, [(a, c, z0), (b, c, z0), (b, c, z1), (a, c, z1)][::-1])


def shutter(M, x0, x1, top, bottom, z):
    """a rolling steel shutter, pulled down to `bottom`"""
    M.tube('tin', [(x0 - .03, top + .05, z + .02), (x1 + .03, top + .05, z + .02)], .085, 20)
    y, n = top, 0
    prof = []
    while y > bottom:
        prof.append((y, z + .016 * (1 - math.cos(n * pi / 2)))); y -= .0125; n += 1
    for (a, p), (b, q) in zip(prof, prof[1:]):
        M.face('tin', [(x0, b, q), (x1, b, q), (x1, a, p), (x0, a, p)], True)
    if prof:
        M.cbox('tin', (x0 + x1) / 2, bottom, z + .02, x1 - x0, .05, .05, .008)


def awning(M, x0, x1, y, z, out=.62, drop=.34, n=11, a='cloth_a', b='cloth_b'):
    w = (x1 - x0) / n
    for i in range(n):
        m, p, q = (a, b)[i % 2], x0 + i * w, x0 + (i + 1) * w
        seg = 6
        for j in range(seg):
            s, t = j / seg, (j + 1) / seg
            sag = lambda u: -.035 * math.sin(pi * u)
            A_, B_ = (y - drop * s + sag(s), z + out * s), (y - drop * t + sag(t), z + out * t)
            M.face(m, [(p, B_[0], B_[1]), (q, B_[0], B_[1]), (q, A_[0], A_[1]), (p, A_[0], A_[1])], True)
            M.face(m, [(p, A_[0] - .008, A_[1]), (q, A_[0] - .008, A_[1]), (q, B_[0] - .008, B_[1]), (p, B_[0] - .008, B_[1])], True)
        e = [(p + w * k / 10, y - drop - .085 - .045 * math.sin(pi * k / 10), z + out + .004) for k in range(11)]
        M.face(m, [*e, (q, y - drop, z + out), (p, y - drop, z + out)])
        M.face(m, [*[(u, v, r - .01) for u, v, r in e], (q, y - drop, z + out - .01), (p, y - drop, z + out - .01)][::-1])
    for x in (x0 + .04, x1 - .04):
        M.tube('tin', [(x, y - drop - .42, z + .01), (x, y - drop, z + out - .02)], .012, 8)
    M.tube('tin', [(x0, y - drop, z + out - .01), (x1, y - drop, z + out - .01)], .014, 10)


def pot(M, m, kind, x, y, z, s, seg=48):
    M.lathe(m, POTS_HI[kind], (x, y, z), seg, s)


def planter(M, x, z, s=1.0, seed=1, y=0):
    M.lathe('persimmon_raw', [(0, 0), (.12 * s, 0), (.155 * s, .24 * s), (.175 * s, .24 * s), (.175 * s, .29 * s), (.15 * s, .29 * s), (.14 * s, .25 * s), (0, .25 * s)], (x, y, z), 40)
    leaves(M, ['leaf_a', 'leaf_b', 'leaf_c'], (x, y + .46 * s, z), .2 * s, int(240 * s), .09 * s, seed, 1.1)


def tree(M, x, z, h, r, seed, n=5200):
    rnd = random.Random(seed)
    trunk = spline([(x, -.02, z), (x + .05, h * .25, z), (x - .04, h * .45, z + .03), (x + .02, h * .62, z)], 6)
    M.tube('bark', trunk, .075, 12)
    for i in range(9):
        a = i * 2.4
        p = (x + math.cos(a) * r * .62, h * .62 + r * rnd.uniform(.1, .8), z + math.sin(a) * r * .55)
        M.tube('bark', spline([(x, h * rnd.uniform(.4, .55), z), (x + math.cos(a) * r * .25, h * .6, z + math.sin(a) * r * .25), p], 5), .028, 8)
        leaves(M, ['leaf_a', 'leaf_b', 'leaf_c'], p, r * .52, n // 12, .10, seed * 31 + i, .75)
    leaves(M, ['leaf_a', 'leaf_b', 'leaf_c'], (x, h * .62 + r * .75, z), r * .62, n // 4, .10, seed * 7, .8)


def parcels(M, x, z, seed=2, n=4):
    rnd = random.Random(seed)
    y = 0
    for i in range(n):
        w, h, d = rnd.uniform(.22, .34) * (1 - i * .1), rnd.uniform(.12, .2), rnd.uniform(.2, .28) * (1 - i * .1)
        M.cbox('carton', x + rnd.uniform(-.03, .03), y + h / 2, z, w, h, d, .008, ry=rnd.uniform(-.25, .25))
        M.box('trim', x - .02, x + .02, y + h + .0005, y + h + .0015, z - d / 2, z + d / 2)
        y += h


def wheel(M, x, y, z, r, w=.05):
    for k in range(1):
        ring = [(x + r * math.cos(a), y + r * math.sin(a), z) for a in [2 * pi * i / 40 for i in range(41)]]
        M.tube('rubber', ring, w * .55, 10, False)
    M.tube('tin', [(x, y, z - w * .4), (x, y, z + w * .4)], r * .55, 24)
    M.tube('rubber', [(x, y, z - w * .45), (x, y, z + w * .45)], r * .18, 16)


def scooter(M, x, z, body='blue', s=1.0, flip=1):
    """parked along the road; x is its middle"""
    X = lambda u: x + flip * u * s
    Y = lambda v: v * s
    wheel(M, X(-.27), Y(.095), z, .085 * s, .05 * s); wheel(M, X(.27), Y(.095), z, .085 * s, .05 * s)
    M.cbox(body, X(.0), Y(.115), z, .30 * s, .035 * s, .15 * s, .012 * s)                                   # floor
    bm = [(-.40, .17), (-.36, .27), (-.20, .31), (-.07, .30), (-.05, .20), (-.08, .12), (-.20, .10), (-.33, .13)]  # tail
    for dz, sc in ((.085, 1), (-.085, 1)):
        pass
    props.outline_solid(M, body, [(X(a), Y(b)) for a, b in (bm if flip > 0 else bm[::-1])], .15 * s, .035 * s, z - .075 * s)
    M.cbox('rubber', X(-.21), Y(.335), z, .30 * s, .05 * s, .13 * s, .022 * s)                               # seat
    M.cbox(body, X(.185), Y(.27), z, .035 * s, .34 * s, .17 * s, .016 * s, rz=flip * .24)                    # front shield
    M.tube('tin', [(X(.27), Y(.10), z), (X(.19), Y(.44), z)], .015 * s, 10)
    M.tube('rubber', [(X(.165), Y(.47), z - .13 * s), (X(.185), Y(.465), z), (X(.165), Y(.47), z + .13 * s)], .012 * s, 8)
    M.cbox(body, X(.205), Y(.455), z, .09 * s, .075 * s, .11 * s, .03 * s)
    M.lathe('trim', [(0, 0), (.035 * s, 0), (.03 * s, .012 * s), (0, .016 * s)], (X(.25), Y(.455), z), 20, 1, tilt=-flip * pi / 2)
    M.cbox(body, X(.285), Y(.195), z, .17 * s, .02 * s, .07 * s, .009 * s, rz=-flip * .15)                   # mudguard
    M.tube('tin', [(X(-.02), Y(.11), z + .05 * s), (X(.03), Y(.0), z + .12 * s)], .008 * s, 6)


def auto(M, x, z, s=1.0, on=False):
    """an auto-rickshaw, the way tin toys show it"""
    Q = lambda u, v: (x + u * s, v * s)
    for u, dz in ((-.42, -.24), (-.42, .24), (.50, 0)):
        wheel(M, x + u * s, .1 * s, z + dz * s, .1 * s, .06 * s)
    body = [(-.62, .16), (-.64, .46), (-.60, .52), (-.12, .52), (-.12, .22), (.24, .20), (.34, .50), (.42, .52), (.60, .40), (.64, .22), (.52, .15), (.34, .13), (-.3, .12)]
    props.outline_solid(M, 'yellow', [Q(a, b) for a, b in body][::-1], .52 * s, .03 * s, z - .26 * s)
    M.cbox('rubber', x - .30 * s, .58 * s, z, .36 * s, .09 * s, .48 * s, .03 * s); M.cbox('rubber', x - .53 * s, .74 * s, z, .08 * s, .30 * s, .48 * s, .03 * s)
    top = [(-.66, .50), (-.68, .95), (-.60, 1.05), (-.2, 1.10), (.14, 1.08), (.30, 1.0), (.33, .95), (.12, 1.0), (-.2, 1.02), (-.55, .98), (-.60, .90), (-.58, .50)]
    props.outline_solid(M, 'black', [Q(a, b) for a, b in top][::-1], .56 * s, .015 * s, z - .28 * s)
    for dz in (-.25, .25):
        M.tube('black', [(x + .42 * s, .5 * s, z + dz * s), (x + .31 * s, .97 * s, z + dz * s)], .014 * s, 8)
        M.tube('black', [(x - .1 * s, .5 * s, z + dz * s), (x - .1 * s, 1.03 * s, z + dz * s)], .012 * s, 8)
    M.face('pane', [(x + .435 * s, .52 * s, z + .24 * s), (x + .435 * s, .52 * s, z - .24 * s), (x + .33 * s, .95 * s, z - .24 * s), (x + .33 * s, .95 * s, z + .24 * s)])
    M.box('trim', x - .60 * s, x - .14 * s, .335 * s, .365 * s, z + .262 * s, z + .266 * s)
    for dz in (-.15, .15):
        M.lathe('beam' if on else 'trim', [(0, 0), (.045 * s, 0), (.04 * s, .02 * s), (0, .028 * s)], (x + .635 * s, .31 * s, z + dz * s), 24, 1, tilt=-pi / 2)


def lamp(M, x, z, h=2.2, on=False):
    M.cyl('black', x, 0, .12, z, .05, 20); M.cyl('black', x, .1, h, z, .022, 14)
    M.tube('black', spline([(x, h, z), (x, h + .16, z), (x - .12, h + .24, z), (x - .3, h + .2, z)], 8), .018, 10)
    M.lathe('black', [(0, .1), (.05, .1), (.11, 0), (.10, 0), (.045, .085), (0, .085)], (x - .3, h + .09, z), 28)
    M.lathe('bulb' if on else 'trim', [(0, 0), (.04, .012), (.05, .045), (.03, .08), (0, .08)], (x - .3, h + .07, z), 20)


def shopfront(M, x, state, face='render', sign=('wood_green', 'trim', 'persimmon'), two=True, name=True, seed=5):
    """one little building, 3.1 wide, front at z = 0"""
    night = state == 'grow'
    W_, D, H = 3.1, 1.9, 3.05 if two else 1.95
    open_, door = (x + .3, x + 2.0, .16, 1.24), (x + 2.28, x + 2.86, .10, 1.28)
    ups = [(x + .42, x + 1.02, 2.12, 2.82), (x + 2.06, x + 2.66, 2.12, 2.82)] if two else []
    f = 'plaster_raw' if state == 'build' else face
    wallwith(M, f, x, x + W_, 0, H, -.14, 0, [open_, door, *ups])
    M.box(f, x, x + .06, 0, H, -D, -.004, 'f'); M.box(f, x + W_ - .06, x + W_, 0, H, -D, -.004, 'f'); M.box(f, x, x + W_, 0, H, -D, -D + .06)
    M.box('plaster_raw', x, x + W_, H - .12, H - .06, -D, 0)
    if state == 'build':                                                                     # half painted: broad strokes of a roller
        rnd, k = random.Random(3), 0
        u = x + .0
        while u < x + 2.02:
            w = .145
            lo, hi = 1.86 + rnd.uniform(0, .14) + max(0, u - x - 1.0) * .35, H - rnd.uniform(.0, .03) - max(0, u - x - 1.5) * .5
            if hi > lo:
                for a, b in ([(lo, hi)] if not (ups[0][0] - .1 < u + w / 2 < ups[0][1] + .1) else [(lo, 2.06), (2.88, hi)]):
                    M.face(face, [(u, a, .0025 + k % 2 * .001), (u + w, a + rnd.uniform(-.03, .03), .0025 + k % 2 * .001), (u + w, b, .0025 + k % 2 * .001), (u, b, .0025 + k % 2 * .001)])
            u += .13; k += 1
    # cornices
    for y, o, h in ((1.90, .07, .07), (H, .10, .09)):
        if two or y > 1.9:
            M.cbox('trim', x + W_ / 2, y, -.02, W_ + .1, h, .12 + o, .015)
    for a in (x + .03, x + W_ - .03):
        M.cbox('trim', a, 1.0 if two else .95, .006, .10, 1.74, .03, .008)
        if two:
            M.cbox('trim', a, 2.48, .006, .10, 1.08, .03, .008)
    M.cbox('trim', x + W_ / 2, H + .20, -.05, W_, .05, .12, .012)
    for i in range(18):
        M.cbox('trim', x + .08 + i * (W_ - .16) / 17, H + .11, -.05, .045, .15, .05, .012)
    # shop inside
    wl = 'glow_in' if state != 'build' else 'plaster_raw'
    M.face('inside', [(x + .1, .0, -1.1), (x + W_ - .1, 0, -1.1), (x + W_ - .1, 1.6, -1.1), (x + .1, 1.6, -1.1)])
    M.box('walnut', x + .1, x + W_ - .1, .10, .16, -1.1, -.14)
    for yy in (.55, .92):
        M.cbox('walnut', x + 1.14, yy, -.9, 1.7, .035, .3, .006)
    kinds = ['vase', 'moon', 'bowl', 'bottle', 'gourd', 'jug']
    cols = ['green', 'chalk', 'persimmon', 'ink', 'sand', 'chalk', 'violet']
    rnd = random.Random(seed)
    for r, yy in enumerate((.57, .94)):
        for i in range(7):
            k = kinds[(i * 2 + r) % 6]
            pot(M, cols[(i + r * 3) % 7], k, x + .42 + i * .24, yy, -.9, .23 if k != 'bowl' else .17, 32)
    for i, (k, c, s) in enumerate((('moon', 'chalk', .42), ('vase', 'green', .46), ('gourd', 'ink', .44), ('bowl', 'persimmon', .32), ('jug', 'sand', .38))):
        pot(M, c, k, x + .5 + i * .32, .16, -.34, s, 56)
    M.box('pane_clear', open_[0], open_[1], open_[2], open_[3], -.10, -.095)
    for a in (open_[0], (open_[0] + open_[1]) / 2, open_[1]):
        M.cbox('wood_green', a, (open_[2] + open_[3]) / 2, -.06, .045, open_[3] - open_[2], .06, .006)
    M.cbox('wood_green', (open_[0] + open_[1]) / 2, open_[2], -.04, open_[1] - open_[0] + .06, .05, .12, .008)
    # door
    dx = (door[0] + door[1]) / 2
    for a in (door[0] + .03, door[1] - .03):
        M.cbox('wood_green', a, .69, -.06, .06, 1.18, .06, .006)
    for y in (.13, .55, 1.25):
        M.cbox('wood_green', dx, y, -.06, .58, .06, .06, .006)
    M.cbox('wood_green', dx, .33, -.075, .5, .4, .03, .01); M.box('pane_clear', door[0], door[1], .58, 1.22, -.08, -.075)
    M.tube('brass', [(door[0] + .1, .62, -.0), (door[0] + .1, .80, -.0)], .012, 10)
    M.cbox('trim', dx, .05, .1, .8, .1, .28, .015)
    shutter(M, open_[0], open_[1], 1.30, .62 if state == 'build' else 1.22, .03)
    # sign
    B = Mesh('sign')
    B.cbox(sign[0], 0, 0, 0, 2.5, .36, .06, .014)
    for a in ((0, .165, 2.44, .012), (0, -.165, 2.44, .012)):
        B.cbox('brass', a[0], a[1], .032, a[2], a[3], .006, .002)
    if name:
        B.text(sign[1], 'Your Business', .18, .0, .04, .205, .016, font='serif', res=8)
        mark(B, sign[2], sign[1], -.92, .0, .03, .20)
    else:
        mark(B, sign[2], sign[1], 0, -.0, .03, .22)
    o = B.build()
    if state == 'build':
        put(o, x + 1.5, 1.585, .10, 0, 0, .075)
        M.tube('cloth_a', [(x + .32, 1.68, .1), (x + .30, 2.0, .05), (x + .31, H + .2, .03)], .009, 6)
        M.tube('cloth_a', [(x + 2.68, 1.85, .1), (x + 2.70, 2.3, .05), (x + 2.70, H + .2, .03)], .009, 6)
    else:
        put(o, x + W_ / 2, 1.60, .05)
    # upper windows
    for i, u in enumerate(ups):
        window(M, *u, 0, 'glow_win' if night or (state == 'win' and i == 0) else None)
        louvre(M, 'wood_green', u[0] - .34, u[0] - .06, u[2], u[3], .035); louvre(M, 'wood_green', u[1] + .06, u[1] + .34, u[2], u[3], .035)
        M.cbox('trim', (u[0] + u[1]) / 2, u[2] - .08, .07, .84, .05, .18, .01)
        if state != 'build':
            M.cbox('persimmon_raw' if face != 'render' else 'wood_green', (u[0] + u[1]) / 2, u[2] + .0, .11, .6, .11, .11, .01)
            leaves(M, ['leaf_a', 'leaf_b'], ((u[0] + u[1]) / 2 - .15, u[2] + .1, .12), .12, 120, .075, seed + i, .7); leaves(M, ['leaf_a', 'leaf_b'], ((u[0] + u[1]) / 2 + .15, u[2] + .1, .12), .12, 120, .075, seed + i + 9, .7)
    if state != 'build':
        awning(M, x + .18, x + 2.12, 1.40, .02)
    # roof: water tank and a pipe
    M.lathe('tank', [(0, 0), (.27, 0), (.28, .02)] + [(.28 - .014 * (i % 2), .05 + i * .035) for i in range(10)] + [(.26, .44), (.16, .50), (.12, .51), (.12, .55), (0, .55)], (x + 2.35, H - .05, -1.15), 48)
    M.tube('tin', [(x + W_ - .1, 0, .02), (x + W_ - .1, H - .1, .02)], .018, 8)
    M.cbox('tin', x + W_ - .62, 2.45, .02, .05, .04, .03, .005)


def shop(state):
    common()
    kit.FONTS['serif'] = bpy.data.fonts.load(A.work + '/fonts/hedvig.ttf')
    real('persimmon_raw', (.62, .17, .07), .85, bump=.3, scale=30)
    st.glass('pane_clear', (1, 1, 1), .0, 1.02)
    night = state == 'grow'
    wall(dict(build=(.90, .66, .55), find=(.50, .76, .84), win=(.95, .58, .17), grow=(.055, .05, .17))[state])
    glow('glow_win', (1, .55, .20), 2.1 if night else 1.4)
    mat('inside', (.80, .62, .44), .9) if state != 'build' else mat('inside', (.35, .31, .28), .9)
    glow('bulb', (1, .78, .45), 30); glow('beam', (1, .85, .6), 12)
    M = Mesh('base')
    M.cbox('oakb', 3.0, -.215, .3, 7.7, .29, 5.3, .05, seg=3)
    M.box('pave', -.75, 6.75, -.05, 0, -2.25, .95)
    M.box('trim', -.75, 6.75, -.05, .006, .95, 1.03)
    M.box('road', -.75, 6.75, -.08, -.028, 1.03, 2.85)
    for i in range(7):
        M.box('trim', -.5 + i * 1.06, .05 + i * 1.06, -.0279, -.0255, 1.94, 2.0)
    shopfront(M, 0, state)
    # the plot next door: a garden wall, until there is a second shop
    if night:
        shopfront(M, 3.45, 'grow', 'render_b', ('trim', 'wood_green', 'persimmon'), True, True, 8)
    else:
        for i in range(2):
            M.cbox('plaster_raw', 3.75 + i * 2.15, .33, -.1, 1.0 if i else .8, .66, .12, .015); M.cbox('trim', 3.75 + i * 2.15, .69, -.1, 1.08 if i else .88, .06, .17, .012)
        for i in range(9):
            M.cyl('wood_green', 4.28 + i * .125, .06, .72 + .06 * math.sin(pi * i / 8), -.1, .011, 8)
        for y in (.14, .62):
            M.cbox('wood_green', 4.78, y, -.1, 1.02, .03, .03, .004)
        M.box('soil', 3.3, 6.6, 0, .012, -2.1, -.2)
        leaves(M, ['leaf_a', 'leaf_b', 'leaf_c'], (4.0, .15, -.7), .35, 500, .09, 40, .5); leaves(M, ['leaf_a', 'leaf_c'], (5.9, .2, -.5), .4, 600, .09, 41, .5)
    if not night:
        tree(M, 5.1, -1.25, 2.9, 1.02, 4)
    else:
        tree(M, 6.55, -1.9, 2.5, .6, 6, 3000)
    lamp(M, 3.28, .78, 2.25, night)
    planter(M, 2.12, .25, 1, 11) if state != 'build' else None
    planter(M, 3.0, .28, .85, 12) if state != 'build' else None
    if state == 'build':                                                                     # ladder, tins and a roller
        for dx in (-.16, .16):
            M.tube('oakb', [(2.55 + dx, .0, .92), (2.47 + dx * .9, 2.35, .05)], .024, 10)
        for i in range(10):
            t = .07 + i * .095
            M.tube('oakb', [(2.38 - .08 * t + .01, 2.35 * t, .92 - .87 * t), (2.71 - .08 * t, 2.35 * t, .92 - .87 * t)], .014, 8)
        for (px, pz, m, k) in ((.55, .55, 'render', 1), (.92, .72, 'wood_green', .8), (.25, .74, 'trim', .8)):
            M.lathe('tin', [(0, 0), (.14 * k, 0), (.145 * k, .01), (.14 * k, .02), (.14 * k, .24 * k), (.148 * k, .25 * k), (.135 * k, .25 * k), (.13 * k, .2 * k)], (px, 0, pz), 44)
            M.lathe(m, [(0, .215 * k), (.131 * k, .215 * k)], (px, 0, pz), 44)
            for a in (.4, 1.1, 1.5, 2.1):
                M.tube(m, [(px + .142 * k * math.cos(a), .25 * k, pz + .142 * k * math.sin(a)), (px + .146 * k * math.cos(a), (.25 - .05 - .07 * abs(math.sin(a * 5))) * k, pz + .146 * k * math.sin(a))], .012 * k, 8)
        M.tube('cloth_a', [(1.28, .05, .62), (1.55, .05, .74)], .05, 20); M.tube('render', [(1.30, .05, .63), (1.53, .05, .73)], .0515, 20)
        M.tube('tin', spline([(1.24, .05, .60), (1.18, .05, .66), (1.30, .05, .82), (1.34, .05, .90)], 6), .009, 8); M.tube('walnut', [(1.34, .05, .90), (1.42, .045, 1.05)], .02, 10)
        M.face('cloth_a', [(.0, .004, .42), (1.75, .004, .40), (1.7, .004, .93), (.05, .004, .92)])
        for i in range(26):
            r = random.Random(i); a, b, q = r.uniform(.1, 1.6), r.uniform(.45, .9), r.uniform(.006, .024)
            M.lathe('render' if i % 3 else 'wood_green', [(0, .006), (q, .005), (q, .004)], (a, 0, b), 14)
    if state == 'find':                                                                       # the pin that everybody sees
        prof = [(.0, 0), (.05, .12), (.20, .48), (.36, .78), (.45, 1.02), (.46, 1.22), (.40, 1.42), (.27, 1.56), (.12, 1.62), (0, 1.63)]
        real('pin', (.085, .018, .46), .2, bump=.03, scale=18, coat=.6)
        M.lathe('pin', kit.smooth_profile(prof, 6), (1.35, 3.42, -.55), 96, .88)
        D = Mesh('dot'); D.lathe('chalk', [(0, .05), (.17, .05), (.19, .03), (.19, 0), (0, 0)][::-1], (0, 0, 0), 64)
        put(D.build(), 1.35, 3.42 + 1.14 * .88, -.55 + .385, 0, pi / 2)
        scooter(M, 4.35, 1.28, 'chalk', 1.25)
        M.cbox('wood_green', 1.0, .22, .78, .5, .44, .03, .01, rx=-.22); M.cbox('trim', 1.0, .23, .797, .42, .34, .01, .004, rx=-.22)
    if state == 'win':
        auto(M, 4.75, 1.72, 1.28); scooter(M, 1.0, 1.30, 'blue', 1.25); scooter(M, 1.95, 1.34, 'chalk', 1.25); scooter(M, 2.9, 1.30, 'persimmon', 1.25, -1)
        parcels(M, 2.95, .55, 2, 4); parcels(M, 3.72, .5, 5, 3)
        for i, (a, c) in enumerate(((.42, 'chalk'), (.72, 'yellow'), (1.72, 'chalk'))):                 # carrier bags
            M.cbox(c, a, .15, .62, .22, .30, .11, .01, ry=.2 * (i - 1)); M.tube('black', spline([(a - .05, .30, .62), (a - .04, .40, .62), (a + .04, .40, .62), (a + .05, .30, .62)], 6), .006, 6)
    if night:
        scooter(M, 4.6, 1.30, 'blue', 1.25); scooter(M, 1.1, 1.30, 'chalk', 1.25, -1)
        for x0 in (0, 3.45):                                                                       # strings of bulbs
            for i in range(19):
                u = i / 18
                M.lathe('bulb', [(0, 0), (.016, .006), (.019, .024), (0, .045)], (x0 + .05 + 3.0 * u, 2.98 - .17 * math.sin(pi * ((u * 3) % 1)), .14), 12)
        glow('moonm', (1, .93, .78), 1.5); D = Mesh('moon'); D.lathe('moonm', [(0, 0), (.42, 0)], (0, 0, 0), 96); o = D.build(); put(o, 4.4, 4.45, -7.6, 0, pi / 2); o.visible_shadow = False
    M.build()
    sky = dict(build=((1, .80, .72), .55), find=((.72, .87, 1), .75), win=((1, .66, .42), .42), grow=((.24, .26, 1), .085))[state]
    st.world(*sky)
    if state == 'build':
        sun((-9, 6.2, 8.5), (1, 1, 0), 4.2, 2.2, (1, .84, .68))
    if state == 'find':
        sun((-4.5, 12, 8), (1, 1, 0), 4.6, 1.2, (1, .96, .90))
    if state == 'win':
        sun((-11, 4.6, 7.5), (1.5, 1, 0), 5.6, 2.0, (1, .62, .32))
    if night:
        sun((-7, 9, 7), (1, 1, 0), .42, 4, (.50, .55, 1))
        light((3.0, 2.25, .78), (3.0, 0, .8), 26, .12, (1, .72, .40))
    for x0 in ([0, 3.45] if night else [0] if state != 'build' else []):                        # lamps inside the shop and under the awning
        light((x0 + 1.1, 1.5, -.5), (x0 + 1.1, 0, -.55), dict(find=7, win=16, grow=24)[state], .8, (1, .74, .46))
        light((x0 + 2.5, 1.5, -.6), (x0 + 2.5, 0, -.6), dict(find=3, win=8, grow=12)[state], .4, (1, .74, .46))
        light((x0 + 1.55, 2.02, .55), (x0 + 1.55, 1.55, .05), dict(find=0, win=0, grow=9)[state], .5, (1, .80, .55), .08)
    return dict(cam=((-.25, 4.3, 18.2), (.77, 2.06, 0), 24.6), focus=(1.6, 1.3, .2), f=.55, expo=dict(build=-.05, find=-.05, win=-.2, grow=.9)[state])


# ---- Hyderabad ------------------------------------------------------------------------------------
def arch(M, m, x0, x1, y0, y1, z, hw, spring, rise, d=.2, n=14, back=None):
    """a bay of wall with one pointed arch in it. The wall faces +z at z, and the opening is d deep."""
    cx = (x0 + x1) / 2
    top = [(cx + hw * u, spring + rise * (1 - abs(u)) ** .58) for u in [-1 + 2 * i / (2 * n) for i in range(2 * n + 1)]]
    M.face(m, [(x0, y0, z), (cx - hw, y0, z), (cx - hw, y1, z), (x0, y1, z)]); M.face(m, [(cx + hw, y0, z), (x1, y0, z), (x1, y1, z), (cx + hw, y1, z)])
    for (a, b), (c, e) in zip(top, top[1:]):
        M.face(m, [(a, b, z), (c, e, z), (c, y1, z), (a, y1, z)]); M.face(m, [(a, b, z - d), (c, e, z - d), (c, e, z), (a, b, z)])
    for x, f in ((cx - hw, 1), (cx + hw, -1)):
        q = [(x, y0, z), (x, y0, z - d), (x, spring, z - d), (x, spring, z)]
        M.face(m, q if f > 0 else q[::-1])
    if back:
        M.face(back, [(cx - hw, y0, z - d), (cx + hw, y0, z - d), *[(a, b, z - d) for a, b in top[::-1]]])


def minaret(M, m, x, z, y0, h, r, seg=32):
    p = [(r * 1.18, 0), (r * 1.18, .05 * h), (r, .07 * h)]
    for k in range(4):                                                                       # four balconies, as on the real one
        y = h * (.26 + .185 * k); q = r * (1 - .07 * k)
        p += [(q, y - .022 * h), (q * 1.45, y), (q * 1.5, y + .012 * h), (q * 1.5, y + .03 * h), (q * 1.4, y + .03 * h), (q * 1.4, y + .014 * h), (q * .97, y + .016 * h)]
    t = h * .865; q = r * .82
    p += [(q, t), (q * 1.25, t + .01 * h), (q * 1.1, t + .03 * h), (q * 1.22, t + .055 * h), (q * 1.05, t + .085 * h), (q * .55, t + .108 * h), (q * .14, t + .12 * h), (q * .1, t + .135 * h), (q * .16, t + .14 * h), (q * .04, t + .15 * h), (0, t + .175 * h)]
    M.lathe(m, p, (x, y0, z), seg)
    for k in range(4):                                                                       # little arcades under the balconies
        y = y0 + h * (.215 + .185 * k); q = r * (1 - .07 * k) * 1.03
        for i in range(8):
            a = 2 * pi * i / 8 + .39
            M.cbox('shade', x + q * math.cos(a), y, z + q * math.sin(a), .012, .032 * h, .05 * r / .12, .003, ry=-a)


def charminar(x, z, s=1.0):
    """four minarets around four arches, with the gallery above"""
    w, H = 1.0, 2.32
    F = Mesh('face')
    arch(F, 'stone', -w, w, 0, H, w, .60, 1.12, .72, .34, 18)
    arch(F, 'stone_b', -.80, .80, .0, 2.02, w + .03, .64, 1.10, .74, .05, 18)
    for y, o, h in ((H, .10, .06), (2.06, .05, .04)):
        F.cbox('stone_b', 0, y, w, 2 * w, h, .1 + o, .01)
    for i in range(9):                                                                       # upper gallery
        a = -w + .11 + i * (2 * w - .22) / 9; b = a + (2 * w - .22) / 9
        arch(F, 'stone', a, b, H, H + .36, w - .02, .065, H + .14, .11, .12, 6, 'lit')
    F.cbox('stone_b', 0, H + .38, w - .02, 2 * w, .05, .14, .01)
    for i in range(22):
        F.cbox('stone', -w + .09 + i * (2 * w - .18) / 21, H + .46, w - .02, .045, .12, .04, .01)
    F.cbox('stone_b', 0, H + .54, w - .02, 1.86, .03, .07, .008)
    for k in range(4):
        o = F.build() if k == 0 else o.copy()
        if k:
            bpy.context.scene.collection.objects.link(o)
        put(o, x, 0, z, k * pi / 2, s=s)
    R = Mesh('core')
    R.box('stone', -w + .02, w - .02, H - .3, H + .04, -w + .02, w - .02)
    R.lathe('stone', [(.32, H + .04), (.32, H + .26), (.36, H + .28), (.30, H + .30), (.27, H + .42), (.15, H + .52), (.02, H + .58), (0, H + .66)], (0, 0, 0), 40)
    for a in (-1, 1):
        for b in (-1, 1):
            minaret(R, 'stone', a * w * 1.04, b * w * 1.04, 0, 4.85, .165)
    R.cbox('stone_b', 0, .02, 0, 2.9, .06, 2.9, .02); R.lathe('stone', [(.34, .05), (.34, .11), (.30, .12), (.28, .09), (0, .09)], (0, 0, 0), 36)
    put(R.build(), x, 0, z, s=s)


def room(r, last, share):
    """rooms are lit in runs: a team that stays late has more than one window"""
    if last in ('lit', 'lit_b', 'lit_c') and r.random() < .62:
        return last
    return r.choice(('lit', 'lit_b', 'lit_c')) if r.random() < share else 'pane'


def block(M, x, z, w, d, h, seed, floors=None, lit=.15, cols=None, y=0, frame='slab'):
    """an office tower: real floors, real bays, some rooms still at work"""
    r = random.Random(seed)
    fl = floors or max(4, int(h / .135)); fh = h / fl
    nx, nz = cols or (max(3, int(w / .12)), max(3, int(d / .12)))
    M.box('shade', x - w / 2 + .03, x + w / 2 - .03, y, y + h - .02, z - d / 2 + .03, z + d / 2 - .03)
    for f in range(fl):
        y0, y1 = y + f * fh, y + (f + 1) * fh
        M.box(frame, x - w / 2 - .008, x + w / 2 + .008, y1 - .022, y1, z - d / 2 - .008, z + d / 2 + .008)
        busy, m = r.random(), 'pane'
        for i in range(nx):
            a, b = x - w / 2 + w * i / nx, x - w / 2 + w * (i + 1) / nx
            m = room(r, m, lit * (.2 + 1.6 * busy))
            M.face(m, [(a + .006, y0, z + d / 2), (b - .006, y0, z + d / 2), (b - .006, y1 - .022, z + d / 2), (a + .006, y1 - .022, z + d / 2)])
        for i in range(nz):
            a, b = z + d / 2 - d * i / nz, z + d / 2 - d * (i + 1) / nz
            for sx in (1, -1):
                m = room(r, 'pane', lit * (.4 + 1.6 * busy))
                q = [(x + sx * w / 2, y0, a - .006), (x + sx * w / 2, y0, b + .006), (x + sx * w / 2, y1 - .022, b + .006), (x + sx * w / 2, y1 - .022, a - .006)]
                M.face(m, q if sx > 0 else q[::-1])
    for i in range(nx + 1):
        M.box(frame, x - w / 2 + w * i / nx - .005, x - w / 2 + w * i / nx + .005, y, y + h, z + d / 2 - .002, z + d / 2 + .014)
    M.box(frame, x - w / 2, x + w / 2, y + h - .01, y + h + .05, z - d / 2, z + d / 2)
    M.cbox(frame, x + w * .1, y + h + .09, z, w * .4, .1, d * .4, .01)


def drum(M, x, z, r, h, seed, floors):
    """the round one"""
    rnd, n = random.Random(seed), 44
    fh = h / floors
    for f in range(floors):
        y0, y1, m = f * fh, (f + 1) * fh, 'pane'
        M.lathe('slab', [(r - .03, y1 - .035), (r + .02, y1 - .035), (r + .02, y1), (r - .03, y1)], (x, 0, z), 72)
        for i in range(n):
            a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n
            m = room(rnd, m, .17)
            P_ = lambda t, y: (x + r * math.cos(t), y, z - r * math.sin(t))
            M.face(m, [P_(a + .012, y0), P_(b - .012, y0), P_(b - .012, y1 - .035), P_(a + .012, y1 - .035)])
    M.lathe('slab', [(r, h), (r, h + .07), (r * .5, h + .07), (r * .48, h + .01), (0, h + .01)], (x, 0, z), 72)


def golconda(M, x, z):
    """a granite hill with its walls climbing it"""
    r = random.Random(21)
    hill = lambda a, b: 1.75 * math.exp(-((a / 1.25) ** 2 + (b / .95) ** 2)) + .07 * math.sin(a * 7 + 1) * math.cos(b * 6) * math.exp(-(a * a + b * b) / 2)
    n = 54
    gx = lambda i: -2.3 + 4.6 * i / n
    gz = lambda j: -1.7 + 3.4 * j / n
    for i in range(n):
        for j in range(n):
            M.face('grass', [(x + gx(u), hill(gx(u), gz(v)) - .06, z + gz(v)) for u, v in ((i, j + 1), (i + 1, j + 1), (i + 1, j), (i, j))], True)
    for i in range(90):                                                                      # boulders, the Deccan kind
        a, b = r.gauss(0, .95), r.gauss(.25, .7)
        q = r.uniform(.05, .17)
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
        for v in bm.verts:
            k = 1 + .10 * math.sin(v.co.x * 3.1 + i) + .08 * math.sin(v.co.y * 4.3 + i * 2) + .06 * math.cos(v.co.z * 5 + i)
            v.co *= k
        M.bm('granite', bm, Matrix.Translation((x + a, hill(a, b) + q * .35 - .05, z + b)) @ Matrix.Rotation(r.uniform(0, 6), 4, 'Y') @ Matrix.Diagonal((q * r.uniform(.9, 1.5), q * r.uniform(.6, .95), q, 1)), True)
    for k, (ra, rb, h, t) in enumerate(((1.62, 1.12, .26, 40), (1.02, .74, .27, 30), (.52, .40, .30, 20))):   # three rings of wall with towers
        ring = [(ra * math.cos(a), rb * math.sin(a)) for a in [2 * pi * i / t for i in range(t)]]
        for i in range(t):
            (a, b), (c, d) = ring[i], ring[(i + 1) % t]
            y = max(hill(a, b), hill(c, d)); lo = min(hill(a, b), hill(c, d)) - .12
            L = math.hypot(c - a, d - b); ang = -math.atan2(d - b, c - a)
            M.cbox('stone_g', x + (a + c) / 2, (lo + y + h) / 2, z + (b + d) / 2, L + .02, y + h - lo, .075, .006, ry=ang, seg=1)
            for m in range(3):
                u = (m + .5) / 3
                M.cbox('stone_g', x + a + (c - a) * u, y + h + .02, z + b + (d - b) * u, L * .17, .055, .075, .006, ry=ang, seg=1)
            if i % 5 == 2:
                yb = hill(a, b)
                M.lathe('stone_g', [(.16, -.25), (.145, h + .06), (.165, h + .07), (.165, h + .13), (.13, h + .13), (.13, h + .08), (0, h + .08)], (x + a * 1.02, yb, z + b * 1.02), 24)
    y = hill(0, 0) + .02                                                                     # the pavilion on top
    M.cbox('stone_g', x, y + .05, z, .62, .22, .5, .01)
    for f in range(2):
        yy, w = y + .16 + f * .27, .27 - f * .07
        for i in range(3):
            a = x - w + i * 2 * w / 3
            arch(M, 'stone_g', a, a + 2 * w / 3, yy, yy + .24, z + .20 - f * .05, w / 4.4, yy + .09, .09, .07, 6, 'lit')
        M.box('stone_g', x - w, x + w, yy, yy + .24, z - .2, z + .125 - f * .05)
        M.cbox('stone_b', x, yy + .255, z, 2 * w + .07, .035, .46 - f * .1, .006)


def bridge(M, x0, x1, z, y=.42):
    """the cable bridge: two masts, a slim deck and a harp of cables on each side"""
    L = x1 - x0
    deck = lambda u: y + .10 * math.sin(pi * u)
    n = 40
    for i in range(n):
        u, v = i / n, (i + 1) / n
        a, b = x0 + L * u, x0 + L * v
        for m, za, zb, t, h in (('slab', z - .27, z + .27, 0, .05), ('road', z - .22, z + .22, .002, .01)):
            M.face(m, [(a, deck(u) + t, zb), (b, deck(v) + t, zb), (b, deck(v) + t, za), (a, deck(u) + t, za)])
            M.face(m, [(a, deck(u) - h, zb), (b, deck(v) - h, zb), (b, deck(v) + t, zb), (a, deck(u) + t, zb)])
        M.face('neon', [(a, deck(u) - .03, z + .274), (b, deck(v) - .03, z + .274), (b, deck(v) - .012, z + .274), (a, deck(u) - .012, z + .274)])
        for zz in (z + .26, z - .26):
            M.tube('tin', [(a, deck(u) + .07, zz), (b, deck(v) + .07, zz)], .006, 5, False)
            M.cyl('tin', a, deck(u), deck(u) + .07, zz, .005, 5)
    for u in (.29, .71):
        xm = x0 + L * u
        for s_ in (-1, 1):
            M.tube('chalk', [(xm, 0, z + s_ * .33), (xm, deck(u) + .2, z + s_ * .33), (xm, 2.25, z + s_ * .10)], .045, 12)
        M.cbox('chalk', xm, 2.28, z, .09, .16, .26, .02); M.cbox('chalk', xm, .30, z, .12, .12, .8, .02); M.lathe('slab', [(.3, -.05), (.3, .05), (.2, .10), (0, .1)], (xm, 0, z), 32)
        for s_ in (-1, 1):
            for k in range(1, 10):
                for f in (-1, 1):
                    v = u + f * k * .0285 * (1 if (f < 0) == (u < .5) or True else 1)
                    if 0 <= v <= 1:
                        M.tube('cable', [(xm, 2.18 - (9 - k) * .085, z + s_ * (.11 + (9 - k) * .009)), (x0 + L * v, deck(v), z + s_ * .25)], .0055, 5, False)
    return deck


def metro(M, x0, x1, z, y=.86):
    """the elevated line with a train on it"""
    for i in range(int((x1 - x0) / .95) + 1):
        x = x0 + .3 + i * .95
        if x < x1:
            M.cyl('slab', x, 0, y - .14, z, .075, 20); M.cbox('slab', x, y - .11, z, .17, .1, .5, .02)
    M.box('slab', x0, x1, y - .07, y - .01, z - .25, z + .25); M.box('slab', x0, x1, y - .01, y + .07, z + .215, z + .25); M.box('slab', x0, x1, y - .01, y + .07, z - .25, z - .215)
    for zz in (z + .07, z + .17, z - .07, z - .17):
        M.box('tin', x0, x1, y - .01, y + .008, zz - .006, zz + .006)


def train(M, x, z, y=.86, cars=3):
    for c in range(cars):
        a = x + c * 1.03
        M.cbox('chalk', a, y + .165, z, .99, .27, .2, .035, seg=3); M.box('black', a - .44, a + .44, y + .01, y + .04, z - .08, z + .08)
        M.box('blue', a - .49, a + .49, y + .062, y + .098, z + .0995, z + .1015)
        for i in range(8):
            M.box('lit_b', a - .42 + i * .107, a - .42 + i * .107 + .082, y + .15, y + .235, z + .0995, z + .1012)
        M.cbox('tin', a, y + .315, z, .5, .04, .13, .01)
    M.box('pane', x + (cars - 1) * 1.03 + .489, x + (cars - 1) * 1.03 + .497, y + .12, y + .25, z - .07, z + .07)
    for dz in (-.06, .06):
        M.box('beam', x + (cars - 1) * 1.03 + .49, x + (cars - 1) * 1.03 + .498, y + .075, y + .095, z + dz - .015, z + dz + .015)


def city():
    common()
    real('stone', (.62, .47, .30), .85, bump=.35, scale=16, vary=.05, spread=.13); real('stone_b', (.72, .57, .38), .82, bump=.25, scale=20, spread=.1)
    real('stone_g', (.38, .28, .20), .9, bump=.5, scale=18, spread=.16); real('granite', (.34, .27, .23), .85, bump=.45, scale=9, spread=.2)
    real('grass', (.075, .11, .035), .95, bump=.9, scale=30, spread=.3); real('slab', (.50, .48, .50), .7, bump=.15, scale=20, spread=.06)
    real('shade', (.035, .03, .05), .8); real('cable', (.85, .85, .9), .3, .6)
    for k, c in dict(h1=(.72, .20, .09), h2=(.78, .50, .16), h3=(.10, .30, .32), h4=(.72, .62, .50), h5=(.60, .22, .28), h6=(.16, .20, .48)).items():
        real(k, c, .78, bump=.25, scale=20, spread=.09)
    w = real('water', (.006, .016, .045), .045, bump=.16, scale=5, vary=.02, spread=0, coat=.3)
    glow('lit', (1, .47, .15), 1.15); glow('lit_b', (1, .66, .34), .95); glow('lit_c', (.9, .45, .22), .38); glow('bulb', (1, .78, .45), 26); glow('beam', (1, .85, .6), 9); glow('neon', (.30, .16, 1), 7)
    wall((.17, .105, .40))
    M = Mesh('city')
    M.cbox('oakb', 0, -.20, .1, 14.6, .26, 6.4, .05, seg=3)
    M.box('pave', -7.15, 7.15, -.075, 0, -2.95, .55); M.box('road', -7.15, .9, -.075, -.012, .55, 3.15); M.box('water', .9, 7.15, -.075, -.045, .55, 3.15)
    M.box('pave', -7.15, .55, -.075, .002, 1.75, 3.15); M.cbox('trim', .78, -.0, 1.85, .28, .10, 2.6, .01); M.cbox('trim', 4.0, 0, .55, 6.5, .10, .16, .01)
    for i in range(14):
        M.box('trim', -7.0 + i * .56, -6.72 + i * .56, -.0119, -.0095, 1.13, 1.17)
    golconda(M, -5.05, -1.45)
    # the old city around Charminar
    r = random.Random(14)
    spots = [(-3.15, -.55), (-3.05, -1.35), (-2.35, -2.0), (-1.45, -2.15), (-.5, -2.1), (.15, -1.45), (.30, -.65), (-3.25, .18), (.42, .1), (-3.75, -2.35), (.45, -2.3), (-.2, -2.75), (-1.2, -2.75), (-2.6, -2.75)]
    for i, (x, z) in enumerate(spots):
        w_, d, h = r.uniform(.5, .68), r.uniform(.5, .65), r.uniform(.55, 1.15)
        m = f'h{i % 6 + 1}'
        M.cbox(m, x, h / 2, z, w_, h, d, .01); M.cbox('trim', x, h, z, w_ + .05, .035, d + .05, .006)
        for f in range(int(h / .3)):
            for k in range(3):
                u = x - w_ / 2 + w_ * (k + .5) / 3
                M.box('lit' if r.random() < .5 else 'pane', u - .05, u + .05, f * .3 + .10, f * .3 + .23, z + d / 2, z + d / 2 + .006); M.box('trim', u - .06, u + .06, f * .3 + .235, f * .3 + .25, z + d / 2, z + d / 2 + .02)
        M.lathe('tank', [(0, 0), (.075, 0), (.075, .1), (.04, .13), (0, .13)], (x + .12, h + .02, z - .1), 20)
        if z > -1.0:
            awning(M, x - w_ / 2, x + w_ / 2, .27, z + d / 2 + .008, .17, .07, 6, 'cloth_a', ('persimmon', 'green', 'blue', 'violet')[i % 4])
    metro(M, 1.0, 7.15, .26, 1.02); train(M, 3.1, .26 + .12, 1.02, 4)
    for x in (1.15, 1.75, 2.35):                                                              # its station
        M.cyl('tin', x, 1.02, 1.56, .50, .018, 10); M.cyl('tin', x, 1.02, 1.56, .02, .018, 10)
    M.box('slab', 1.02, 2.5, .99, 1.10, .0, .10)
    M.tube('chalk', [(1.0, 1.58, .26), (2.5, 1.58, .26)], .035, 12)
    for k in range(12):
        a, b = [(.26 + .36 * math.sin(t), 1.50 + .14 * math.cos(t)) for t in (-1.5 + 3 * k / 12, -1.5 + 3 * (k + 1) / 12)]
        M.face('chalk', [(1.0, a[1], a[0]), (1.0, b[1], b[0]), (2.5, b[1], b[0]), (2.5, a[1], a[0])][::-1], True); M.face('chalk', [(1.0, a[1] - .012, a[0]), (1.0, b[1] - .012, b[0]), (2.5, b[1] - .012, b[0]), (2.5, a[1] - .012, a[0])], True)
    # HITEC City
    drum(M, 2.10, -1.15, .56, 2.05, 3, 13)
    for a in ((3.35, -1.25, .80, .62, 2.75, 1), (4.42, -1.0, .72, .62, 3.55, 2), (5.50, -1.3, .86, .66, 2.35, 3), (6.50, -1.0, .68, .60, 3.05, 4), (5.35, -.38, .74, .42, 1.3, 5), (3.45, -.42, .74, .40, 1.0, 6), (6.45, -.32, .68, .42, 1.1, 7)):
        block(M, *a)
    bridge(M, 1.0, 7.1, 1.72)
    charminar(-1.38, -.38, .90)
    # life on the streets
    auto(M, -4.6, 1.36, .62); auto(M, -.30, .92, .62); scooter(M, -2.9, .86, 'blue', .62); scooter(M, -5.9, .88, 'chalk', .62, -1); auto(M, -2.0, 1.42, .62)
    for i, (x, c) in enumerate(((-3.7, 'persimmon'), (-6.4, 'blue'))):
        z = .9 if i == 0 else 1.44                                                              # two small cars
        M.cbox(c, x, .12, z, .58, .11, .25, .04, seg=3); M.cbox('pane', x - .02, .20, z, .32, .10, .22, .035, seg=3)
        for a in (-.17, .17):
            wheel(M, x + a, .055, z + .12, .05, .03)
    for x in (-6.6, -5.2, -3.9, -2.55, .0):
        lamp(M, x, .48, .95, True)
    for i, (x, z, h, q) in enumerate(((-6.7, 2.45, .95, .42), (-5.55, 2.75, .8, .36), (-4.35, 2.4, .9, .40), (-3.2, 2.75, .78, .34), (-2.0, 2.42, .92, .40), (-.75, 2.72, .8, .36), (.12, 2.38, .7, .30), (-6.85, .1, .8, .32), (-3.95, .2, .66, .26), (1.35, .15, .68, .27))):
        M.tube('bark', [(x, 0, z), (x + .02, h * .7, z)], .026, 8)
        for k in range(4):
            a = k * 1.6 + i
            leaves(M, ['leaf_a', 'leaf_b', 'leaf_c'], (x + q * .4 * math.cos(a), h * .75 + .1 * (k % 2), z + q * .4 * math.sin(a)), q * .62, 420, .05, i * 9 + k, .8)
    for i in range(7):
        M.cbox('oakb', -6.1 + i * .95, .07, 2.02, .34, .025, .1, .005); M.box('black', -6.22 + i * .95, -6.2 + i * .95, 0, .06, 1.99, 2.05); M.box('black', -6.0 + i * .95, -5.98 + i * .95, 0, .06, 1.99, 2.05)
    for x, z, a in ((2.0, 2.65, .3), (4.9, 2.75, -.25)):                                      # two little boats
        B = Mesh('boat'); B.lathe('chalk', [(0, 0), (.10, .0), (.15, .07), (.14, .07), (.09, .02), (0, .02)], (0, 0, 0), 30); B.cbox('persimmon', 0, .12, 0, .16, .05, .12, .01)
        o = put(B.build(), x, -.03, z, a); o.scale.x *= 2.1
    M.build()
    st.world((.34, .30, 1), .22)
    sun((-10, 4.6, 8), (0, 1, 0), 2.1, 2.2, (1, .60, .36))
    light((-1.38, .25, 1.75), (-1.38, 1.9, -.2), 34, .5, (1, .66, .34), .2); light((-3.3, .2, .6), (-1.9, 2.2, -.3), 16, .3, (1, .62, .32)); light((-1.38, .9, -.38), (-1.38, 1.8, -.4), 7, .3, (1, .6, .3))
    light((-4.9, .3, .75), (-5.0, 1.5, -1.3), 22, .6, (1, .64, .34))
    for x in (1.0 + 6.1 * .29, 1.0 + 6.1 * .71):
        light((x, .62, 1.72), (x, 2.2, 1.72), 9, .2, (.42, .26, 1)); light((x, .3, 2.5), (x, 1.4, 1.8), 7, .3, (.40, .22, 1))
    light((8.5, 5, 5), (3, 1, 0), 120, 3, (.46, .36, 1))
    return dict(cam=((0, 5.2, 21.5), (0, 3.25, 0), 26), focus=(0, 1, 0), expo=.45, points=dict(
        golconda=(-5.05, 2.6, -1.45), charminar=(-1.38, 3.1, -.38), hitec=(4.42, 3.75, -1.0), bridge=(1.0 + 6.1 * .29, 2.45, 1.72), metro=(1.3, 1.62, .26)))


# ---- small still lifes -----------------------------------------------------------------------------
def pencil(M, x, z, L, paint, seed, r=.15, roll=0.0, tip=True):
    """one pencil lying on the table, its point away from us. The scalloped edge is where the cone meets the six flat sides."""
    n, th = 96, math.tan(math.radians(11.5))
    hexr = lambda a: r * math.cos(pi / 6) / math.cos((a % (pi / 3)) - pi / 6)
    cy = r * math.cos(pi / 6)
    A_ = [2 * pi * i / n for i in range(n)]
    pt = lambda a, q, d: (x + q * math.cos(a + roll), cy + q * math.sin(a + roll), z - L + d)
    lead, tipd = .052, .035
    dl = lead / th
    for i in range(n):
        a, b = A_[i], A_[(i + 1) % n]
        ha, hb = hexr(a), hexr(b + (1e-9 if i < n - 1 else 0))
        ja, jb = .01 * math.sin(a * 9 + seed), .01 * math.sin(b * 9 + seed)
        da, db = ha / th + ja, hb / th + jb
        M.face(paint, [pt(a, ha, L), pt(b, hb, L), pt(b, hb, db), pt(a, ha, da)], False)
        M.face('cedar', [pt(a, ha, da), pt(b, hb, db), pt(b, lead, dl), pt(a, lead, dl)], True)
        M.face('graphite', [pt(a, lead, dl), pt(b, lead, dl), pt(b, tipd * .35, tipd / th * .5), pt(a, tipd * .35, tipd / th * .5)], True)
        M.face('graphite', [pt(a, tipd * .35, tipd / th * .5), pt(b, tipd * .35, tipd / th * .5), pt(0, 0, tipd / th * .42)], True)
        M.face('cedar', [pt(a, ha, L), pt(a, lead, L), pt(b, lead, L), pt(b, hb, L)][::-1]); M.face('graphite', [pt(a, lead, L + .0), pt(0, 0, L), pt(b, lead, L)][::-1])
    return cy * 2


def shaving(M, x, z, paint, seed, s=1.0):
    """a curl from the sharpener"""
    q = random.Random(seed)
    n, turn_, a0, lean = 60, q.uniform(3.6, 5.6), q.uniform(0, 6), q.uniform(.5, .95)
    def P_(i, k):
        t = i / n
        a = a0 + turn_ * t
        rr = (.05 + .24 * k) * s * (1 + .10 * math.sin(t * 19 + seed) * k)
        y = (.02 + .15 * (1 - k) * lean + .07 * t + .03 * math.sin(a * 2)) * s
        return (x + rr * math.cos(a), max(.006, y), z + rr * math.sin(a))
    for i in range(n):
        for k0, k1, m in ((0, .9, 'cedar'), (.9, 1, paint)):
            f = [P_(i, k0), P_(i + 1, k0), P_(i + 1, k1), P_(i, k1)]
            M.face(m, f, True); M.face('cedar' if m == 'cedar' else paint, [(a, b - .004, c) for a, b, c in f][::-1], True)


def small(color, table):
    common()
    real('cedar', (.58, .30, .15), .7, bump=.35, scale=24, spread=.12); real('graphite', (.045, .045, .05), .3, .35, bump=.1, scale=40)
    kit.FONTS['serif'] = bpy.data.fonts.load(A.work + '/fonts/hedvig.ttf')
    real('table', table, .55, bump=.1, scale=7, vary=.1, spread=.08)
    wall(color)


def pencils():
    """one pencil a year: the older the year, the more of it has been used"""
    small((.02, .015, .05), (.018, .013, .042))
    M = Mesh('pencils')
    M.box('table', -9, 9, -.3, 0, -8, 8)
    cols = ['persimmon', 'chalk', 'green', 'yellow', 'violet', 'sand', 'blue', 'persimmon', 'chalk', 'green', 'violet', 'yellow', 'persimmon']
    q = random.Random(4)
    for i, c in enumerate(cols):
        L = .95 + 3.85 * (i / 12) ** 1.18 + q.uniform(-.06, .06)
        x = -2.64 + i * .44
        t = pencil(M, x, 2.35 + q.uniform(-.03, .03), L, c, i, roll=pi / 3 * q.randint(0, 5))
        if i > 7:                                                                             # the name, stamped in gold
            T = Mesh('stamp'); T.text('trim' if c not in ('chalk', 'yellow') else 'ink', 'DIGITALLITT', 0, 0, 0, .135, .002, font='brand', space=1.12, res=5)
            o = T.build(); o.matrix_world = st.C @ (Matrix.Translation((x, t + .0015, 1.25)) @ Matrix.Rotation(pi / 2, 4, 'Y') @ Matrix.Rotation(-pi / 2, 4, 'X')) @ st.C.inverted()
    for i, (x, z, k) in enumerate(((-2.35, .55, 1.15), (-1.75, -.10, 1.3), (-1.15, .30, .9), (-2.0, -.95, .8), (-.55, -.75, 1.1), (-1.35, -1.25, 1.25), (-2.75, -.35, .9), (.1, -1.55, .85), (3.15, 1.9, 1.1), (3.0, .75, .8))):
        shaving(M, x, z, cols[(i * 5 + 2) % 13], i + 3, k)
    for i in range(130):                                                                      # crumbs
        a, b, k = q.gauss(-1.3, .9), q.gauss(-.3, .7), q.uniform(.006, .02)
        M.cbox(q.choice(('cedar', 'graphite', 'cedar')), a, k * .4, b, k * 2, k * .6, k, .001, ry=q.uniform(0, 3), seg=1)
    M.build()
    st.world((.42, .38, 1), .10)
    light((-6.5, 3.6, -2.5), (0, 0, .4), 620, .9, (1, .86, .68)); light((6, 5, 4), (0, 0, 0), 90, 3, (.52, .46, 1))
    c = light((0, 7, -4), (0, 0, .5), 70, 5, (1, .95, .9), 1.2)
    return dict(cam=((0, 9.6, 4.6), (0, 0, .28), 31), expo=.35)


def lens():
    """the magnifying glass from straight above, on nothing, so that the page can move it over real words"""
    common(); real('brass', (.89, .62, .27), .16, 1, scale=12, vary=.05, spread=0, detail=2)
    M = Mesh('lens'); R = 2.0
    for rr, y, t in ((R, .16, .105), (R - .07, .27, .035), (R - .07, .05, .035)):
        M.tube('brass', [(rr * math.cos(a), y, rr * math.sin(a)) for a in [2 * pi * i / 160 for i in range(161)]], t, 24, False)
    d = Vector((1, 0, 1)).normalized()
    at_ = lambda k, y=.16: tuple(d * k + Vector((0, y, 0)))
    M.tube('brass', [at_(R), at_(R + .42)], .085, 32)
    prof = [(.0, .12), (.02, .15), (.10, .15), (.12, .125), (.20, .125), (.22, .155), (.30, .16), (.55, .175), (1.1, .215), (1.6, .225), (2.0, .20), (2.2, .165), (2.28, .11), (2.31, 0)]
    def turned(m, a, b):
        pts = [p for p in prof if a <= p[0] <= b]
        u = Vector((0, 1, 0)); w = d.cross(u)
        for (p0, r0), (p1, r1) in zip(pts, pts[1:]):
            for i in range(64):
                q = [2 * pi * i / 64, 2 * pi * (i + 1) / 64]
                f = lambda p, r_, t: tuple(d * (R + .40 + p) + u * (.16 + r_ * math.cos(t)) + w * r_ * math.sin(t))
                M.face(m, [f(p0, r0, q[0]), f(p0, r0, q[1]), f(p1, r1, q[1]), f(p1, r1, q[0])], True)
    turned('brass', 0, .22); turned('walnut', .22, 2.4)
    M.build()
    st.world((.55, .52, .8), .5)
    light((-5, 6, -5), (0, 0, 0), 900, 1.2, (1, .92, .80), 4); light((5, 7, -2), (0, 0, 0), 160, 3, (.60, .55, 1), 1); light((1, 8, 6), (1, 0, 1), 260, 2, (1, .96, .9), 5)
    bpy.context.scene.render.film_transparent = True
    bpy.context.scene.render.image_settings.color_mode = 'RGBA'
    return dict(cam=((.95, 30, .95001), (.95, 0, .95), 12.4), expo=.1)


def key(M, m, x, z, ry, s=1.0, teeth=(1, .6, .85), y=.06, kind=0):
    """an old brass key, lying flat"""
    R_ = Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Scale(s, 4)
    K = Mesh('k')
    ring = lambda cx, cz, r_, t: K.tube(m, [(cx + r_ * math.cos(a), 0, cz + r_ * math.sin(a)) for a in [2 * pi * i / 64 for i in range(65)]], t, 16, False)
    if kind == 0:
        for a in (0, 2.1, 4.19):
            ring(-.42 + .22 * math.cos(a + pi), .22 * math.sin(a + pi), .20, .052)
    elif kind == 1:
        ring(-.40, 0, .34, .06); ring(-.40, 0, .17, .035)
    else:
        for a in (-.20, .20):
            ring(-.42, a, .22, .052)
    K.tube(m, [(-.16, 0, 0), (1.72, 0, 0)], .062, 24); K.tube(m, [(-.10, 0, 0), (.0, 0, 0)], .11, 28); K.tube(m, [(.06, 0, 0), (.10, 0, 0)], .095, 28); K.tube(m, [(1.69, 0, 0), (1.76, 0, 0)], .078, 24)
    for i, t in enumerate(teeth):
        K.cbox(m, 1.22 + i * .17, 0, .06 + .17 * t, .115, .07, .34 * t, .012)
    K.cbox(m, 1.39, 0, .10, .48, .07, .12, .012)
    i = len(M.v)
    M.v += [R_ @ v for v in K.v]; M.f += [[i + k for k in f] for f in K.f]; M.m += K.m; M.s += K.s


def keys():
    """who owns the accounts: the keys with your name on the tag"""
    small((.03, .12, .50), (.010, .045, .22)); real('letter', (.02, .02, .03), .95); real('table', (.010, .045, .22), .62, bump=.05, scale=26, vary=.03, spread=.03)
    M = Mesh('keys'); M.box('table', -12, 12, -.3, 0, -3, 9)
    M.build(); M = Mesh('keys2')
    ring = [(-1.25 + .62 * math.cos(a), .10 + .05 * math.sin(a * 2), .05 + .62 * math.sin(a)) for a in [2 * pi * i / 120 for i in range(121)]]
    M.tube('steel', ring, .035, 16, False); M.tube('steel', [(a + .01, b + .05, c) for a, b, c in ring[10:110]], .035, 16)
    key(M, 'brass', -.35, .30, -.12, 1.12, kind=0); key(M, 'brass_satin', -.55, .85, -.62, 1.02, (.7, 1, .6), .12, 1); key(M, 'steel', -.40, -.28, .34, 1.05, (1, .7, 1), .10, 2)
    M.build()
    T = Mesh('tag')                                                                           # the tag
    w, h = 1.75, .92
    pts = [(-w / 2 + .25, -h / 2), (w / 2 - .06, -h / 2), (w / 2, -h / 2 + .06), (w / 2, h / 2 - .06), (w / 2 - .06, h / 2), (-w / 2 + .25, h / 2), (-w / 2, h / 2 - .28), (-w / 2, -h / 2 + .28)]
    props.outline_solid(T, 'paper', pts, .035, .006); T.text('letter', 'Your accounts', .13, .10, .0192, .235, .002, font='serif', res=10); T.text('letter', 'Your keys', .13, -.18, .0192, .165, .002, font='serif', res=10)
    T.lathe('brass', [(.05, 0), (.10, 0), (.10, .012), (.05, .012)], (0, 0, 0), 40)
    i = len(T.v) - 4 * 40
    T.v[i:] = [Vector((v.x - .74, v.z, v.y + .018)) for v in T.v[i:]]
    o = T.build(); o.matrix_world = st.C @ (Matrix.Translation((-2.75, .05, 1.05)) @ Matrix.Rotation(.42, 4, 'Y') @ Matrix.Rotation(-pi / 2 + .03, 4, 'X')) @ st.C.inverted()
    N = Mesh('string'); N.tube('persimmon_raw' if 'persimmon_raw' in MATS else 'persimmon', spline([(-3.42, .08, 1.36), (-3.5, .12, .9), (-2.9, .05, .25), (-2.2, .10, .15), (-1.86, .16, .1)], 12), .022, 10); N.build()
    st.world((.40, .48, 1), .16)
    light((-5, 5.5, -3.2), (-.6, 0, .4), 760, .5, (1, .87, .68)); light((5, 5, 5), (0, 0, 0), 90, 3, (.5, .6, 1))
    c = light((1.5, 6, -5), (0, 0, 0), 150, 4, (1, .95, .88), 1.2)
    return dict(cam=((-2.2, 6.6, 6.8), (-2.3, 0, .30), 31), focus=(-1, .1, .4), f=.5, expo=.15)


def scales():
    """search and ads on one balance: a tree that grows and a lamp that is on while you pay for it"""
    small((.92, .42, .20), (.62, .20, .07))
    real('persimmon_raw', (.62, .17, .07), .85, bump=.3, scale=30)
    glow('bulb2', (1, .72, .36), 5.5)
    M = Mesh('scales'); M.box('table', -12, 12, -.3, 0, -3, 9)
    M.lathe('brass', [(0, 0), (.95, 0), (.97, .05), (.90, .10), (.55, .16), (.30, .24), (.14, .36), (.085, .55), (.075, 1.2), (.11, 1.24), (.11, 1.30), (.07, 1.34), (.055, 2.9), (.10, 2.95), (.13, 3.06), (.10, 3.18), (.04, 3.24), (.07, 3.34), (.05, 3.42), (0, 3.46)], (0, 0, 0), 72)
    tilt = .085
    arm = lambda t: (t * math.cos(tilt), 3.05 + t * math.sin(tilt) + .12 * (1 - (abs(t) / 2.05) ** 2), .10)
    M.tube('brass', [arm(-2.05 + 4.1 * i / 40) for i in range(41)], .05, 20)
    for sx, m in ((-1, 0), (1, 1)):
        ex, ey, ez = arm(sx * 2.05)
        M.lathe('brass', [(0, -.07), (.06, -.05), (.08, 0), (.06, .05), (0, .07)], (ex, ey, ez), 24)
        py = ey - 2.0
        for a in (.5, 2.6, 4.7):
            M.tube('brass_satin', [(ex, ey, ez), (ex + .78 * math.cos(a), py + .04, ez + .78 * math.sin(a))], .011, 8)
        M.lathe('brass', [(0, -.16), (.30, -.14), (.60, -.06), (.80, .04), (.82, .055), (.79, .055), (.58, -.035), (.30, -.10), (0, -.12)], (ex, py, ez), 72)
        if not m:
            planter(M, ex, ez, 1.35, 31, py - .10)
            M.tube('bark', spline([(ex, py + .2, ez), (ex + .03, py + .55, ez), (ex - .02, py + .85, ez)], 6), .03, 10)
            for k in range(5):
                leaves(M, ['leaf_a', 'leaf_b', 'leaf_c'], (ex + .2 * math.cos(k * 1.3), py + .98 + .12 * (k % 2), ez + .2 * math.sin(k * 1.3)), .24, 200, .10, 50 + k, .9)
        else:
            M.lathe('brass_satin', [(0, -.1), (.20, -.1), (.22, -.02), (.16, .06), (.15, .18), (.17, .20), (.15, .24), (0, .24)], (ex, py, ez), 48)
            M.lathe('glass', POTSB, (ex, py + .22, ez), 64); M.tube('bulb2', spline([(ex - .10, py + .50, ez), (ex - .06, py + .72, ez), (ex - .02, py + .52, ez), (ex + .03, py + .72, ez), (ex + .07, py + .52, ez), (ex + .10, py + .70, ez)], 8), .012, 8)
            light((ex, py + .62, ez), (ex, 0, ez), 9, .08, (1, .66, .32), kind='POINT')
    M.build()
    st.world((1, .74, .6), .32)
    light((-5.5, 6, 5), (0, 1.5, 0), 900, .5, (1, .90, .76)); light((6, 3.5, 2), (0, 1.5, 0), 130, 3, (1, .62, .42)); light((4, 3, -3), (0, 2, 0), 120, 2, (1, .5, .3))
    return dict(cam=((0, 2.6, 13.2), (0, 1.78, 0), 21), focus=(0, 2, .1), f=.5, expo=-.05)


POTSB = kit.smooth_profile([(.10, 0), (.11, .05), (.17, .16), (.28, .32), (.33, .48), (.30, .64), (.19, .76), (.06, .81), (0, .815)], 5)


def answer():
    """the little shop inside the answer"""
    common(); kit.FONTS['serif'] = bpy.data.fonts.load(A.work + '/fonts/hedvig.ttf')
    real('persimmon_raw', (.62, .17, .07), .85, bump=.3, scale=30); st.glass('pane_clear', (1, 1, 1), .0, 1.02)
    wall((.030, .035, .15)); glow('glow_win', (1, .55, .20), 2.0); mat('inside', (.80, .62, .44), .9); glow('bulb', (1, .78, .45), 30); glow('neonv', (.30, .10, 1), 2.4)
    M = Mesh('a'); M.cbox('oakb', 1.55, -.215, -.3, 4.4, .29, 3.6, .05, seg=3); M.box('pave', -.6, 3.7, -.08, 0, -2.0, 1.4)
    shopfront(M, 0, 'grow'); planter(M, 2.12, .25, 1, 11); planter(M, -.28, .30, .9, 12); planter(M, 3.38, .3, .9, 13)
    w, h, q, cx, cy, z = 3.1, 2.45, .55, 1.55, 2.0, -2.15
    lo, corner = .55, lambda x, y, a0: [(x + q * math.cos(a0 - pi / 2 * i / 12), y + q * math.sin(a0 - pi / 2 * i / 12), z) for i in range(13)]
    path = [(cx - w + 1.15, lo, z), (cx - w + .18, -.22, z), (cx - w + .42, lo + .02, z)] + corner(cx - w + q, lo + q, 1.5 * pi)[3:] + corner(cx - w + q, cy + h - q, pi) + corner(cx + w - q, cy + h - q, pi / 2) + corner(cx + w - q, lo + q, 0) + [(cx - w + 1.15, lo, z)]
    M.tube('neonv', path, .042, 14)
    for px, py in ((cx - w, .9), (cx - w, 3.2), (cx + w, .9), (cx + w, 3.2), (cx - 1.2, cy + h), (cx + 1.2, cy + h)):
        M.cbox('tin', px, py, z - .05, .1, .1, .1, .01)
    for i in range(3):                                                                        # it is typing
        D = Mesh('dot'); D.lathe('neonv', [(0, -.11), (.08, -.08), (.11, 0), (.08, .08), (0, .11)], (0, 0, 0), 32); put(D.build(), cx - .42 + i * .42, cy + h - .52, z)
    M.build()
    st.world((.24, .26, 1), .09); sun((-7, 9, 7), (1, 1, 0), .5, 4, (.55, .55, 1))
    for a, e in ((1.1, 24), (2.5, 12)):
        light((a, 1.5, -.5), (a, 0, -.55), e, .7, (1, .74, .46))
    light((1.55, 2.02, .55), (1.55, 1.55, .05), 9, .5, (1, .80, .55), .08); light((-6, 3, 3), (1, 1, 0), 60, 2, (.45, .32, 1)); light((3, 4, 6), (1.5, 1, 0), 60, 3, (1, .85, .75))
    return dict(cam=((1.55, 3.6, 15.5), (1.55, 1.95, 0), 24.6), focus=(1.55, 1.3, 0), f=.5, expo=.8)


def coin(M, x, y, z, seed, r=.5, t=.085):
    """one brass coin with a raised rim"""
    a = seed * 2.4
    M.lathe('coin' if seed % 3 else 'coin_b', [(0, t * .18), (r * .84, t * .18), (r * .87, .004), (r * .955, 0), (r, t * .16), (r, t * .84), (r * .955, t), (r * .87, t - .004), (r * .84, t * .82), (0, t * .82)], (x + .022 * math.cos(a), y, z + .022 * math.sin(a)), 72)


PILES = ((-3.6, 11), (-1.2, 14), (1.2, 8), (3.6, 5))


def rupee(coins=True, side=False):
    """where the money goes: a pile for the work, for the ads, for making things and for tools"""
    small((.72, .66, .86), (.66, .59, .82))
    real('table', (.075, .035, .40), .72, bump=.08, scale=9, vary=.06, spread=.05); real('coin', (.86, .58, .22), .27, 1, bump=.05, scale=16, vary=.10, spread=.05); real('coin_b', (.80, .50, .18), .34, 1, bump=.06, scale=16, vary=.12, spread=.06)
    kit.FONTS['rupee'] = bpy.data.fonts.load(A.work + '/fonts/rupee.ttf')
    M = Mesh('table'); M.box('table', -14, 14, -.3, 0, -3, 12); M.build()
    if coins:
        M = Mesh('coins'); t = .089
        for k, (x, n) in enumerate(PILES):
            for i in range(n):
                coin(M, x, i * t, 0, i * 7 + k * 31)
            T = Mesh('r'); T.text('coin_b', '\u20b9', 0, -.27, 0, .74, .014, font='rupee', res=8)
            o = T.build(); o.matrix_world = st.C @ (Matrix.Translation((x, n * t - .012, .0)) @ Matrix.Rotation(-.18 + k * .13, 4, 'Y') @ Matrix.Rotation(-pi / 2, 4, 'X')) @ st.C.inverted()
        M.build()
    P = Mesh('pencil'); pencil(P, 0, .85, 1.7, 'persimmon', 3, r=.10, roll=.3)                # our work
    put(P.build(), -3.44, 0, 1.30, ry=-1.18)
    st.place(phone('reel'), x=-1.12, y=.05 if side else .145, z=1.42, rx=-pi / 2 if side else -1.33, ry=.16, s=.92)   # ads
    c = props.studio()[0]                                                                      # making things
    keep = [i for i, f in enumerate(c.f) if min(c.v[k].y for k in f) > -.45]
    c.f, c.m, c.s, c.uv = [c.f[i] for i in keep], [c.m[i] for i in keep], [c.s[i] for i in keep], {}
    put(c.build(), 1.22, .31, 1.28, ry=-.30, s=.72)
    K = Mesh('key'); key(K, 'steel', 3.05, 1.36, .20, .72, (1, .6, .85), .06, 0); K.build()    # tools
    st.world((.86, .84, 1), .42)
    light((-6, 6.5, 6), (0, .6, 0), 950, .9, (1, .92, .80)); light((6.5, 4, 4), (0, .6, 0), 170, 3, (.72, .68, 1)); light((0, 5, -2.6), (0, .6, 0), 110, 4, (1, .96, .9))
    if side:
        return dict(cam=((-9.6, 2.5, 5.2), (-1.7, .42, .25), 15.5), focus=(-3.1, .6, .4), f=.5, expo=.0)
    return dict(cam=((0, 7.0, 20), (0, -.12, .5), 14.5), focus=(0, .8, .3), f=.25, expo=.0)


def chair(M, m, x, z, ry, seed=0):
    """a plain wooden chair"""
    R_ = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(ry, 4, 'Y')
    K = Mesh('k'); H, w, d, b = 1.02, .46, .44, 2.18
    K.cbox(m, 0, H, .02, w * 2 + .10, .075, d * 2 + .12, .035, seg=3)
    for sx in (-1, 1):
        K.tube(m, [(sx * (w - .02), H - .03, d - .04), (sx * (w + .05), 0, d + .05)], .042, 20)
        K.tube(m, spline([(sx * (w + .04), 0, -d - .14), (sx * (w - .01), H * .55, -d - .02), (sx * (w - .02), H, -d + .02), (sx * (w - .03), 1.6, -d - .05), (sx * (w - .04), b, -d - .22)], 10), .043, 20)
        K.tube(m, [(sx * (w + .025), .42, d + .025), (sx * (w + .02), .42, -d - .08)], .027, 16)
    K.tube(m, [(-w - .02, .56, d + .01), (w + .02, .56, d + .01)], .027, 16); K.tube(m, [(-w - .02, .34, -d - .09), (w + .02, .34, -d - .09)], .027, 16)
    for y, h in ((1.44, .11), (1.70, .11), (2.02, .21)):                                      # the back, slightly hollow
        zz = -d - .035 - .17 * max(0, (y - 1.5) / .68)
        pts = [(-w + .03 + (2 * w - .06) * i / 12, 0, zz - .07 * (1 - ((i - 6) / 6) ** 2)) for i in range(13)]
        for (x0, _, z0), (x1, _, z1) in zip(pts, pts[1:]):
            K.face(m, [(x0, y - h / 2, z0 + .018), (x1, y - h / 2, z1 + .018), (x1, y + h / 2, z1 + .012), (x0, y + h / 2, z0 + .012)], True)
            K.face(m, [(x1, y - h / 2, z1 - .018), (x0, y - h / 2, z0 - .018), (x0, y + h / 2, z0 - .024), (x1, y + h / 2, z1 - .024)], True)
            K.face(m, [(x0, y + h / 2, z0 + .012), (x1, y + h / 2, z1 + .012), (x1, y + h / 2, z1 - .024), (x0, y + h / 2, z0 - .024)]); K.face(m, [(x1, y - h / 2, z1 + .018), (x0, y - h / 2, z0 + .018), (x0, y - h / 2, z0 - .018), (x1, y - h / 2, z1 - .018)])
    i = len(M.v)
    M.v += [R_ @ v for v in K.v]; M.f += [[i + k for k in f] for f in K.f]; M.m += K.m; M.s += K.s


def chairs():
    """choosing an agency: four chairs in a row, and the one you would offer the job to"""
    small((.80, .50, .09), (.62, .36, .055)); real('chair', (.30, .17, .085), .5, bump=.25, scale=18, vary=.10, spread=.09); real('chair_v', (.10, .022, .50), .36, bump=.08, scale=22, vary=.05, spread=.03, coat=.35)
    M = Mesh('floor'); M.box('table', -16, 16, -.3, 0, -3, 14); M.build(); M = Mesh('chairs')
    for i, (x, r) in enumerate(((-3.05, .10), (-1.02, -.05), (1.02, .0), (3.05, -.12))):
        chair(M, 'chair_v' if i == 2 else 'chair', x, (0, .06, .22, -.03)[i], r, i)
    M.build()
    st.world((1, .86, .62), .20)
    light((-6.5, 6.5, 6), (0, 1, 0), 900, .6, (1, .88, .70)); light((6, 4, 5), (0, 1, 0), 120, 3, (1, .7, .45))
    light((1.6, 7.6, 3.0), (1.02, .6, .05), 120, .35, (1, .93, .82), spread=32)
    return dict(cam=((0, 3.0, 17), (0, 1.22, 0), 15.5), focus=(1, 1.2, .3), f=.35, expo=.05)


SCENES = {f'shop-{k}': (lambda k=k: shop(k)) for k in ('build', 'find', 'win', 'grow')}
SCENES.update(city=city, pencils=pencils, lens=lens, keys=keys, scales=scales, answer=answer, rupee=rupee, table=lambda: rupee(False), piles=lambda: rupee(True, True), chairs=chairs)

if __name__ == '__main__':
    for name in A.want.split(','):
        s = st.reset()
        x = SCENES[name]()
        c = st.camera(s, x['cam'], x.get('focus'), x.get('f', 0))
        s.render.resolution_x, s.render.resolution_y = A.w, A.h
        s.view_settings.exposure = x.get('expo', 0)
        if 'points' in x:                                                                     # where the labels go, as shares of the picture
            json.dump({k: st.project(s, c, [v])[0] for k, v in x['points'].items()}, open(f'{st.OUT}/{name}.json', 'w'), indent=1)
        st.shoot(s, f'{st.OUT}/{name}.png')
