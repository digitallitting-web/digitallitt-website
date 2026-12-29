"""Builds the commercial street: 'YOUR BUSINESS' storefront (left), Digitallitt (right).
Two light states live in the same file: A = before, B = after the transformation."""
import bpy, math, random
from mathutils import Vector
import kit
from kit import mat, glass_mat, Mesh, POTS_HI, leaves

rnd = random.Random(7)
OBJ = {}


def materials():
    mat('brick', (1, 1, 1), .85, tex='brick', tile=1.8)
    mat('brick_dark', (.42, .44, .5), .85, tex='brick', tile=1.8)
    mat('brick_pale', (1.25, 1.35, 1.4), .85, tex='brick', tile=1.8)
    mat('paving', (.8, .8, .82), .6, tex='paving', tile=3, rmap=True)
    mat('kerb', (.62, .62, .62), .7, tex='concrete', tile=3)
    mat('asphalt', (1, 1, 1), .7, tex='asphalt', tile=5, rmap=True)
    mat('line', (.62, .61, .57), .7, tex='plaster', tile=2)
    mat('concrete', (.62, .63, .66), .6, tex='concrete', tile=3)
    mat('concrete_floor', (.34, .345, .37), .28, tex='concrete', tile=6, nrm=.25)
    mat('stone', (.72, .69, .62), .75, tex='plaster', tile=2)
    mat('render_wall', (.36, .37, .40), .8, tex='plaster', tile=3)
    mat('render_warm', (.58, .52, .44), .85, tex='plaster', tile=3)
    mat('shop_wall', (.70, .64, .55), .85, tex='plaster', tile=3)
    mat('oak', (.9, .85, .8), .5, tex='oak', tile=1.6)
    mat('oak_dark', (.33, .29, .27), .5, tex='oak', tile=1.6)
    mat('paint', (.030, .068, .058), .38)              # shopfront joinery: bottle green
    mat('paint_cream', (.70, .64, .52), .5)
    mat('black_metal', (.028, .029, .034), .38, .6)
    mat('graphite', (.075, .078, .088), .45, .35)
    mat('steel', (.55, .56, .58), .3, 1)
    mat('dark', (.012, .012, .015), .7)
    mat('roof', (.05, .05, .055), .8)
    mat('awning_a', (.62, .57, .47), .9, tex='fabric', tile=.25)
    mat('awning_b', (.035, .085, .07), .9, tex='fabric', tile=.25)
    mat('sofa', (.17, .16, .30), .9, tex='fabric', tile=.25)
    mat('rug', (.12, .11, .16), .95, tex='fabric', tile=.25)
    mat('desk', (.78, .77, .75), .45)
    mat('curtain', (.55, .50, .42), .9, tex='fabric', tile=.4)
    mat('screen_off', (.01, .01, .014), .12)
    mat('leaf1', (.055, .16, .045), .55)
    mat('leaf2', (.09, .22, .06), .55)
    mat('leaf3', (.035, .10, .04), .5)
    mat('bark', (.10, .075, .055), .9)
    mat('soil', (.03, .022, .016), 1)
    mat('terracotta', (.50, .20, .11), .75)
    mat('glaze_chalk', (.80, .77, .70), .28)
    mat('glaze_ink', (.030, .055, .10), .16)
    mat('glaze_green', (.05, .16, .12), .16)
    mat('glaze_persimmon', (.80, .16, .045), .24)
    mat('glaze_sand', (.56, .42, .28), .55)
    mat('glaze_stone', (.34, .33, .31), .5)
    mat('chrome', (.8, .8, .82), .12, 1)
    mat('rubber', (.02, .02, .02), .8)
    mat('sign_old', (.62, .55, .40), .6)
    mat('leather', (.28, .12, .05), .5)
    # light emitters: name = channel the web runtime can dim independently
    mat('em_agency', (1, .97, .94), emit=7)
    mat('em_violet', (.36, .16, 1), emit=16)
    mat('em_blue', (.10, .30, 1), emit=14)
    mat('em_sign', (.93, .90, 1), emit=9)
    mat('em_lamp', (1, .80, .55), emit=26)
    mat('em_shop', (1, .66, .34), emit=22)
    mat('em_window', (1, .60, .28), emit=.75)
    mat('em_window_cool', (.55, .68, 1), emit=.7)
    mat('em_newsign', (1, .93, .84), emit=6)
    glass_mat('glass')


POT_MATS = ['glaze_chalk', 'glaze_ink', 'glaze_green', 'glaze_persimmon', 'glaze_sand', 'glaze_stone', 'terracotta', 'glaze_chalk']


def pot(M, x, y, z, h, kind=None, m=None, seg=20, hi=True):
    kind = kind or rnd.choice(['vase', 'bottle', 'jug', 'bowl', 'cup', 'moon', 'gourd'])
    M.lathe(m or rnd.choice(POT_MATS), (POTS_HI if hi else kit.POTS)[kind], (x, y, z), seg, h)


def sash_window(A, G, x, y, w, h, z, frame, lit=None, reveal=.18, bars=(2, 2), curtain=False, lint=True):
    """a window sitting in a wall whose outer face is at z"""
    if lint:
        A.box('stone', x - w / 2 - .14, x + w / 2 + .14, y + h, y + h + .24, z - .02, z + .07, 'k')
        A.box('stone', x - w / 2 - .12, x + w / 2 + .12, y - .1, y, z - .02, z + .14, 'k')
    zi = z - reveal
    A.box(frame, x - w / 2, x - w / 2 + .07, y, y + h, zi, zi + .08, 'k')
    A.box(frame, x + w / 2 - .07, x + w / 2, y, y + h, zi, zi + .08, 'k')
    A.box(frame, x - w / 2 + .07, x + w / 2 - .07, y + h - .08, y + h, zi, zi + .08, 'k')
    A.box(frame, x - w / 2 + .07, x + w / 2 - .07, y, y + .09, zi, zi + .08, 'k')
    nx, ny = bars
    for i in range(1, nx):
        q = x - w / 2 + w * i / nx
        A.box(frame, q - .02, q + .02, y + .09, y + h - .08, zi, zi + .05, 'k')
    for j in range(1, ny):
        q = y + h * j / ny
        A.box(frame, x - w / 2 + .07, x + w / 2 - .07, q - .025, q + .025, zi, zi + .06, 'k')
    G.face('glass', [(x - w / 2, y, zi + .02), (x + w / 2, y, zi + .02), (x + w / 2, y + h, zi + .02), (x - w / 2, y + h, zi + .02)])
    b = zi - .5
    if curtain:
        for s in (-1, 1):
            for k in range(5):
                q = x + s * (w / 2 - .05 - k * .07)
                A.box('curtain', q - .035, q + .035, y + .05, y + h, b + .32 + (k % 2) * .05, b + .36 + (k % 2) * .05, 'k')
    A.face(lit or 'dark', [(x - w / 2, y, b), (x + w / 2, y, b), (x + w / 2, y + h, b), (x - w / 2, y + h, b)])


def wall_with_holes(A, m, x0, x1, y0, y1, z, holes, reveal=.2):
    """front-facing wall with rectangular holes [(x0,x1,y0,y1)], adds the reveals"""
    xs = sorted({x0, x1, *[h[0] for h in holes], *[h[1] for h in holes]})
    ys = sorted({y0, y1, *[h[2] for h in holes], *[h[3] for h in holes]})
    for i in range(len(xs) - 1):
        for j in range(len(ys) - 1):
            a, b, c, d = xs[i], xs[i + 1], ys[j], ys[j + 1]
            if any(h[0] <= a and h[1] >= b and h[2] <= c and h[3] >= d for h in holes):
                continue
            A.face(m, [(a, c, z), (b, c, z), (b, d, z), (a, d, z)])
    for a, b, c, d in holes:
        r = z - reveal
        A.face(m, [(a, c, r), (a, c, z), (a, d, z), (a, d, r)][::-1])
        A.face(m, [(b, c, z), (b, c, r), (b, d, r), (b, d, z)][::-1])
        A.face(m, [(a, d, z), (b, d, z), (b, d, r), (a, d, r)][::-1])
        A.face(m, [(a, c, r), (b, c, r), (b, c, z), (a, c, z)][::-1])


def ground():
    A = Mesh('arch_ground')
    # pavement in strips so the lightmap keeps detail near the shopfronts
    for x in range(-28, 28, 4):
        A.face('paving', [(x, .0, 4.2), (x + 4, 0, 4.2), (x + 4, 0, 0), (x, 0, 0)])
        A.face('asphalt', [(x, -.14, 13), (x + 4, -.14, 13), (x + 4, -.14, 4.42), (x, -.14, 4.42)])
        A.face('paving', [(x, 0, 30), (x + 4, 0, 30), (x + 4, 0, 13.2), (x, 0, 13.2)])
        A.box('kerb', x + .01, x + 3.99, -.14, .012, 4.2, 4.42, 'kblr')
        A.box('kerb', x + .01, x + 3.99, -.14, .012, 12.98, 13.2, 'fblr')
    A.face('paving', [(-10, 0, 0), (3.6, 0, 0), (3.6, 0, -14), (-10, 0, -14)])
    for i in range(-9, 10):
        A.box('line', i * 3 - .75, i * 3 + .75, -.14, -.132, 8.62, 8.76, 'b')
    A.box('line', -28, 28, -.14, -.133, 4.62, 4.72, 'b')
    for i in range(7):      # zebra crossing in front of the gap
        A.box('line', -2.6 + i * .8, -2.15 + i * .8, -.14, -.131, 5.1, 12.4, 'b')
    return A


def shop():
    A, D, G = Mesh('arch_shop'), Mesh('detail_shop'), Mesh('glass_shop')
    X0, X1, H = -12.0, -3.0, 7.9
    # upper brick storey
    wins = [(-10.4, 1.3), (-7.5, 1.3), (-4.6, 1.3)]
    holes = [(x - w / 2, x + w / 2, 4.75, 6.75) for x, w in wins]
    wall_with_holes(A, 'brick', X0, X1, 4.05, H - .5, 0, holes)
    for i, (x, w) in enumerate(wins):
        sash_window(A, G, x, 4.75, w, 2.0, 0, 'paint_cream', 'em_window' if i == 1 else None, bars=(2, 2), curtain=True)
    # cornice with dentils, parapet
    A.box('stone', X0 - .06, X1 + .06, H - .5, H - .38, -.05, .1, 'k')
    for i in range(38):
        x = X0 + .12 + i * .238
        A.box('stone', x, x + .12, H - .38, H - .24, 0, .15, 'kt')
    A.box('stone', X0 - .1, X1 + .1, H - .24, H - .1, -.05, .24, 'k')
    A.box('stone', X0 - .06, X1 + .06, H - .1, H + .28, -.3, .1, 'b')
    A.box('brick', X0, X1, 0, H, -9, -.3, 'fbk')
    A.face('roof', [(X0, H, -.3), (X1, H, -.3), (X1, H, -9), (X0, H, -9)])
    for cx in (-11.2, -4.1):    # chimneys
        A.box('brick_dark', cx - .5, cx + .5, H, H + 1.5, -5, -4.2, 'b')
        A.box('stone', cx - .56, cx + .56, H + 1.5, H + 1.62, -5.06, -4.14, '')
        for k in (-.25, .25):
            D.lathe('terracotta', [(.13, 0), (.15, .1), (.12, .2), (.12, .5), (.15, .55), (.1, .55)], (cx + k, H + 1.62, -4.6), 12)
    # ground floor joinery
    for x in (X0, -8.55, -6.75, X1 - .34):
        w = .34 if x in (X0, X1 - .34) else .26
        A.box('paint', x, x + w, 0, 3.25, -.12, .1, 'kb')
        A.box('paint', x - .03, x + w + .03, 0, .3, -.1, .14, 'kb')
        A.box('paint', x - .03, x + w + .03, 3.05, 3.25, -.1, .15, 'kb')
        A.box('paint', x + .07, x + w - .07, .5, 2.85, .1, .115, 'k')
    for a, b in ((X0 + .34, -8.55), (-6.49, X1 - .34)):
        A.box('paint', a, b, 0, .62, -.1, .04, 'kb')
        n = 3
        for k in range(n):
            q = a + (b - a) * k / n
            A.box('paint', q + .1, q + (b - a) / n - .1, .14, .5, .04, .06, 'k')
        A.box('paint', a, b, .62, .7, -.14, .12, 'k')
        A.box('paint', a, b, 2.62, 2.7, -.08, .02, 'k')
        for k in range(1, 6):
            q = a + (b - a) * k / 6
            A.box('paint', q - .02, q + .02, 2.7, 3.05, -.06, 0, 'k')
        A.box('paint', (a + b) / 2 - .025, (a + b) / 2 + .025, .7, 2.62, -.06, .0, 'k')
        G.face('glass', [(a, .7, -.03), (b, .7, -.03), (b, 3.05, -.03), (a, 3.05, -.03)])
        # display plinth in the window
        A.box('oak', a + .02, b - .02, 0, .66, -1.15, -.16, 'kb')
    # recessed doorway
    A.face('paving', [(-8.29, .015, 0), (-6.75, .015, 0), (-6.75, .015, -.9), (-8.29, .015, -.9)])
    A.box('paint', -8.29, -8.24, 0, 3.05, -.9, 0, 'kf')
    A.box('paint', -6.8, -6.75, 0, 3.05, -.9, 0, 'kf')
    dz = -.9
    A.box('paint', -8.24, -8.08, 0, 2.5, dz - .06, dz, 'k')
    A.box('paint', -6.96, -6.8, 0, 2.5, dz - .06, dz, 'k')
    A.box('paint', -8.08, -6.96, 0, .75, dz - .06, dz, 'k')
    A.box('paint', -8.08, -6.96, 2.32, 2.5, dz - .06, dz, 'k')
    A.box('paint', -7.92, -7.12, .18, .6, dz, dz + .02, 'k')
    A.box('paint', -8.24, -6.8, 2.5, 2.6, dz - .08, dz + .04, 'k')
    G.face('glass', [(-8.08, .75, dz - .03), (-6.96, .75, dz - .03), (-6.96, 2.32, dz - .03), (-8.08, 2.32, dz - .03)])
    G.face('glass', [(-8.24, 2.6, dz - .03), (-6.8, 2.6, dz - .03), (-6.8, 3.05, dz - .03), (-8.24, 3.05, dz - .03)])
    D.tube('chrome', [(-7.03, .98, dz + .06), (-7.03, 1.5, dz + .06)], .018)
    # fascia
    A.box('paint', X0, X1, 3.25, 4.0, -.3, .16, 'kb')
    A.box('paint', X0 + .5, X1 - .5, 3.37, 3.9, .16, .175, 'k')
    A.box('stone', X0 - .06, X1 + .06, 4.0, 4.12, -.05, .28, 'k')
    A.face('paint', [(X0, 3.05, .0), (X1, 3.05, 0), (X1, 3.05, -1), (X0, 3.05, -1)][::-1])
    # awning: cream / green stripes over both windows
    for a, b in ((X0 + .2, -8.35), (-6.65, X1 - .2)):
        n = 12
        for k in range(n):
            q0, q1 = a + (b - a) * k / n, a + (b - a) * (k + 1) / n
            m = 'awning_a' if k % 2 else 'awning_b'
            top, out = 3.16, 1.15
            A.face(m, [(q0, 2.72, out), (q1, 2.72, out), (q1, top, .16), (q0, top, .16)])
            A.face(m, [(q0, 2.72, out), (q1, 2.72, out), (q1, top, .15), (q0, top, .15)][::-1])
            seg = 5
            arc = [(q0 + (q1 - q0) * i / seg, 2.52 - .06 * math.sin(math.pi * i / seg), out + .005) for i in range(seg + 1)]
            A.face(m, arc + [(q1, 2.72, out), (q0, 2.72, out)])
            A.face(m, (arc + [(q1, 2.72, out), (q0, 2.72, out)])[::-1])
        for q in (a + .05, b - .05):
            D.tube('black_metal', [(q, 2.72, out - .02), (q, 2.6, .12)], .014)
    # gooseneck lamps over the sign
    for x in (-10.6, -8.5, -6.5, -4.4):
        D.tube('black_metal', [(x, 4.02, .2), (x, 4.32, .3), (x, 4.42, .5), (x, 4.36, .72)], .018)
        D.lathe('black_metal', [(.17, 0), (.15, .05), (.05, .13), (.02, .14)], (x, 4.2, .76), 16)
    # interior
    A.face('oak', [(X0 + .3, .01, -.9), (X1 - .3, .01, -.9), (X1 - .3, .01, -6), (X0 + .3, .01, -6)])
    A.face('shop_wall', [(X0 + .3, 0, -6), (X1 - .3, 0, -6), (X1 - .3, 3.3, -6), (X0 + .3, 3.3, -6)])
    A.face('shop_wall', [(X0 + .3, 0, -.15), (X0 + .3, 0, -6), (X0 + .3, 3.3, -6), (X0 + .3, 3.3, -.15)])
    A.face('shop_wall', [(X1 - .3, 0, -6), (X1 - .3, 0, -.15), (X1 - .3, 3.3, -.15), (X1 - .3, 3.3, -6)])
    A.face('shop_wall', [(X0 + .3, 3.3, -.15), (X0 + .3, 3.3, -6), (X1 - .3, 3.3, -6), (X1 - .3, 3.3, -.15)])
    for a, b in ((-11.5, -8.4), (-6.6, -3.5)):      # shelving on the back wall
        for y in (.55, 1.05, 1.55, 2.05, 2.55):
            A.box('oak', a, b, y, y + .04, -5.98, -5.6, 'k')
            x = a + .18
            while x < b - .15:
                h = rnd.uniform(.16, .36)
                pot(D, x, y + .04, -5.78 + rnd.uniform(-.05, .05), h, seg=12, hi=False)
                x += h * .75 + rnd.uniform(.06, .16)
        for x in (a, (a + b) / 2, b - .04):
            A.box('oak', x, x + .04, 0, 2.75, -5.98, -5.6, 'kb')
    A.box('oak_dark', -8.6, -6.4, 0, .98, -4.6, -3.9, 'b')     # counter
    A.box('stone', -8.68, -6.32, .98, 1.03, -4.68, -3.82, '')
    for x, h, k, m in ((-8.4, .3, 'moon', 'glaze_ink'), (-6.6, .42, 'vase', 'glaze_chalk'), (-7.9, .14, 'bowl', 'glaze_persimmon')):
        pot(D, x, 1.03, -4.2, h, k, m)
    # window displays
    heroes = [(-11.25, .78, 'vase', 'glaze_green'), (-10.72, .5, 'moon', 'glaze_chalk'), (-10.2, .3, 'bowl', 'glaze_persimmon'), (-9.72, .92, 'bottle', 'glaze_ink'),
              (-9.2, .58, 'gourd', 'glaze_sand'), (-8.86, .34, 'jug', 'glaze_chalk'),
              (-6.2, .42, 'jug', 'glaze_ink'), (-5.75, .88, 'gourd', 'glaze_chalk'), (-5.2, .34, 'bowl', 'glaze_green'), (-4.72, .66, 'moon', 'glaze_persimmon'),
              (-4.2, .8, 'vase', 'glaze_stone'), (-3.72, .46, 'bottle', 'glaze_sand')]
    for x, h, k, m in heroes:
        pot(D, x, .66, -.62 + rnd.uniform(-.14, .14), h, k, m, 32)
    # pendants
    for x in (-10, -7.5, -5):
        D.tube('black_metal', [(x, 3.3, -2.6), (x, 2.5, -2.6)], .008, 5)
        D.lathe('paint_cream', [(.24, 0), (.22, .06), (.1, .18), (.03, .22)], (x, 2.3, -2.6), 18)
    # potted olives either side of the door + A-board
    for x in (-8.75, -6.3):
        D.lathe('terracotta', [(.0, 0), (.16, 0), (.2, .05), (.25, .4), (.28, .42), (.28, .48), (.24, .48), (.22, .4)], (x, 0, .62), 18)
        D.lathe('soil', [(0, .4), (.23, .4)], (x, 0, .62), 12)
        D.tube('bark', [(x, .4, .62), (x + .02, .8, .6), (x - .01, 1.12, .62)], .022, 6)
        leaves(D, ['leaf1', 'leaf2', 'leaf3'], (x, 1.42, .62), .36, 260, .12, int(x * 10) + 200, 1.1)
    for s in (-1, 1):
        a, b = 1.05, .0
        D.face('dark', [(-5.3, 0, 1.55 + s * .26), (-4.72, 0, 1.55 + s * .26), (-4.72, .95, 1.55), (-5.3, .95, 1.55)][::s])
    D.box('oak', -5.33, -4.69, .93, .98, 1.52, 1.58)
    # downpipe and side lantern
    D.tube('black_metal', [(X1 - .1, H - .5, .12), (X1 - .1, 4.2, .12), (X1 - .1, 4.1, .3), (X1 - .1, 3.2, .2), (X1 - .1, 0, .2)], .045)
    # signs
    s0 = Mesh('sign_before')
    s0.text('sign_old', 'YOUR BUSINESS', -7.5, 3.63, .19, .47, .03, 'serif', space=1.08)
    s1 = Mesh('sign_after')
    w = s1.text('em_newsign', 'YOUR BUSINESS', -7.2, 3.635, .22, .44, .05, 'brand', space=1.0)
    brandmark(s1, 'em_newsign', -7.2 - w / 2 - .42, 3.63, .22, .25, .05)
    E = Mesh('emit_shop')
    for x in (-10, -7.5, -5):
        E.lathe('em_shop', [(0, 0), (.07, .02), (.09, .08), (.05, .15), (0, .16)], (x, 2.26, -2.6), 12)
    for x in (-10.6, -8.5, -6.5, -4.4):
        E.lathe('em_shop', [(.13, 0), (0, .005)], (x, 4.215, .76), 12)
    return A, D, G, s0, s1, E


def brandmark(M, m, x, y, z, r, depth):
    """demo client's mark: a bowl with a sun resting in it"""
    n = 28
    pts = [(x + r * math.cos(math.pi + math.pi * i / n), y - .02 + r * math.sin(math.pi + math.pi * i / n)) for i in range(n + 1)]
    f, b = z + depth / 2, z - depth / 2
    M.face(m, [(a, c, f) for a, c in pts])
    M.face(m, [(a, c, b) for a, c in pts][::-1])
    q = pts + [pts[0]]
    for i in range(len(q) - 1):
        (a, c), (d, e) = q[i], q[i + 1]
        M.face(m, [(a, c, b), (d, e, b), (d, e, f), (a, c, f)])
    cy, cr = y + r * .52, r * .42
    pts = [(x + cr * math.cos(2 * math.pi * i / n), cy + cr * math.sin(2 * math.pi * i / n)) for i in range(n)]
    M.face(m, [(a, c, f) for a, c in pts])
    M.face(m, [(a, c, b) for a, c in pts][::-1])
    for i in range(n):
        (a, c), (d, e) = pts[i], pts[(i + 1) % n]
        M.face(m, [(a, c, b), (d, e, b), (d, e, f), (a, c, f)])


def agency():
    A, I, D, G = Mesh('arch_agency'), Mesh('office_shell'), Mesh('detail_office'), Mesh('glass_agency')
    E, V = Mesh('emit_agency'), Mesh('emit_violet')
    X0, X1, H, GF = 2.0, 15.0, 10.6, 4.3
    # structural frame
    # columns stop under the parapet and the fascia sits between them: no two faces may share a plane, or the bake goes black
    A.box('concrete', X0, X0 + .55, 0, H - .55, -.6, .15, 'kb')
    A.box('concrete', X1 - .55, X1, 0, H - .55, -.6, .15, 'kb')
    A.box('concrete', X0 + .55, X1 - .55, GF, GF + 1.5, -.5, .13, 'k')
    A.box('concrete', X0, X1, H - .55, H + .15, -.6, .15, 'kb')
    A.box('concrete', X0 + .55, X1 - .55, 7.95, 8.2, -.6, .05, 'k')
    A.box('concrete', X0, X1, 0, H + .15, -13.4, -.6, 'fbk')
    A.face('roof', [(X0, H, -.5), (X1, H, -.5), (X1, H, -13.4), (X0, H, -13.4)])
    # ground floor curtain wall, entrance bay x 7.35..9.65
    ex0, ex1 = 7.2, 9.8
    for a, b, n in ((X0 + .55, ex0, 3), (ex1, X1 - .55, 3)):
        A.box('graphite', a, b, 0, .12, -.16, .02, 'kb')
        A.box('graphite', a, b, GF - .14, GF, -.16, .02, 'k')
        for k in range(n + 1):
            x = a + (b - a) * k / n
            A.box('graphite', x - .035, x + .035, .12, GF - .14, -.2, .04, 'k')
        G.face('glass', [(a, .12, -.08), (b, .12, -.08), (b, GF, -.08), (a, GF, -.08)])
    # portal
    A.box('black_metal', ex0, ex0 + .22, 0, 3.42, -.7, .75, 'b')
    A.box('black_metal', ex1 - .22, ex1, 0, 3.42, -.7, .75, 'b')
    A.box('black_metal', ex0, ex1, 3.2, 3.42, -.7, .75, '')
    for q in ((ex0 + .22, ex0 + .245, 0, 3.2), (ex1 - .245, ex1 - .22, 0, 3.2), (ex0 + .22, ex1 - .22, 3.175, 3.2)):
        V.box('em_violet', *q, .60, .66)
    A.box('graphite', ex0, ex1, 3.42, GF, -.16, .0, 'k')
    # fascia sign
    S = Mesh('sign_agency')
    S.text('em_sign', 'digitallitt', 8.5, 5.12, .26, 1.05, .07, 'brand', space=.98, res=6)
    for x in (6.4, 8.5, 10.6):
        A.cyl('black_metal', x, 5.0, 5.02, .2, .01, 4)
    # upper curtain walls with fins
    for y0, y1 in ((GF + 1.5, 7.95), (8.2, H - .55)):
        n = 12
        a, b = X0 + .55, X1 - .55
        for k in range(n + 1):
            x = a + (b - a) * k / n
            A.box('graphite', x - .03, x + .03, y0, y1, -.3, .12, 'k')
        G.face('glass', [(a, y0, -.2), (b, y0, -.2), (b, y1, -.2), (a, y1, -.2)])
        A.face('concrete', [(a, y0, -.2), (b, y0, -.2), (b, y0, -6), (a, y0, -6)])
        A.face('render_wall', [(a, y0, -6), (b, y0, -6), (b, y1, -6), (a, y1, -6)])
        A.face('render_wall', [(a, y0, -.5), (a, y0, -6), (a, y1, -6), (a, y1, -.5)])
        A.face('render_wall', [(b, y0, -6), (b, y0, -.5), (b, y1, -.5), (b, y1, -6)])
        A.face('render_wall', [(a, y1, -.5), (a, y1, -6), (b, y1, -6), (b, y1, -.5)])
        for k in range(5):
            E.box('em_agency', a + .8 + k * 2.4, a + 2.4 + k * 2.4, y1 - .06, y1 - .02, -3, -2.9)
        for k in range(4):
            x = a + 1.2 + k * 3
            A.box('desk', x, x + 1.7, y0 + .72, y0 + .76, -3, -2.2, '')
            A.box('black_metal', x + .5, x + 1.2, y0 + .9, y0 + 1.3, -2.62, -2.58, '')
            leaves(D, ['leaf1', 'leaf3'], (x - .5, y0 + .9, -1), .3, 60, .2, 300 + k + int(y0), 1.2)
    # brand tubes: the rhythm of d-i-g-i-t-a-l-l-i-t-t as light
    for i, h in enumerate((1.9, 1.25, 1.5, 1.25, 1.9, 1.25, 2.6, 2.6, 1.25, 1.9, 1.9)):
        x = 11.9 + i * .2
        V.tube('em_violet' if i % 3 else 'em_blue', [(x, 6.1, .2), (x, 6.1 + h, .2)], .022, 6)

    # --- interior (z -0.2 .. -13), separate lightmap
    x0, x1, zb, C = X0 + .55, X1 - .55, -13.0, 4.1
    for i in range(6):
        for j in range(4):
            a, b = x0 + (x1 - x0) * i / 6, x0 + (x1 - x0) * (i + 1) / 6
            c, d = -.1 + (zb + .1) * j / 4, -.1 + (zb + .1) * (j + 1) / 4
            I.face('concrete_floor', [(a, .012, c), (b, .012, c), (b, .012, d), (a, .012, d)])
    I.face('graphite', [(x0, C, 0), (x0, C, zb), (x1, C, zb), (x1, C, 0)])
    I.face('render_wall', [(x0, 0, zb), (x1, 0, zb), (x1, C, zb), (x0, C, zb)])
    I.face('concrete', [(x1, 0, zb), (x1, 0, 0), (x1, C, 0), (x1, C, zb)])
    I.face('dark', [(x0, 0, 0), (x0, 0, zb), (x0, C, zb), (x0, C, 0)])
    k = 0
    z = -.35
    while z > zb:       # acoustic oak slats on the left wall
        I.box('oak_dark', x0, x0 + .09, 0, C, z - .09, z, 'lbt')
        z -= .17
    # ceiling light rails running to the back wall
    for x in (4.3, 6.4, 8.5, 10.6, 12.7):
        E.box('em_agency', x - .035, x + .035, C - .14, C - .1, -12.2, -.9)
        I.box('black_metal', x - .06, x + .06, C - .1, C, -12.3, -.8, 't')
    # wall screen surround
    I.box('black_metal', 4.72, 12.28, .52, 3.88, zb, zb + .1, 'k')
    I.face('screen_off', [(4.85, .65, zb + .105), (12.15, .65, zb + .105), (12.15, 3.75, zb + .105), (4.85, 3.75, zb + .105)])
    for q in ((4.6, 12.4, .40, .425), (4.6, 12.4, 3.975, 4.0)):
        V.box('em_violet', *q, zb + .02, zb + .06)
    # strategy table
    I.cbox('oak', 8.5, .93, -7.4, 3.6, .06, 1.25, .012)
    for x in (7.05, 9.95):
        I.box('black_metal', x - .04, x + .04, 0, .9, -7.85, -6.95, 'b')
    # desks along the left, meeting nook on the right
    for z in (-3.4, -6.4, -9.4):
        I.cbox('desk', 4.35, .74, z, 1.5, .04, 2.0, .01)
        for s in (-.9, .9):
            I.box('black_metal', 3.72, 3.78, 0, .72, z + s - .03, z + s + .03, 'b')
            I.box('black_metal', 4.92, 4.98, 0, .72, z + s - .03, z + s + .03, 'b')
        for s in (-.5, .5):
            D.cbox('black_metal', 3.95, 1.2, z + s, .03, .46, .8, .01)
            D.box('black_metal', 3.88, 3.92, .76, 1.1, z + s - .03, z + s + .03)
            D.cbox('desk', 4.5, .775, z + s, .16, .02, .42, .006)
            chair(D, 5.35, z + s, math.pi / 2)
        pot(D, 4.75, .76, z, .13, 'cup', 'glaze_persimmon' if z == -6.4 else 'glaze_chalk', 16)
    for x, z, r in ((6.2, -6.5, 0), ):
        pass
    # sofa nook right
    I.cbox('rug', 12.6, .02, -4.6, 2.6, .03, 3.4, .01)
    D.cbox('sofa', 13.72, .42, -4.6, .95, .34, 2.7, .08, seg=3)
    D.cbox('sofa', 14.1, .78, -4.6, .26, .6, 2.7, .1, seg=3)
    for s in (-1, 1):
        D.cbox('sofa', 13.72, .58, -4.6 + s * 1.28, .95, .44, .22, .08, seg=3)
        D.cbox('sofa', 13.66, .64, -4.6 + s * .58, .8, .16, 1.1, .06, seg=3)
    I.lathe('oak', [(0, .36), (.48, .36), (.5, .38), (.5, .41), (0, .41)], (12.3, 0, -4.6), 28)
    I.cyl('black_metal', 12.3, 0, .36, -4.6, .04)
    pot(D, 12.4, .41, -4.5, .3, 'moon', 'glaze_chalk', 24)
    # planting
    for x, z, h in ((3.0, -1.4, 1.5), (13.9, -1.5, 1.8), (13.9, -9.6, 1.6), (6.5, -1.3, .0), (10.6, -12.2, 0)):
        if not h:
            continue
        D.lathe('graphite', [(0, 0), (.24, 0), (.28, .05), (.32, .55), (.29, .55), (.27, .48), (0, .48)], (x, 0, z), 20)
        for k in range(9):
            a = k * 2.4
            tip = (x + math.cos(a) * .42, h * (.75 + .05 * k), z + math.sin(a) * .42)
            D.tube('bark', [(x, .45, z), (x + math.cos(a) * .12, h * .6, z + math.sin(a) * .12), tip], .009, 5)
            leaves(D, ['leaf1', 'leaf3', 'leaf2'], tip, .2, 12, .3, 40 + k + int(x), 1, .5)
    # sliding doors
    doors = []
    for n, a, b in (('door_l', ex0 + .24, 8.5), ('door_r', 8.5, ex1 - .24)):
        d = Mesh(n)
        for q in ((a, a + .06, 0, 3.15), (b - .06, b, 0, 3.15), (a, b, 0, .1), (a, b, 3.07, 3.15)):
            d.box('black_metal', *q, -.12, -.06)
        xh = b - .16 if n == 'door_l' else a + .16
        d.tube('chrome', [(xh, .8, -.02), (xh, 1.7, -.02)], .016)
        d.face('glass', [(a, .1, -.09), (b, .1, -.09), (b, 3.1, -.09), (a, 3.1, -.09)])
        doors.append(d)
    return A, I, D, G, S, E, V, doors


def chair(D, x, z, ry):
    c, s = math.cos(ry), math.sin(ry)

    def T(a, b):
        return x + a * c + b * s, z - a * s + b * c
    X, Z = T(0, 0)
    D.cbox('graphite', X, .47, Z, .48, .07, .46, .03, ry)
    X, Z = T(0, .22)
    D.cbox('graphite', X, .78, Z, .44, .46, .05, .025, ry, .12)
    D.cyl('chrome', x, .1, .44, z, .025, 8)
    for k in range(5):
        a = ry + k * 2 * math.pi / 5
        D.tube('black_metal', [(x, .1, z), (x + .28 * math.cos(a), .05, z + .28 * math.sin(a))], .016, 5)


def neighbours():
    A, G = Mesh('arch_neighbours'), Mesh('glass_neighbours')

    def block(m, x0, x1, h, z, floors, cols, frame, lit, seed, shop=True, d=8):
        r = random.Random(seed)
        fh = (h - 1.0 - (3.6 if shop else .4)) / floors
        holes, ws = [], (x1 - x0) / cols
        for f in range(floors):
            for c in range(cols):
                cx, y = x0 + ws * (c + .5), (3.9 if shop else .9) + f * fh
                holes.append((cx - .55, cx + .55, y, y + fh * .62))
        wall_with_holes(A, m, x0, x1, 3.6 if shop else 0, h, z, holes)
        for a, b, c, e in holes:
            q = r.random()
            sash_window(A, G, (a + b) / 2, c, b - a, e - c, z, frame, 'em_window' if q < lit else ('em_window_cool' if q > .93 else None), curtain=q < .3, lint=True)
        if shop:
            A.box('graphite', x0, x1, 3.1, 3.6, z - .2, z + .12, 'k')
            for c in range(cols + 1):
                q = x0 + (x1 - x0) * c / cols
                A.box('graphite', q - .12, q + .12, 0, 3.1, z - .15, z + .06, 'kb')
            G.face('glass', [(x0, 0, z - .08), (x1, 0, z - .08), (x1, 3.1, z - .08), (x0, 3.1, z - .08)])
            A.face('dark', [(x0, 0, z - .14), (x1, 0, z - .14), (x1, 3.1, z - .14), (x0, 3.1, z - .14)])
        A.box('stone', x0, x1, h, h + .3, z - .3, z + .16, 'kb')
        A.box(m, x0, x1, 0, h, z - d, z - .02, 'fkb')
        A.face('roof', [(x0, h, z), (x1, h, z), (x1, h, z - d), (x0, h, z - d)])
    block('brick_dark', -20.2, -12.05, 9.6, 0, 2, 4, 'paint_cream', .28, 4)
    block('render_warm', -28, -20.25, 8.2, 0, 2, 3, 'graphite', .2, 5)
    block('brick_pale', 15.05, 22, 8.8, 0, 2, 3, 'graphite', .3, 6)
    block('render_wall', 22.05, 28, 11, 0, 3, 3, 'graphite', .25, 7)
    # the lane between the two buildings
    block('brick_dark', -4.5, 1.95, 6.4, -12, 1, 4, 'paint_cream', .5, 8, True, 4)
    block('render_wall', -10, 0, 12.5, -20, 3, 5, 'graphite', .35, 9, False, 4)
    block('brick_dark', .5, 10, 15, -26, 4, 5, 'graphite', .35, 10, False, 4)
    # far side of the road, only ever seen in reflections and as bounce
    for i in range(7):
        x = -28 + i * 8
        h = 8 + (i * 37 % 5)
        A.box(['brick', 'render_wall', 'brick_pale'][i % 3], x, x + 7.95, 0, h, 30, 31, 'kfb')
        A.face(['brick', 'render_wall', 'brick_pale'][i % 3], [(x + 7.95, 0, 30), (x, 0, 30), (x, h, 30), (x + 7.95, h, 30)])
        for c in range(4):
            for f in range(3):
                if (c * 7 + f * 3 + i) % 4 == 0:
                    q, y = x + 1 + c * 1.8, 3.8 + f * 2.2
                    A.face('em_window', [(q + 1, y, 29.98), (q, y, 29.98), (q, y + 1.3, 29.98), (q + 1, y + 1.3, 29.98)])
    return A, G


def props():
    D, E = Mesh('detail_street'), Mesh('emit_lamps')
    for x in (-13.4, .15, 15.6):
        z = 3.75
        D.lathe('black_metal', [(0, 0), (.14, 0), (.14, .1), (.09, .16), (.09, .7), (.06, .8), (.045, .9), (.04, 4.2), (.06, 4.25), (.02, 4.3)], (x, 0, z), 14)
        D.tube('black_metal', [(x, 4.2, z), (x, 4.62, z + .02), (x, 4.78, z + .25), (x, 4.72, z + .5)], .028, 8)
        D.lathe('black_metal', [(.3, 0), (.26, .06), (.1, .16), (.04, .2)], (x, 4.48, z + .55), 18)
        E.lathe('em_lamp', [(.0, -.05), (.12, -.03), (.2, .02), (.24, .03)], (x, 4.48, z + .55), 14)
    # street tree in a timber planter
    tx, tz = -1.55, 3.2
    for q in (0, 1, 2):
        y = q * .16
        D.cbox('oak', tx, y + .08, tz + .5, 1.2, .145, .06, .01)
        D.cbox('oak', tx, y + .08, tz - .5, 1.2, .145, .06, .01)
        D.cbox('oak', tx - .57, y + .08, tz, .06, .145, .94, .01)
        D.cbox('oak', tx + .57, y + .08, tz, .06, .145, .94, .01)
    D.box('soil', tx - .54, tx + .54, .3, .42, tz - .47, tz + .47, 'b')
    D.tube('bark', [(tx, .4, tz), (tx + .04, 1.3, tz), (tx - .03, 2.3, tz + .04), (tx + .02, 3.0, tz)], .07, 8)
    r = random.Random(2)
    for k in range(11):
        a, el = r.uniform(0, 6.28), r.uniform(.4, 1.3)
        L = r.uniform(.8, 1.35)
        p0 = Vector((tx, 2.3 + r.uniform(0, .7), tz))
        p1 = p0 + Vector((math.cos(a) * math.cos(el), math.sin(el), math.sin(a) * math.cos(el))) * L
        D.tube('bark', [p0, p0.lerp(p1, .5) + Vector((0, .06, 0)), p1], .022, 5)
        leaves(D, ['leaf1', 'leaf2', 'leaf3', 'leaf2'], p1, .62, 230, .15, 60 + k, .8)
    leaves(D, ['leaf1', 'leaf2'], (tx, .5, tz), .5, 200, .16, 91, .4)
    # bench
    for k in range(4):
        D.cbox('oak', 5.0, .45, 3.35 + k * .12, 1.7, .035, .1, .008)
    for k in range(3):
        D.cbox('oak', 5.0, .62 + k * .13, 3.83 + k * .03, 1.7, .1, .03, .008)
    for x in (4.3, 5.7):
        D.tube('black_metal', [(x, 0, 3.32), (x, .42, 3.34), (x, .43, 3.76), (x, .95, 3.9)], .02, 6)
        D.tube('black_metal', [(x, .42, 3.7), (x, 0, 3.85)], .02, 6)
    # bollards
    for x in (-10.6, -8.6, -6.6, -4.6, 6.9, 10.4, 12.2, 14.0):
        D.lathe('black_metal', [(0, 0), (.09, 0), (.09, .06), (.06, .1), (.055, .82), (.07, .84), (.07, .9), (0, .95)], (x, 0, 4.0), 12)
    bicycle(D, -10.1, 3.25)
    # manhole
    D.lathe('graphite', [(.36, -.13), (.33, -.126), (0, -.126)], (5.5, 0, 7.2), 24)
    return D, E


def bicycle(D, x, z):
    R = .34
    for wx in (x - .52, x + .52):
        ring = [(wx + R * math.cos(t * math.pi / 14), R + R * math.sin(t * math.pi / 14), z) for t in range(29)]
        D.tube('rubber', ring, .02, 7, False)
        for k in range(10):
            a = k * math.pi / 5
            D.tube('chrome', [(wx, R, z), (wx + .32 * math.cos(a), R + .32 * math.sin(a), z)], .0035, 3, False)
    b, h, s, r, f = (x - .06, .3), (x + .36, .86), (x - .2, .84), (x - .52, .34), (x + .52, .34)
    for p, q in ((b, h), (b, s), (s, (x + .34, .8)), (b, r), (r, s), (h, f)):
        D.tube('glaze_persimmon', [(*p, z), (*q, z)], .017, 7)
    D.tube('chrome', [(*s, z), (x - .22, .97, z)], .012, 6)
    D.cbox('leather', x - .23, .99, z, .26, .05, .13, .022)
    D.tube('chrome', [(*h, z), (x + .35, .98, z)], .012, 6)
    D.tube('black_metal', [(x + .28, .98, z - .24), (x + .37, .99, z - .1), (x + .37, .99, z + .1), (x + .28, .98, z + .24)], .013, 6)
    D.lathe('black_metal', [(0, 0), (.09, 0), (.09, .012), (0, .012)], (x - .06, .3, z + .03), 14, 1, math.pi / 2, math.pi / 2)
    D.tube('chrome', [(x - .1, .02, z + .1), (x - .06, .28, z + .02)], .01, 5)


def after_only():
    """things that only exist once the business is connected: festoon lights and the line of light in the paving"""
    F, L = Mesh('after_festoon'), Mesh('after_line')
    spans = [((-13.4, 4.6, 3.8), (-9.0, 4.3, .4)), ((-9.0, 4.3, .4), (-4.2, 4.6, 3.2)), ((-4.2, 4.6, 3.2), (.15, 4.6, 3.8)), ((.15, 4.6, 3.8), (3.0, 4.9, .3))]
    for a, b in spans:
        a, b = Vector(a), Vector(b)
        pts = [a.lerp(b, t / 14) - Vector((0, .55 * 4 * (t / 14) * (1 - t / 14), 0)) for t in range(15)]
        F.tube('black_metal', pts, .009, 4)
        for p in pts[1:-1]:
            F.lathe('em_lamp', [(0, -.085), (.024, -.07), (.03, -.045), (.012, -.01)], p, 8)
    path = [(-7.52, .012, -.6), (-7.52, .012, 1.5)]
    for i in range(1, 7):
        t = i / 6 * math.pi / 2
        path.append((-7.52 + .5 * (1 - math.cos(t)), .012, 1.5 + .5 * math.sin(t)))
    path.append((8.0, .012, 2.0))
    for i in range(1, 7):
        t = i / 6 * math.pi / 2
        path.append((8.0 + .5 * math.sin(t), .012, 2.0 - .5 * (1 - math.cos(t))))
    path.append((8.5, .012, -6.6))
    for i in range(len(path) - 1):
        a, b = Vector(path[i]), Vector(path[i + 1])
        d = (b - a).normalized()
        s = Vector((-d.z, 0, d.x)) * .022
        L.face('em_violet', [a + s, b + s, b - s, a - s])
    return F, L


def lights():
    """returns {group: [light objects]}"""
    out = {}

    def add(grp, kind, pos, energy, color, size=.3, target=None, size_y=None, spot=1.2, blend=.6):
        d = bpy.data.lights.new(grp, kind)
        d.energy, d.color = energy, color
        if kind == 'AREA':
            d.size = size
            if size_y:
                d.shape, d.size_y = 'RECTANGLE', size_y
        elif kind == 'SPOT':
            d.spot_size, d.spot_blend, d.shadow_soft_size = spot, blend, size
        else:
            d.shadow_soft_size = size
        o = bpy.data.objects.new(grp, d)
        bpy.context.scene.collection.objects.link(o)
        o.location = kit.P(*pos)
        t = Vector(kit.P(*(target or (pos[0], pos[1] - 1, pos[2])))) - o.location
        o.rotation_euler = t.to_track_quat('-Z', 'Y').to_euler()
        out.setdefault(grp, []).append(o)
        return o
    warm, amber, white, violet, blue = (1, .78, .52), (1, .62, .30), (1, .96, .92), (.38, .20, 1), (.16, .34, 1)
    for x in (-13.4, .15, 15.6):
        add('lamps', 'SPOT', (x, 4.42, 4.3), 900, warm, .12, spot=2.5, blend=.9)
    for x in (4.3, 6.4, 8.5, 10.6, 12.7):
        add('office', 'AREA', (x, 3.92, -6.5), 95, white, .1, size_y=11)
    for y in (7.7, 9.8):
        for x in (4.5, 8.5, 12.5):
            add('office', 'AREA', (x, y, -2.9), 90, white, 2.6, size_y=.3)
    add('office', 'SPOT', (8.5, 3.95, -7.4), 160, white, .08, spot=1.2)
    add('fill', 'AREA', (-4, 19, 24), 2600, (.55, .62, 1), 16, (-3, 2, 0))
    # brand glow
    add('violet', 'AREA', (8.5, 3.1, .5), 60, violet, 2.0, size_y=.2)
    add('violet', 'AREA', (7.5, 1.7, .62), 26, violet, .06, (8.5, 1.2, 2.2), 3)
    add('violet', 'AREA', (9.5, 1.7, .62), 26, violet, .06, (8.5, 1.2, 2.2), 3)
    add('violet', 'AREA', (8.5, 4.1, 1.1), 70, (.72, .66, 1), 6.5, (8.5, 5.4, 0), .2)
    add('violet', 'AREA', (12.9, 7.2, .5), 60, violet, 2.2, (12.9, 7.2, -1), 1.8)
    add('screen', 'AREA', (8.5, 2.2, -12.7), 130, (.55, .50, 1), 7, (8.5, 1.6, -5), 3)
    # shop, before: one tired bulb
    add('shop_a', 'POINT', (-7.5, 2.4, -4.4), 45, amber, .06)
    # shop, after
    for x in (-10, -7.5, -5):
        add('shop_b', 'POINT', (x, 2.25, -2.6), 95, amber, .08)
        add('shop_b', 'AREA', (x, 3.2, -4.6), 40, warm, 1.6, (x, 1.4, -6), .3)
    for x in (-11.2, -10.2, -9.2, -5.9, -4.9, -3.9):
        add('shop_b', 'SPOT', (x, 2.98, -.25), 34, (1, .86, .68), .03, (x, .8, -.62), spot=1.0)
    for x in (-10.6, -8.5, -6.5, -4.4):
        add('shop_b', 'SPOT', (x, 4.2, .76), 46, (1, .84, .62), .05, (x, 3.4, .1), spot=2.0)
    for x in (-11.4, -9.6, -7.6, -5.8, -3.8, -2.2, -.6, 1.2):
        add('shop_b', 'POINT', (x, 3.75, 2.1), 11, warm, .05)
    for x in (-6, -3, 0, 3, 6):
        add('shop_b', 'AREA', (x, .04, 2.0), 9, violet, 2.9, (x, 1, 2), .05)
    return out


def world(strength=1.0):
    w = bpy.data.worlds.new('dusk')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sx = nt.nodes.new('ShaderNodeSeparateXYZ')
    rp = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sx.inputs[0])
    nt.links.new(sx.outputs[2], rp.inputs[0])
    nt.links.new(rp.outputs[0], bg.inputs[0])
    el = rp.color_ramp.elements
    el[0].position, el[0].color = 0.0, (.20, .135, .19, 1)
    el[1].position, el[1].color = 1.0, (.016, .024, .075, 1)
    for p, c in ((.06, (.23, .15, .22, 1)), (.18, (.115, .10, .215, 1)), (.42, (.042, .055, .155, 1))):
        e = el.new(p)
        e.color = c
    bg.inputs[1].default_value = strength


def assemble():
    materials()
    world(1.5)
    meshes = [ground(), *shop(), *neighbours(), *props(), *after_only()]
    a = agency()
    meshes += [*a[:7], *a[7]]
    for m in meshes:
        OBJ[m.name] = m.build()
    L = lights()
    return OBJ, L


def state(L, after):
    OBJ['sign_before'].hide_render = after
    for n in ('sign_after', 'after_festoon', 'after_line'):
        OBJ[n].hide_render = not after
    for o in L['shop_a']:
        o.hide_render = after
    for o in L['shop_b']:
        o.hide_render = not after
    MATS = kit.MATS
    MATS['em_shop'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 24 if after else .25
