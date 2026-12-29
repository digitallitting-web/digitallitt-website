"""Path-traced photographs for the site: one still-life set per service, each shot twice (dark and lit), and the orrery.
No people and no street: every picture is a table, a wall, a lamp and real objects.
usage: python stills.py <work_dir> <scene,scene|all> [--size 1200] [--spp 160] [--state on|off|both] [--out dir]
<work_dir>/tex holds textures.py output, <work_dir>/prints holds prints.js output."""
import bpy, sys, os, math, time, json, random, argparse
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import setup, kit, props
from kit import Mesh, mat, POTS_HI, MATS

ap = argparse.ArgumentParser()
ap.add_argument('work'); ap.add_argument('want')
ap.add_argument('--size', type=int, default=1200); ap.add_argument('--spp', type=int, default=160)
ap.add_argument('--step', type=int, default=1, help='film: render every n-th frame')
ap.add_argument('--state', default='both', help='on, off, both, or corners to only export where screens and sheets are'); ap.add_argument('--out')
ap.add_argument('--frames', default='')
A = ap.parse_args()
W = A.work
OUT = A.out or W + '/shots'
os.makedirs(OUT, exist_ok=True)
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))      # web axes to Blender axes
CORNERS = {}
WALLS = dict(build=(.150, .055, .62), find=(.060, .070, .66), win=(.022, .115, .62), grow=(.012, .165, .46))


# ---- materials ------------------------------------------------------------------------------------
def node(nt, kind, **kw):
    n = nt.nodes.new('ShaderNode' + kind)
    for k, v in kw.items():
        n.inputs[k].default_value = v
    return n


def real(name, color, rough=.4, metal=0, bump=0, scale=8, vary=.12, coat=0, spread=.06, aniso=0, sss=0, detail=8):
    """a physical surface: roughness and colour drift a little across it, and it is never perfectly smooth"""
    m = mat(name, color, rough, metal)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = node(nt, 'TexCoord')
    nz = node(nt, 'TexNoise', Scale=scale, Detail=detail, Roughness=.6)
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .3, .7
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = max(.02, rough - vary), min(1, rough + vary)
    nt.links.new(nz.outputs[0], r.inputs['Value'])
    nt.links.new(r.outputs[0], b.inputs['Roughness'])
    if spread:
        big = node(nt, 'TexNoise', Scale=scale * .28, Detail=3)
        nt.links.new(tc.outputs['Object'], big.inputs['Vector'])
        mx = nt.nodes.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        mx.inputs[6].default_value = (*[c * (1 - spread * 2) for c in color], 1)
        mx.inputs[7].default_value = (*[min(1, c * (1 + spread * 2)) for c in color], 1)
        nt.links.new(big.outputs[0], mx.inputs['Factor'])
        nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    if bump:
        bp = node(nt, 'Bump', Strength=bump, Distance=.01)
        nt.links.new(nz.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .06
    b.inputs['Anisotropic'].default_value = aniso
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (.12, .07, .05)
        b.inputs['Subsurface Scale'].default_value = .3
    return m


def picture(name, file, glow=0, rough=.5, coat=0):
    """a print (lit by the room) or a screen (lit from inside)"""
    m = mat(name, (1, 1, 1), rough)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    uv = nt.nodes.new('ShaderNodeUVMap')
    uv.uv_map = 'UVMap'
    i = nt.nodes.new('ShaderNodeTexImage')
    i.image = bpy.data.images.load(f'{W}/prints/{file}.png', check_existing=True)
    i.interpolation, i.extension = 'Cubic', 'EXTEND'
    nt.links.new(uv.outputs[0], i.inputs[0])
    if glow:
        b.inputs['Base Color'].default_value = (.004, .004, .005, 1)
        nt.links.new(i.outputs[0], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = glow
        b.inputs['Roughness'].default_value = .08
    else:
        nt.links.new(i.outputs[0], b.inputs['Base Color'])
    b.inputs['Coat Weight'].default_value = coat
    return m


def glass(name, color=(1, 1, 1), rough=0, ior=1.5):
    m = mat(name, color, rough)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Transmission Weight'].default_value = 1
    b.inputs['IOR'].default_value = ior
    nt = m.node_tree                                    # light passes through instead of leaving a black shadow
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    lp, tr, mx = node(nt, 'LightPath'), node(nt, 'BsdfTransparent'), nt.nodes.new('ShaderNodeMixShader')
    tr.inputs[0].default_value = (*[.35 + .6 * c for c in color], 1)
    nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0])
    nt.links.new(b.outputs[0], mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])
    return m


def surfaces(group):
    props.materials()
    w = WALLS[group]
    mat('wall', w, .9, tex='plaster', tile=2.6, nrm=.55)
    m = real('table', tuple(c * .42 for c in w), .34, bump=.05, scale=5, vary=.1, spread=.1)
    real('chalk', (.80, .77, .70), .38, bump=.10, scale=26, coat=.25, sss=.12)
    real('chalk_raw', (.78, .75, .69), .8, bump=.35, scale=40, vary=.08)
    real('persimmon', (.78, .105, .022), .24, bump=.05, scale=18, coat=.5)
    real('green', (.020, .115, .080), .2, bump=.05, scale=18, coat=.6)
    real('moss', (.045, .115, .060), .85, bump=.5, scale=60, vary=.05)
    real('ink', (.012, .030, .115), .2, bump=.05, scale=18, coat=.6)
    real('sand', (.55, .40, .26), .6, bump=.3, scale=34)
    real('brass', (.89, .62, .27), .22, 1, scale=12, vary=.05, spread=0, detail=2)
    real('brass_satin', (.87, .60, .27), .36, 1, bump=.02, scale=30, vary=.05, spread=.02)
    real('steel', (.62, .62, .65), .24, 1, bump=.01, scale=14, vary=.04, spread=.02)
    real('paper', (.86, .84, .80), .75, bump=.12, scale=60, vary=.05, spread=.02)
    real('walnut', (.10, .042, .018), .42, bump=.12, scale=10, spread=.25)
    real('black', (.012, .012, .015), .4, bump=.05, scale=30)
    real('violet', (.17, .055, .72), .22, bump=.04, scale=18, coat=.5)
    real('blue', (.03, .16, .74), .22, bump=.04, scale=18, coat=.5)
    glass('glass')
    glass('glass_red', (.95, .09, .05))
    glass('glass_violet', (.45, .25, 1))
    mat('oakt', (.62, .50, .40), .42, tex='oak', tile=2.2, nrm=.5)
    # the ready-made props get the better surfaces too
    for a, b in dict(card_persimmon='persimmon', titanium='steel').items():
        pass
    for k in ('titanium', 'aluminium'):
        MATS[k].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .3


# ---- set ------------------------------------------------------------------------------------------
def light(pos, target, e, size, color=(1, 1, 1), sy=None, kind='AREA', spread=None):
    d = bpy.data.lights.new('l', kind)
    d.energy, d.color = e, color
    if kind == 'AREA':
        d.size = size
        if sy:
            d.shape, d.size_y = 'RECTANGLE', sy
        if spread:
            d.spread = math.radians(spread)
    else:
        d.shadow_soft_size = size
    o = bpy.data.objects.new('l', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = kit.P(*pos)
    o.rotation_euler = (Vector(kit.P(*target)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    return o


def world(c, k):
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (*c, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = k


def put(o, x=0, y=0, z=0, ry=0, rx=0, rz=0, s=1):
    """place a built object; coordinates and rotations in web axes"""
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(s, 4)
    o.matrix_world = C @ M @ C.inverted()
    o['web'] = [v for r in M for v in r]
    return o


def web(o):
    v = list(o['web'])
    return Matrix([v[i * 4:i * 4 + 4] for i in range(4)])


def sheet(name, m, w, h, d=.006, curl=0, back='paper'):
    """a card or a sheet of paper, optionally curling at the bottom corner"""
    M = Mesh(name)
    n = 14 if curl else 1
    g = lambda i, j: ((i / n - .5) * w, (j / n - .5) * h, d / 2 + curl * max(0, (i / n) - .55) ** 2 * max(0, .5 - j / n) * 4)
    for i in range(n):
        for j in range(n):
            q = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]
            M.face(m, q, bool(curl), uv=[(a / n, b / n) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))])
            M.face(back, [(x, y, z - d) for x, y, z in q][::-1], bool(curl))
    c = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    if not curl:
        for (a, b), (e, f) in zip(c, c[1:] + c[:1]):
            M.face(back, [(a, b, -d / 2), (e, f, -d / 2), (e, f, d / 2), (a, b, d / 2)])
    return M


def screen(name, m, w, h, r, z):
    """rounded display face"""
    M = Mesh(name)
    p = props.rr(w, h, r, 8)
    M.face(m, [(x, y, z) for x, y in p], uv=[(x / w + .5, y / h + .5) for x, y in p])
    return M


def join(*parts):
    """several meshes of one device become children placed together"""
    return [p.build() for p in parts]


def phone(shot, glow=1.05):
    picture('scr_' + shot, shot, glow)
    d = props.devices()[0]
    return join(d, screen('s', 'scr_' + shot, .735, 1.575, .105, .0435))


def tablet(shot, glow=1.0):
    picture('scr_' + shot, shot, glow)
    d = props.devices()[1]
    return join(d, screen('s', 'scr_' + shot, 2.19, 1.6, .06, .036))


def laptop(shot, x, y, z, ry, open_=1.92, s=1, glow=1.05):
    picture('scr_' + shot, shot, glow)
    _, _, lid, base = props.devices()
    L = Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Scale(s, 4)
    T = L @ Matrix.Rotation(-(open_ - math.pi / 2), 4, 'X')
    scr = Mesh('s')
    p = props.rr(3.16, 1.98, .05, 6)
    scr.face('scr_' + shot, [(a, b + 1.08, .0285) for a, b in p], uv=[(a / 3.16 + .5, b / 1.98 + .5) for a, b in p])
    for o, M in ((base.build(), L), (lid.build(), T), (scr.build(), T)):
        o.matrix_world = C @ M @ C.inverted()
    return [T @ Vector(q) for q in ((-1.58, 2.07, .0285), (1.58, 2.07, .0285), (1.58, .09, .0285), (-1.58, .09, .0285))]


def place(objs, **kw):
    for o in objs:
        put(o, **kw)
    return objs


def corners(scene, name, o, w, h, z):
    M = web(o)
    CORNERS.setdefault(scene, {})[name] = [M @ Vector(q) for q in ((-w / 2, h / 2, z), (w / 2, h / 2, z), (w / 2, -h / 2, z), (-w / 2, -h / 2, z))]


CAM = ((0, 1.66, 9.4), (0, 1.13, 0), 21.4)


def stage(group, kind='leaf', seed=3, key=(-4.6, 5.4, 4.6)):
    """wall, table and light. The same camera and the same edge for every service, so the pictures line up side by side."""
    M = Mesh('stage')
    M.face('wall', [(-9, -.2, -2.3), (9, -.2, -2.3), (9, 8, -2.3), (-9, 8, -2.3)])
    M.box('table', -9, 9, -.3, 0, -2.3, 6)
    M.build()
    L = {'off': [], 'on': []}
    world((.42, .38, 1), .035)
    L['both'] = [light((4.6, 3.6, -1.2), (0, 1, 0), 75, .7, (.42, .36, 1), 2.6), light((-5.5, 2.2, 1.5), (0, 1, 0), 9, 2.4, (.25, .4, 1))]
    L['on'] = [light(key, (0, .9, -.4), 1250, .34, (1, .87, .70)), light((1.5, 6.5, 5.5), (0, .8, 0), 120, 4, (1, .93, .88))]
    # white cards that only show up as reflections, the way a product photographer lights metal and glaze
    for x, z, e in ((-5.2, 3.4, 60), (5.4, 3.0, 34)):
        c = light((x, 2.4, z), (0, 1, 0), e, 1.6, (1, .94, .88), 5)
        c.visible_diffuse = c.visible_transmission = False
        L['on'].append(c)
    c = light((3.0, 5.0, 3), (0, 1, 0), 9, 2.4, (.6, .62, 1), 3)
    c.visible_diffuse = False
    L['both'].append(c)
    if kind:
        G = Mesh('gobo')
        mat('gobo', (.02, .02, .02), 1)
        k = Vector(key)
        c = k.lerp(Vector((0, 1.3, -.8)), .34)
        f = (Vector((0, 1.2, -.6)) - k).normalized()
        r = f.cross(Vector((0, 1, 0))).normalized()
        u = r.cross(f)
        if kind == 'leaf':
            rnd = random.Random(seed)
            for b in range(4):
                a0, o0 = rnd.uniform(.2, 1.1), c + r * rnd.uniform(-1.5, -.8) + u * rnd.uniform(-.9, 1.2)
                for i in range(10):
                    p = o0 + (r * math.cos(a0) + u * math.sin(a0) * .6) * i * .17
                    for sgn in (1, -1):
                        a = a0 + sgn * .85
                        d = r * math.cos(a) + u * math.sin(a)
                        q = u * math.cos(a) - r * math.sin(a)
                        l = .34 * (1 - i * .05)
                        G.face('gobo', [p, p + d * l * .5 + q * l * .13, p + d * l, p + d * l * .5 - q * l * .13])
        else:
            for t in (-.62, 0, .62):
                for A_, B_ in ((r, u), (u, r)):
                    p = c + A_ * t
                    G.face('gobo', [p - B_ * 1.1 - A_ * .035, p + B_ * 1.1 - A_ * .035, p + B_ * 1.1 + A_ * .035, p - B_ * 1.1 + A_ * .035])
        L['gobo'] = G.build()
        L['gobo'].visible_camera = False
        L['gobo'].visible_glossy = False
    return L


# ---- the thirteen sets ------------------------------------------------------------------------------
def s_strategy(L):
    picture('plan', 'plan')
    p = sheet('plan', 'plan', 2.85, 1.9, .01).build()
    put(p, 0, 1.02, -.62, rx=-.16)
    corners('strategy', 'plan', p, 2.85, 1.9, .005)
    M = Mesh('easel')
    M.cbox('walnut', 0, .035, -.42, 3.0, .07, .3, .015)
    M.build()
    # dividers, leaning open on the table
    d = Mesh('dividers')
    for s in (1, -1):
        d.tube('brass', [(0, 1.0, 0), (s * .13, .52, 0), (s * .27, .06, 0)], .026, 14)
        d.tube('steel', [(s * .27, .06, 0), (s * .285, 0, 0)], .010, 10)
    d.tube('brass', [(0, .98, -.05), (0, .98, .05)], .066, 28)
    d.tube('brass', [(0, 1.03, 0), (0, 1.2, 0)], .022, 14)
    put(d.build(), 1.18, .01, 1.0, ry=-.35, rx=-.02, s=.7)
    c = Mesh('compass')
    c.lathe('brass', [(0, 0), (.33, 0), (.35, .02), (.35, .1), (.33, .12), (.31, .12), (.31, .06), (0, .06)], (-.95, 0, .95), 72)
    c.lathe('paper', [(0, .064), (.305, .064)], (-.95, 0, .95), 64)
    c.build()
    n = Mesh('needle')
    n.face('persimmon', [(0, 0, .025), (.24, 0, 0), (0, 0, -.025)][::-1])
    n.face('ink', [(0, 0, -.025), (-.24, 0, 0), (0, 0, .025)][::-1])
    n.lathe('brass', [(0, 0), (.022, 0), (.016, .02), (0, .024)], (0, 0, 0), 20)
    put(n.build(), -.95, .085, .95, ry=.9)
    g = Mesh('gl')
    g.lathe('glass', [(0, .108), (.31, .108), (.31, .118), (0, .124)], (-.95, 0, .95), 56)
    g.build()
    e = Mesh('p2')
    e.tube('violet', [(-.6, .036, 0), (.42, .036, 0)], .036, 6)
    e.tube('sand', [(.42, .036, 0), (.52, .036, 0)], .024, 8)
    e.tube('black', [(.52, .036, 0), (.55, .036, 0)], .009, 8)
    put(e.build(), .12, 0, 1.15, ry=.3)
    cup = Mesh('cup')
    cup.lathe('persimmon', POTS_HI['cup'], (-1.42, 0, .1), 72, .42)
    cup.build()


def s_branding(L):
    o = {m.name: m.build() for m in props.brandkit()}
    for v in o.values():
        v.hide_render = True

    def show(k, **kw):
        o[k].hide_render = False
        put(o[k], **kw)
    show('kit_book', x=-1.12, y=.66, z=-.78, rx=-.14, ry=.16)
    show('kit_box', x=-.18, z=.12, ry=.34, s=1.08)
    show('kit_bag', x=1.0, z=-.42, ry=-.2, s=1.24)
    show('kit_mug', x=.3, z=1.0, ry=-.7, s=.85)
    show('kit_card_a', x=-1.02, y=.012, z=1.0, rx=-math.pi / 2, rz=.42, s=.86)
    show('kit_card_b', x=-.66, y=.026, z=1.22, rx=-math.pi / 2, rz=.16, s=.86)
    show('kit_tag', x=1.22, y=.012, z=.82, rx=-math.pi / 2, rz=-.5, s=.95)
    v = Mesh('v')
    v.lathe('green', POTS_HI['moon'], (-.02, .86, .1), 80, .62)
    v.build()


def s_website(L):
    CORNERS.setdefault('website', {})['laptop'] = laptop('site-top', -.26, .085, -.78, .12, s=.83)
    p = phone('m-site')
    place(p, x=1.2, y=.76, z=.5, ry=-.24, rx=-.13, s=.9)
    corners('website', 'phone', p[0], .735, 1.575, .0435)
    M = Mesh('rest')
    M.cbox('oakt', 1.19, .045, .4, .72, .09, .4, .02, ry=-.24)
    M.lathe('persimmon', POTS_HI['cup'], (-1.42, 0, .75), 72, .4)
    M.build()


def s_local(L):
    """a city block model in raw plaster, one shop pinned"""
    M = Mesh('city')
    r = random.Random(11)
    M.cbox('oakt', 0, .05, 0, 3.0, .1, 2.6, .03)
    M.cbox('chalk_raw', 0, .115, 0, 2.86, .04, 2.46, .01)
    roads_x, roads_z = [-1.43, -.62, .22, .95, 1.43], [-1.23, -.42, .4, 1.23]
    for i in range(4):
        for j in range(3):
            x0, x1, z0, z1 = roads_x[i] + .07, roads_x[i + 1] - .07, roads_z[j] + .07, roads_z[j + 1] - .07
            if i == 1 and j == 1:
                continue
            nx = 2 if x1 - x0 > .55 else 1
            for a in range(nx):
                for b in range(2):
                    xa, xb = x0 + (x1 - x0) * a / nx + .015, x0 + (x1 - x0) * (a + 1) / nx - .015
                    za, zb = z0 + (z1 - z0) * b / 2 + .015, z0 + (z1 - z0) * (b + 1) / 2 - .015
                    h = r.uniform(.2, .62) * (1.2 if j == 0 else .85 if j == 1 else .42)
                    M.cbox('chalk_raw', (xa + xb) / 2, .135 + h / 2, (za + zb) / 2, xb - xa, h, zb - za, .012)
                    if r.random() < .5:
                        M.cbox('chalk_raw', (xa + xb) / 2, .135 + h + .03, (za + zb) / 2, (xb - xa) * .5, .07, (zb - za) * .5, .008)
    M.lathe('green', [(0, 0), (.3, 0), (.31, .012), (0, .016)], (-.2, .136, -.01), 48)
    for i in range(26):
        x, z = r.choice(roads_x[1:4]) + r.uniform(-.02, .02), r.uniform(-1.15, 1.18)
        q = r.uniform(.045, .07)
        M.lathe('moss', [(0, 0)] + [(q * math.cos(a), q + q * math.sin(a)) for a in [-1.4 + 2.97 * k / 8 for k in range(9)]], (x, .15, z), 14)
    M.build()
    p = props.markers()[2]
    p.m = ['persimmon' if m == 'clay_persimmon' else 'chalk' for m in p.m]
    put(p.build(), -.2, .14, -.01, s=1.12, ry=.12)
    L['on'].append(light((-.2, .55, .55), (-.2, .1, 0), 7, .12, (1, .45, .2), kind='POINT'))
    CORNERS.setdefault('local', {})['pin'] = [Vector((-.2, .15, -.01))]
    return dict(cam=((0, 4.4, 8.6), (0, .72, 0), 21.5))


def s_seo(L):
    """the results page under a magnifying glass"""
    picture('serp', 'serp')
    M = Mesh('board')
    M.cbox('walnut', 0, 0, -.05, 2.36, 2.86, .07, .02)
    b = M.build()
    p = sheet('serp', 'serp', 2.16, 2.7, .008).build()
    kw = dict(x=-.34, y=1.40, z=-.55, rx=-.15)
    put(b, **kw)
    put(p, **kw)
    corners('seo', 'page', p, 2.16, 2.7, .004)
    lens = Mesh('lens')
    n, R, cv = 40, .64, 3.1
    prof = [(R * i / n, -(math.sqrt(cv ** 2 - (R * i / n) ** 2) - math.sqrt(cv ** 2 - R ** 2))) for i in range(n + 1)]
    lens.lathe('glass', prof + [(R, .02)] + [(r_, .02 - h) for r_, h in prof[::-1]], (0, 0, 0), 96)
    lo = lens.build()
    ring = Mesh('ring')
    ring.lathe('brass', [(.64, -.05), (.70, -.05), (.72, -.03), (.72, .05), (.70, .07), (.64, .07), (.64, -.05)], (0, 0, 0), 120)
    ring.tube('brass', [(0, 0.01, .70), (0, .01, .90)], .045, 24)
    ring.lathe('walnut', [(0, 0), (.05, 0), (.07, .06), (.085, .3), (.08, .62), (.055, .74), (0, .76)], (0, 0, 0), 36)
    # turn the handle to run away from the ring
    k = 48 * 0
    off = next(i for i, m in enumerate(ring.m) if m == 'walnut')
    ids = sorted({v for f, m in zip(ring.f, ring.m) if m == 'walnut' for v in f})
    for i in ids:
        v = ring.v[i]
        ring.v[i] = Vector((v.x, .01 + v.z, .88 + v.y))
    ro = ring.build()
    T = Matrix.Translation((-.70, 1.96, .2)) @ Matrix.Rotation(.62, 4, 'Z') @ Matrix.Rotation(math.pi / 2 - .1, 4, 'X')
    for o in (lo, ro):
        o.matrix_world = C @ T @ C.inverted()
    v = Mesh('v')
    v.lathe('green', POTS_HI['moon'], (1.2, 0, .15), 80, .8)
    v.lathe('persimmon', POTS_HI['cup'], (.96, 0, 1.0), 72, .36)
    v.build()


def s_content(L):
    """behind the camera: the picture on its screen, the pot beyond it"""
    picture('lcd', 'lcd', 1.5)
    M = Mesh('sweep')
    mat('sweep', (.016, .075, .052), .9)
    prof = [(1.1, 0)] + [(-1.1 - .8 * math.sin(a), .8 - .8 * math.cos(a)) for a in [math.pi / 2 * i / 14 for i in range(15)]] + [(-1.9, 2.9)]
    for (z0, y0), (z1, y1) in zip(prof, prof[1:]):
        M.face('sweep', [(-1.75, y0 + .012, z0), (.95, y0 + .012, z0), (.95, y1 + .012, z1), (-1.75, y1 + .012, z1)], True)
    M.lathe('chalk_raw', [(0, 0), (.5, 0), (.5, .5), (.485, .515), (0, .515)], (-.62, .012, -.7), 80)
    M.lathe('chalk', POTS_HI['moon'], (-.62, .527, -.7), 90, 1.12)
    M.build()
    cam, soft, _ = props.studio()
    keep = [i for i, f in enumerate(cam.f) if min(cam.v[k].y for k in f) > -.52]
    cam.f, cam.m, cam.s, cam.uv = [cam.f[i] for i in keep], [cam.m[i] for i in keep], [cam.s[i] for i in keep], {}
    R = Matrix.Rotation(math.pi, 4, 'Y')
    c = cam.build()
    put(c, .74, .86, 1.35, ry=math.pi + .34, s=1.08)
    l = Mesh('lcd')
    l.face('lcd', [(-.40, -.275, .222), (.40, -.275, .222), (.40, .235, .222), (-.40, .235, .222)], uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    lo = l.build()
    put(lo, .74, .86, 1.35, ry=.34, s=1.08)
    M_ = web(lo)
    CORNERS.setdefault('content', {})['lcd'] = [M_ @ Vector(q) for q in ((-.40, .235, .222), (.40, .235, .222), (.40, -.275, .222), (-.40, -.275, .222))]
    t = Mesh('tripod')
    t.cbox('black', .74, .31, 1.35, .44, .1, .36, .03, ry=.34)
    t.tube('steel', [(.74, .28, 1.35), (.74, -.3, 1.35)], .065, 24)
    t.build()
    s = soft.build()
    put(s, 1.5, 2.3, -1.1, ry=-.75, rx=.15, s=.46)
    MATS['soft_front'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.4 if STATE == 'on' else .12
    return dict(focus=(.5, .8, 1.0), f=.24)


def s_management(L):
    """a month of posts pinned up, prints in front"""
    picture('month', 'month')
    b = Mesh('board')
    b.cbox('oakt', 0, 0, -.045, 2.6, 1.93, .07, .02)
    bo = b.build()
    p = sheet('month', 'month', 2.47, 1.812, .008).build()
    kw = dict(x=-.2, y=1.2, z=-1.0, rx=-.1)
    put(bo, **kw)
    put(p, **kw)
    corners('management', 'board', p, 2.47, 1.812, .004)
    M = Mesh('ledge')
    M.cbox('walnut', -.2, .115, -.86, 2.75, .23, .36, .02)
    M.build()
    r = random.Random(4)
    for i, (x, z, a) in enumerate(((-1.18, .72, .32), (-.66, 1.12, -.14), (-.12, .74, .1), (.34, 1.2, -.3), (.86, .72, .22))):
        picture(f'pr{i}', f'print-{i}', rough=.28)
        put(sheet(f'pr{i}', f'pr{i}', .62, .62, .012, curl=0).build(), x, .008 + i * .004, z, rx=-math.pi / 2, rz=a)
    q = phone('m-site')
    place(q, x=1.26, y=.76, z=.2, ry=-.32, rx=-.14, s=.86)
    e = Mesh('rest')
    e.cbox('oakt', 1.26, .035, .12, .66, .07, .34, .015, ry=-.32)
    e.build()


def heart(n=60):
    p = [(16 * math.sin(t) ** 3, 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) for t in [2 * math.pi * i / n for i in range(n)]]
    return [(x / 34, y / 34) for x, y in p][::-1]


def puff(M, m, pts, depth, layers=9):
    """an outline inflated into a pebble-smooth solid"""
    cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    n, rings = len(pts), []
    for i in range(-layers, layers + 1):
        a = math.pi / 2 * i / (layers + .35)
        k = math.cos(a) ** .55
        rings.append([(cx + (x - cx) * k, cy + (y - cy) * k, math.sin(a) * depth) for x, y in pts])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            M.face(m, [a[i], a[j], b[j], b[i]], True)
    M.face(m, rings[-1], True)
    M.face(m, rings[0][::-1], True)


def weld(o):
    """shared vertices so that smooth shading runs across faces"""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def s_marketing(L):
    p = phone('reel', 1.15)
    place(p, x=-.18, y=1.28, z=-.2, ry=.2, rx=-.08, s=1.5)
    corners('marketing', 'phone', p[0], .735, 1.575, .0435)
    M = Mesh('plinth')
    M.lathe('chalk_raw', [(0, 0), (.62, 0), (.62, .1), (.605, .115), (0, .115)], (-.18, 0, -.2), 96)
    M.build()
    for x, y, z, s, m, a, t in ((1.05, 0, .25, .98, 'persimmon', -.25, .70), (-1.05, 0, .8, .56, 'violet', .35, -.70), (.86, 0, 1.2, .36, 'chalk', -.3, -.70)):
        h = Mesh('h')
        puff(h, m, heart(), .2)
        o = weld(h.build())
        low = min(math.sin(t) * p[0] + math.cos(t) * p[1] for p in heart())
        put(o, x, -low * s - .004, z, ry=a, rz=t, s=s)
    b = Mesh('bubble')
    k = props.rr(1.0, .66, .3, 14)
    puff(b, 'chalk', k, .15)
    bo = weld(b.build())
    put(bo, -1.22, 1.62, -.85, ry=.3, s=.86)
    t = Mesh('rod')
    t.tube('brass', [(-1.22, 0, -.87), (-1.22, 1.36, -.87)], .018, 14)
    t.lathe('brass', [(0, 0), (.16, 0), (.16, .02), (0, .03)], (-1.22, 0, -.87), 48)
    for i in (-1, 0, 1):
        q = Matrix.Translation((-1.22, 1.62, -.85)) @ Matrix.Rotation(.3, 4, 'Y')
        c = q @ Vector((i * .2, 0, .13))
        t.lathe('ink', [(0, -.05), (.035, -.036), (.05, 0), (.035, .036), (0, .05)], tuple(c), 24)
    t.build()


def s_performance(L):
    """a lightbox billboard that switches on"""
    picture('ad', 'ad', 1.35 if STATE == 'on' else .05)
    p = sheet('ad', 'ad', 2.9, 1.63, .01).build()
    kw = dict(x=0, y=1.62, z=-.7, ry=.1, s=.97)
    put(p, **kw)
    corners('performance', 'poster', p, 2.9, 1.63, .005)
    M = Mesh('frame')
    M.cbox('black', 0, 0, -.12, 3.02, 1.75, .22, .02)
    for a in (-1, 1):
        M.cbox('brass_satin', a * 1.49, 0, .0, .045, 1.75, .05, .008)
        M.cbox('brass_satin', 0, a * .855, .0, 3.02, .045, .05, .008)
        M.tube('black', [(a * 1.0, -.85, -.12), (a * 1.0, -1.72, -.12)], .045, 20)
        M.tube('black', [(a * 1.0, -1.3, -.12), (0, -.9, -.12)], .022, 12)
        M.lathe('black', [(0, 0), (.2, 0), (.2, .03), (.05, .05), (0, .05)], (a * 1.0, -1.72, -.12), 48)
    for x in (-.95, 0, .95):
        M.tube('brass', [(x, .87, -.05), (x, 1.06, .1), (x, 1.08, .34)], .015, 12)
        M.lathe('brass', [(0, .06), (.03, .06), (.1, -.03), (.092, -.03), (.02, .045), (0, .045)], (x, 1.04, .36), 40)
    put(M.build(), **kw)
    for x in (-.95, 0, .95):
        L['on'].append(light((x + .03, 2.55, -.30), (x, 1.6, -.7), 7, .07, (1, .84, .6), kind='POINT'))
    v = Mesh('v')
    v.lathe('ink', POTS_HI['bottle'], (-1.38, 0, .75), 80, .78)
    v.lathe('chalk', POTS_HI['bowl'], (1.28, 0, .85), 80, .42)
    v.build()


def s_conversion(L):
    """a glass funnel: everyone who visits goes in, more of them come out as customers"""
    G = Mesh('funnel')
    out = [(.07, .0), (.075, .55), (.11, .68), (.92, 1.62), (.94, 1.66)]
    inn = [(.915, 1.66), (.89, 1.62), (.085, .69), (.05, .55), (.045, .0)]
    G.lathe('glass', out + inn + [out[0]], (-.38, .92, -.1), 128)
    weld(G.build())
    S_ = Mesh('stand')
    S_.tube('brass', [(-1.36, 0, -.35), (-1.36, 2.14, -.35)], .03, 20)
    S_.lathe('brass', [(0, 0), (.34, 0), (.34, .03), (.05, .05), (0, .05)], (-1.36, 0, -.35), 72)
    ring = [(-.38 + .60 * math.cos(t), 2.12, -.1 + .60 * math.sin(t)) for t in [2 * math.pi * i / 72 for i in range(73)]]
    S_.tube('brass', ring, .022, 14)
    S_.tube('brass', [(-1.36, 2.12, -.35), (-.96, 2.12, -.24)], .022, 14)
    S_.build()
    B = Mesh('balls')
    r = random.Random(8)
    ball = [(.115 * math.sin(math.pi * i / 16), -.115 * math.cos(math.pi * i / 16)) for i in range(17)]
    pts = []
    for _ in range(9000):
        y = r.uniform(1.89, 2.85)
        R = max(0, .09 + (y - 1.60) * .86 - .165)
        a, q = r.uniform(0, 6.283), R * math.sqrt(r.random())
        p = Vector((-.38 + q * math.cos(a), y, -.1 + q * math.sin(a)))
        if y < 2.52 + .12 * math.cos(q * 4) and all((p - o).length > .228 for o in pts):
            pts.append(p)
    mats = ['chalk', 'chalk', 'chalk', 'persimmon', 'chalk', 'violet']
    for i, p in enumerate(pts):
        B.lathe(mats[i % 6], ball, tuple(p), 40)
    B.lathe('persimmon', ball, (-.38, .66, -.1), 40, .9)
    B.lathe('chalk', [(0, 0), (.24, 0), (.28, .03), (.5, .2), (.56, .32), (.545, .32), (.48, .21), (.26, .06), (0, .05)], (-.38, 0, -.1), 96)
    for x, y, z in ((-.54, .17, -.02), (-.28, .165, .06), (-.38, .175, -.3), (-.16, .2, -.16), (-.40, .34, -.1)):
        B.lathe('persimmon', ball, (x, y, z), 40, .9)
    B.lathe('chalk', ball, (.42, .115, .9), 40)
    B.lathe('chalk', ball, (-.95, .115, .95), 40)
    B.build()
    for n, x, z, a, m in (('ab-a', .80, -.72, -.1, .3), ('ab-b', 1.08, .1, -.26, .3)):
        picture(n, n, rough=.6)
        o = sheet(n, n, .98, 1.382, .03).build()
        put(o, x, .74 if n == 'ab-a' else .72, z, ry=a, rx=-.1, s=1 if n == 'ab-a' else 1)
    corners('conversion', 'card', o, .98, 1.382, .015)
    CORNERS['conversion'].update(spout=[Vector((-.38, .93, -.1))], bowl=[Vector((-.38, .34, .1))])


def s_leads(L):
    """a brass counter bell and the enquiries it announces"""
    M = Mesh('bell')
    x, z = -.78, .55
    M.lathe('walnut', [(0, 0), (.6, 0), (.62, .03), (.62, .1), (.59, .13), (0, .13)], (x, 0, z), 96)
    dome = [(.52, .17), (.535, .19), (.52, .21)] + [(.5 * math.cos(a), .22 + .40 * math.sin(a)) for a in [math.pi / 2 * i / 24 for i in range(1, 24)]] + [(.06, .625)]
    M.lathe('brass', [(.49, .17)] + dome + [(.06, .66), (.045, .67), (.045, .73), (.09, .75), (.1, .78), (.08, .82), (0, .83)], (x, 0, z), 128)
    M.build()
    p = phone('leads')
    place(p, x=.78, y=1.18, z=-.35, ry=-.2, rx=-.1, s=1.4)
    corners('leads', 'phone', p[0], .735, 1.575, .0435)
    R = Mesh('rest')
    R.cbox('oakt', .78, .03, -.46, 1.2, .06, .5, .015, ry=-.2)
    R.build()
    picture('enquiry', 'enquiry')
    for i, a in enumerate((.24, -.06)):
        put(sheet('e', 'enquiry', 1.06, .66, .012).build(), .72 - i * .05, .012 + i * .014, 1.0, rx=-math.pi / 2, rz=a)
    o = sheet('e', 'enquiry', 1.36, .846, .014).build()
    put(o, -.74, .98, -.62, rx=-.1, ry=.1)
    corners('leads', 'card', o, 1.36, .846, .007)
    K = Mesh('clip')
    K.lathe('brass', [(0, 0), (.3, 0), (.3, .03), (.04, .05), (.03, .06), (.03, .54), (0, .54)], (-.74, 0, -.66), 64)
    K.cbox('brass', -.74, .56, -.64, .34, .05, .06, .01, ry=.1)
    K.build()


def s_crm(L):
    """a card index with one tab for every stage, and the reply that goes out by itself"""
    M = Mesh('box')
    w, d, h, t = 1.72, 1.9, .62, .05
    cx, cz = -.5, -.1
    for a in (-1, 1):
        M.cbox('oakt', cx + a * (w / 2), h / 2, cz, t, h, d, .01)
    M.cbox('oakt', cx, h / 2 - .06, cz + d / 2, w + t, h - .12, t, .01)
    M.cbox('oakt', cx, h / 2 + .1, cz - d / 2, w + t, h + .2, t, .01)
    M.cbox('oakt', cx, .03, cz, w, .06, d, .01)
    M.cbox('brass_satin', cx, .32, cz + d / 2 + .03, .5, .2, .015, .006)
    M.cbox('paper', cx, .32, cz + d / 2 + .036, .42, .13, .008, .002)
    M.build()
    r = random.Random(2)
    for i in range(6):
        picture(f'tab{i}', f'tab-{i}', rough=.6)
        z = cz + d / 2 - .2 - i * .27
        lean = -.17
        g = Mesh('div')
        m = 'violet' if i == 5 else 'paper'
        x = -.51 + (i % 3) * .51
        up = .13 if i > 2 else 0
        g.cbox(m, 0, .42 + up / 2, 0, 1.56, .72 + up, .014, .004, seg=1)
        g.cbox(m, x, .87 + up, 0, .50, .2, .014, .004, seg=1)
        g.face(f'tab{i}', [(x - .245, .80 + up, .009), (x + .245, .80 + up, .009), (x + .245, .934 + up, .009), (x - .245, .934 + up, .009)], uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
        put(g.build(), cx, .06 + i * .035, z, rx=lean)
        c = Mesh('cards')
        for k in range(5):
            c.cbox('paper', r.uniform(-.01, .01), .38 + r.uniform(-.01, .015), -.035 - k * .036, 1.5, .64, .009, .003, seg=1)
        put(c.build(), cx, .06 + i * .035, z, rx=lean)
    p = phone('chat')
    place(p, x=1.08, y=1.02, z=.42, ry=-.3, rx=-.12, s=1.2)
    corners('crm', 'phone', p[0], .735, 1.575, .0435)
    q = Mesh('rest')
    q.cbox('walnut', 1.08, .035, .32, .98, .07, .42, .015, ry=-.3)
    q.build()


def s_analytics(L):
    """growth you can put a hand on: glazed columns, and the report behind them"""
    p = tablet('report')
    place(p, x=.12, y=1.72, z=-1.0, ry=-.04, rx=-.12, s=1.06)
    corners('analytics', 'tablet', p[0], 2.19, 1.6, .036)
    M = Mesh('cols')
    M.cbox('chalk_raw', .12, .41, -1.05, 2.0, .82, .5, .02)
    hs, ms = [.34, .52, .7, .98, 1.3], ['chalk', 'sand', 'green', 'ink', 'persimmon']
    tips = []
    for i, (h, m) in enumerate(zip(hs, ms)):
        x, z = -1.3 + i * .64, .48 + (.06 if i % 2 else 0)
        M.lathe(m, [(0, 0), (.225, 0), (.235, .012), (.235, h - .02), (.225, h), (0, h)], (x, 0, z), 96)
        M.lathe('brass', [(.0, -.05), (.036, -.036), (.05, 0), (.036, .036), (0, .05)], (x, h + .05, z), 28)
        tips.append((x, h + .05, z))
    M.tube('brass', tips, .012, 12)
    M.build()


# tier: height, radius, and what stands on it (service, angle in degrees: 0 is right, 90 is towards the camera), stage order
TIERS = [
    (.46, 2.75, 1, dict(strategy=184, website=127, branding=74, content=28)),
    (1.14, 2.08, -1, dict(seo=172, local=14, management=240, marketing=-63)),
    (1.84, 1.42, 1, dict(performance=188, leads=93, conversion=-4)),
    (2.52, .90, -1, dict(crm=204, analytics=-24)),
]


def gear(M, m, r, teeth, y0, y1, c=(0, 0), hole=.05, spokes=0):
    n = teeth * 4
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        q = r if i % 4 in (0, 1) else r - .045
        pts.append((c[0] + q * math.cos(a), c[1] + q * math.sin(a)))
    M.face(m, [(x, y1, z) for x, z in pts][::-1])
    M.face(m, [(x, y0, z) for x, z in pts])
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        M.face(m, [(a[0], y0, a[1]), (a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y0, b[1])])


def minis():
    """thirteen small objects, one for each service, standing at the origin and facing the camera"""
    out = {}

    def keep(name, objs, k, lift=0, **kw):
        out[name] = (objs if isinstance(objs, list) else [objs], k, lift, kw)
    c = Mesh('compass')
    c.lathe('brass', [(0, 0), (.33, 0), (.35, .02), (.35, .1), (.33, .12), (.30, .12), (.30, .06), (0, .06)], (0, 0, 0), 96)
    c.lathe('paper', [(0, .064), (.30, .064)], (0, 0, 0), 64)
    c.face('persimmon', [(.03, .085, .015), (.17, .085, -.20), (-.03, .085, -.015)])
    c.face('ink', [(-.03, .085, -.015), (-.17, .085, .20), (.03, .085, .015)])
    c.lathe('brass', [(0, .08), (.03, .08), (.02, .10), (0, .105)], (0, 0, 0), 24)
    c.cbox('brass', 0, .05, -.38, .07, .06, .08, .015)
    keep('strategy', c.build(), 1.12, .36, rx=1.12)
    kit_ = {m.name: m for m in props.brandkit()}
    keep('branding', kit_['kit_box'].build(), .62, 0, ry=.42)
    picture('scr_top', 'site-top', 1.0)
    _, _, lid, base = props.devices()
    for m in (lid, base):
        pass
    T = Matrix.Rotation(-(1.92 - math.pi / 2), 4, 'X')
    for m in (lid,):
        m.v = [T @ Vector(v) for v in m.v]
    scr = Mesh('s')
    p = props.rr(3.16, 1.98, .05, 6)
    scr.face('scr_top', [T @ Vector((a, b + 1.08, .0285)) for a, b in p], uv=[(a / 3.16 + .5, b / 1.98 + .5) for a, b in p])
    keep('website', [lid.build(), base.build(), scr.build()], .27, .02, ry=.22)
    cam = props.studio()[0]
    keepf = [i for i, f in enumerate(cam.f) if min(cam.v[k].y for k in f) > -.52]
    cam.f, cam.m, cam.s, cam.uv = [cam.f[i] for i in keepf], [cam.m[i] for i in keepf], [cam.s[i] for i in keepf], {}
    keep('content', cam.build(), .68, .29, ry=-.4)
    g = Mesh('glass')
    g.lathe('brass', [(.30, -.03), (.345, -.03), (.355, 0), (.345, .03), (.30, .03), (.295, 0), (.30, -.03)], (0, 0, 0), 96)
    lens = [(.30 * i / 16, -.045 * math.cos(math.pi / 2 * i / 16)) for i in range(17)]
    g.lathe('glass', lens + [(r, -y) for r, y in lens[::-1]], (0, 0, 0), 72)
    g.tube('walnut', [(0, 0, .36), (0, 0, .44), (0, 0, .86)], .045, 28)
    g.tube('brass', [(0, 0, .34), (0, 0, .42)], .032, 20)
    keep('seo', g.build(), .80, .66, rx=math.pi / 2, rz=0, ry=.12)
    pin = props.markers()[2]
    pin.m = ['persimmon' if m == 'clay_persimmon' else 'chalk' for m in pin.m]
    keep('local', pin.build(), .66, 0, ry=-.15)
    picture('month', 'month')
    b_ = Mesh('cal')
    b_.cbox('walnut', 0, .62, -.04, 1.62, 1.22, .06, .02)
    b_.cbox('walnut', 0, .03, 0, 1.3, .06, .4, .015)
    sh = sheet('month', 'month', 1.5, 1.1, .008)
    sh.v = [Vector((v[0], v[1] + .62, v[2])) for v in sh.v]
    keep('management', [b_.build(), sh.build()], .56, 0, ry=.12)
    h = Mesh('heart')
    puff(h, 'persimmon', heart(), .22)
    keep('marketing', weld(h.build()), .80, .34, ry=-.3)
    m = Mesh('megaphone')
    m.lathe('persimmon', [(.10, 0), (.11, .02), (.13, .22), (.20, .48), (.36, .74), (.38, .76), (.365, .765), (.19, .50), (.115, .23), (.09, .01)], (0, 0, 0), 96, tilt=0)
    m.lathe('chalk', [(0, -.20), (.09, -.20), (.12, -.18), (.12, .02), (.10, .04), (0, .04)], (0, 0, 0), 64)
    m.lathe('chalk', [(.362, .735), (.392, .745), (.40, .765), (.39, .785), (.362, .77), (.362, .735)], (0, 0, 0), 96)
    m.tube('black', kit.spline([(0, .02, .10), (0, .02, .30), (0, .14, .32), (0, .18, .13)]), .026, 14)
    # lay it on its side, mouth to the left and a little towards the camera
    m.v = [Vector((v.x, v.y - .30, v.z)) for v in m.v]
    keep('performance', m.build(), .84, .37, rz=1.38, ry=.5)
    f = Mesh('funnel')
    f.lathe('brass_satin', [(.05, 0), (.055, .28), (.09, .36), (.46, .74), (.485, .75), (.48, .765), (.45, .75), (.075, .37), (.04, .28), (.035, 0)], (0, .22, 0), 96)
    ball = [(.10 * math.sin(math.pi * i / 16), -.10 * math.cos(math.pi * i / 16)) for i in range(17)]
    for i, (x, y, z) in enumerate(((-.2, .93, .05), (.02, .96, .2), (.2, .93, .02), (0, .95, -.2), (.0, 1.07, 0), (-.16, .94, -.22), (.18, .93, .22), (-.2, .93, .24))):
        f.lathe(('chalk', 'violet', 'persimmon', 'chalk', 'chalk', 'persimmon', 'chalk', 'persimmon')[i], ball, (x, y, z), 32)
    f.lathe('persimmon', ball, (0, .09, 0), 32, .85)
    for a in (0, 2.09, 4.19):
        f.tube('brass', [(.42 * math.cos(a + .5), .92, .42 * math.sin(a + .5)), (.34 * math.cos(a + .5), 0, .34 * math.sin(a + .5))], .014, 10)
    keep('conversion', weld(f.build()), .66)
    l = Mesh('bell')
    l.lathe('walnut', [(0, 0), (.6, 0), (.62, .03), (.62, .1), (.59, .13), (0, .13)], (0, 0, 0), 96)
    l.lathe('brass', [(.49, .17), (.52, .17), (.535, .19), (.52, .21)] + [(.5 * math.cos(a), .22 + .40 * math.sin(a)) for a in [math.pi / 2 * i / 24 for i in range(1, 24)]] + [(.06, .625), (.06, .66), (.045, .67), (.045, .73), (.09, .75), (.1, .78), (.08, .82), (0, .83)], (0, 0, 0), 128)
    keep('leads', l.build(), .56)
    x = Mesh('cardbox')
    for a in (-1, 1):
        x.cbox('walnut', a * .5, .24, 0, .05, .48, .8, .012)
        x.cbox('walnut', 0, .24 + (.06 if a < 0 else -.04), a * .4, 1.05, .48 + (.12 if a < 0 else -.08), .05, .012)
    x.cbox('walnut', 0, .03, 0, 1.0, .06, .8, .01)
    x.cbox('brass_satin', 0, .22, .43, .34, .14, .012, .004)
    for i in range(7):
        x.cbox(['paper', 'paper', 'persimmon', 'paper', 'violet', 'paper', 'green'][i], 0, .38 + i * .012, .27 - i * .09, .90, .56, .02, .005, seg=1)
        x.cbox(['paper', 'paper', 'persimmon', 'paper', 'violet', 'paper', 'green'][i], -.28 + (i % 3) * .28, .70 + i * .012, .27 - i * .09, .28, .10, .02, .005, seg=1)
    keep('crm', x.build(), .60, 0, ry=.3)
    k = Mesh('columns')
    for i, (h_, m_) in enumerate(zip((.3, .52, .78, 1.1), ('chalk', 'green', 'ink', 'persimmon'))):
        k.lathe(m_, [(0, 0), (.125, 0), (.132, .01), (.132, h_ - .012), (.125, h_), (0, h_)], (-.45 + i * .3, 0, 0), 64)
    keep('analytics', k.build(), .62, 0, ry=-.2)
    return out


def orrery():
    """Your business is the lamp at the top. The four stages turn below it, and each carries its services."""
    B = Mesh('base')
    B.lathe('walnut', [(0, 0), (1.02, 0), (1.06, .03), (1.06, .12), (1.0, .16), (0, .16)], (0, 0, 0), 160)
    B.lathe('brass', [(0, .16), (.86, .16), (.86, .175), (0, .175)], (0, 0, 0), 128)
    B.lathe('brass', [(0, .175), (.17, .175), (.17, .21), (.075, .25), (.055, .30), (.055, 2.84), (.09, 2.88), (.17, 2.92), (.215, 3.0), (.22, 3.03), (.205, 3.03), (0, 2.97)], (0, 0, 0), 96)
    gear(B, 'brass_satin', .30, 26, .178, .215, (.42, .36))
    gear(B, 'brass_satin', .22, 20, .178, .215, (-.02, .52))
    gear(B, 'brass_satin', .25, 22, .178, .215, (-.48, .36))
    for x, z in ((.42, .36), (-.02, .52), (-.48, .36)):
        B.lathe('brass', [(0, .21), (.035, .21), (.035, .24), (.02, .25), (0, .25)], (x, 0, z), 32)
    B.build()
    glow = mat('lamp', (.7, .38, .2), .15, emit=1)
    nt = glow.node_tree
    b = nt.nodes['Principled BSDF']
    lw = node(nt, 'LayerWeight', Blend=.42)
    rp = nt.nodes.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = (1, .52, .22, 1), (.55, .06, .010, 1)
    nt.links.new(lw.outputs['Facing'], rp.inputs[0])
    nt.links.new(rp.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 1.6
    b.inputs['Coat Weight'].default_value, b.inputs['Coat Roughness'].default_value = 1, .04
    S_ = Mesh('sun')
    S_.lathe('lamp', [(.46 * math.sin(math.pi * i / 48), 3.42 - .46 * math.cos(math.pi * i / 48)) for i in range(49)], (0, 0, 0), 96)
    S_.build()
    parts = minis()
    tiers = []
    for y, r, way, on in TIERS:
        G = Mesh('tier')
        G.lathe('brass', [(.056, y - .05), (.10, y - .05), (.11, y - .03), (.11, y + .02), (.10, y + .04), (.056, y + .04)], (0, 0, 0), 64)
        hoop = [(r * math.cos(2 * math.pi * i / 180), y - .02, r * math.sin(2 * math.pi * i / 180)) for i in range(181)]
        G.tube('brass', hoop, .014, 12)
        for name, a in on.items():
            a = math.radians(a)
            x, z = r * math.cos(a), r * math.sin(a)
            G.tube('brass', [(.08 * math.cos(a), y - .01, .08 * math.sin(a)), (x, y - .01, z)], .017, 14)
            G.lathe('brass_satin', [(0, y - .035), (.05, y - .035), (.30, y - .012), (.315, y + .004), (.305, y + .010), (0, y + .004)], (x, 0, z), 72)
        tiers.append((G.build(), way, y, r, on))
    return tiers, parts


SWING = math.radians(9)


def turn(rig, t):
    """t runs 0 to 1 and back again, so the film has no seam; everything on a tier keeps facing the camera"""
    tiers, parts = rig
    where = {}
    for o, way, y, r, on in tiers:
        d = way * SWING * -math.cos(math.pi * t)
        put(o, ry=-d)
        for name, a in on.items():
            a = math.radians(a) + d
            x, z = r * math.cos(a), r * math.sin(a)
            objs, k, lift, kw = parts[name]
            for q in objs:
                put(q, x, y + .006 + lift, z, s=k, **{**kw, 'ry': kw.get('ry', 0) - d * .5})
            where[name] = (x, y, z)
    return where


def orrery_stage():
    s = reset()
    surfaces('build')
    mat('wall', (.085, .030, .40), .9, tex='plaster', tile=2.6, nrm=.55)
    real('table', (.034, .012, .16), .30, bump=.05, scale=5, vary=.1, spread=.1)
    M = Mesh('set')
    M.face('wall', [(-16, -.2, -4.2), (16, -.2, -4.2), (16, 12, -4.2), (-16, 12, -4.2)])
    M.box('table', -16, 16, -.3, 0, -4.2, 9)
    M.build()
    world((.42, .38, 1), .04)
    light((-7.5, 8.2, 6.5), (-.2, 1.0, -.6), 3300, .5, (1, .87, .70))
    light((1.5, 9, 7), (0, 1, 0), 260, 5, (1, .93, .88))
    light((6.5, 5, -2.6), (0, 1.2, 0), 260, 1.2, (.45, .36, 1), 4)
    for x, z, e in ((-7.5, 5, 170), (7.6, 4.4, 90)):
        c = light((x, 3.4, z), (0, 1.4, 0), e, 2.2, (1, .94, .88), 7)
        c.visible_diffuse = c.visible_transmission = False
    light((0, 3.42, 0), (0, 0, 0), 120, .46, (1, .50, .22), kind='POINT').visible_camera = False
    G = Mesh('gobo')
    mat('gobo', (.02, .02, .02), 1)
    k, tgt = Vector((-7.5, 8.2, 6.5)), Vector((-.2, 1.4, -2.0))
    f = (tgt - k).normalized()
    r = f.cross(Vector((0, 1, 0))).normalized()
    u = r.cross(f)
    c = k.lerp(tgt, .36)
    # a barn door that lets the wall fall into the dark on the left, where the words go, and a window's bars
    G.face('gobo', [c - r * 6 - u * 4, c - r * 1.55 - u * 4, c - r * 1.95 + u * 4, c - r * 6 + u * 4])
    for t in (-.35, .95):
        G.face('gobo', [c + r * (t - .05) - u * 3, c + r * (t + .05) - u * 3, c + r * (t + .05) + u * 3, c + r * (t - .05) + u * 3])
    G.face('gobo', [c - r * 3 + u * .72, c + r * 3 + u * .72, c + r * 3 + u * .82, c - r * 3 + u * .82])
    g = G.build()
    g.visible_camera = g.visible_glossy = False
    return s, orrery()


def backdrop(wall, table=None):
    mat('wall', wall, .9, tex='plaster', tile=2.6, nrm=.4)
    real('table', table or tuple(c * .8 for c in wall), .6, bump=.05, scale=5, vary=.05)


def d_cups(L):
    """demo photo: glazed cups, two of them stacked"""
    M = Mesh('cups')
    for m, x, y, z, k in (('ink', -1.12, 0, -.35, 1.05), ('chalk', -.1, 0, .1, 1.05), ('green', -.1, .52, .1, 1.05), ('persimmon', .98, 0, -.2, 1.05), ('sand', .52, 0, .95, .9), ('persimmon', -.86, 0, .95, .8)):
        M.lathe(m, POTS_HI['cup'], (x, y, z), 96, k)
    M.build()


def d_pack(L):
    """demo photo: the packaging"""
    s_branding(L)


def d_shelf(L):
    """demo photo: the shop's shelves"""
    M = Mesh('shelf')
    for y in (.0, 1.12, 2.24):
        M.cbox('walnut', 0, y + .03, -1.7, 4.6, .07, .8, .01)
    kinds = [('vase', 'green', .60), ('bowl', 'chalk', .62), ('bottle', 'ink', .56), ('moon', 'persimmon', .62), ('jug', 'sand', .58), ('gourd', 'chalk', .52), ('cup', 'persimmon', .5), ('moon', 'green', .66), ('vase', 'chalk', .60), ('bowl', 'ink', .6), ('bottle', 'sand', .56), ('cup', 'green', .5), ('moon', 'chalk', .68), ('vase', 'persimmon', .56), ('jug', 'green', .58)]
    for i, (k, m, q) in enumerate(kinds):
        M.lathe(m, POTS_HI[k], (-1.62 + (i % 5) * .81, .065 + 1.12 * (i // 5), -1.62), 80, q)
    M.build()
    return dict(cam=((0, 1.7, 9.4), (0, 1.62, 0), 21.4))


SETS = dict(cups=((.62, .58, .52), d_cups, 'window'), pack=((.62, .59, .54), d_pack, 'leaf'), shelf=((.46, .36, .25), d_shelf, 'window'), strategy=('build', s_strategy, 'window'), branding=('build', s_branding, 'leaf'), website=('build', s_website, 'leaf'), content=('build', s_content, None),
            seo=('find', s_seo, 'leaf'), local=('find', s_local, 'leaf'), management=('find', s_management, 'window'), marketing=('find', s_marketing, 'leaf'),
            performance=('win', s_performance, None), conversion=('win', s_conversion, 'window'), leads=('win', s_leads, 'leaf'),
            crm=('grow', s_crm, 'window'), analytics=('grow', s_analytics, 'leaf'))


def reset():
    kit.MATS.clear()
    s = setup.init(W)
    kit.TEX = W + '/tex'
    s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.glossy_bounces, s.cycles.transmission_bounces = 12, 4, 5, 12
    s.cycles.caustics_refractive = s.cycles.caustics_reflective = False
    s.cycles.sample_clamp_indirect = 4
    s.cycles.use_adaptive_sampling, s.cycles.adaptive_threshold = True, .02
    s.cycles.samples, s.cycles.use_denoising = A.spp, True
    s.render.use_persistent_data = True
    s.render.image_settings.file_format = 'PNG'
    return s


def camera(s, cam, focus=None, f=0):
    c = setup.camera(*cam)
    if f:
        c.data.dof.use_dof = True
        c.data.dof.focus_distance = (Vector(kit.P(*focus)) - c.location).length
        c.data.dof.aperture_fstop = f * 1
        c.data.lens_unit = 'FOV'
    else:
        c.data.dof.use_dof = False
    return c


def shoot(s, path):
    t = time.time()
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print('SHOT', os.path.basename(path), round(time.time() - t), 's', flush=True)


def project(s, c, pts):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    bpy.context.view_layer.update()
    return [[round(q.x, 5), round(1 - q.y, 5)] for q in (w2c(s, c, Vector(kit.P(*p))) for p in pts)]


HERO = ((-2.05, 4.3, 15.2), (-2.05, 1.66, 0), 23.0)
TALL = ((0, 4.3, 15.2), (0, 1.72, 0), 24.5)


def film(a, b, step=1, total=96, w=1280, h=720, cam=HERO):
    """frames a..b of the hero film: played forwards, then backwards. Only the part that moves is rendered."""
    s, rig = orrery_stage()
    s.cycles.adaptive_threshold, s.cycles.max_bounces, s.cycles.diffuse_bounces = .04, 8, 2
    s.cycles.denoising_quality = 'BALANCED'
    c = setup.camera(*cam)
    c.data.dof.use_dof = False
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.use_border, s.render.use_crop_to_border = True, True
    s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = BORDER
    os.makedirs(f'{OUT}/film', exist_ok=True)
    f_, track = f'{OUT}/track.json', {}
    for i in range(total):
        track[i] = {k: v[0] for k, v in ((k, project(s, c, [v])) for k, v in turn(rig, i / (total - 1)).items())}
    json.dump(track, open(f_, 'w'))
    for i in sorted({*range(a, b, step), b - 1}):
        f = f'{OUT}/film/{i:03d}.png'
        if not os.path.exists(f):
            turn(rig, i / (total - 1))
            shoot(s, f)


BORDER = (.40, 1, .06, .97)


def hero(w, h, name, cam):
    """the full-quality still behind the film, the phone picture and the sharing image"""
    s, rig = orrery_stage()
    c = setup.camera(*cam)
    c.data.dof.use_dof = False
    where = turn(rig, 0)
    s.render.resolution_x, s.render.resolution_y = w, h
    shoot(s, f'{OUT}/{name}.png')
    json.dump({k: project(s, c, [v])[0] for k, v in where.items()}, open(f'{OUT}/{name}.json', 'w'), indent=1)


if __name__ == '__main__':
    if A.want == 'film':
        a, b = [int(v) for v in A.frames.split(',')]
        film(a, b, A.step, w=A.size, h=round(A.size * 9 / 16))
        sys.exit()
    if A.want in ('hero', 'tall', 'og'):
        ratio, cam = dict(hero=(9 / 16, HERO), tall=(1.0, TALL), og=(630 / 1200, HERO))[A.want]
        hero(A.size, round(A.size * ratio), A.want, cam)
        sys.exit()
    f_ = OUT + '/corners.json'
    for name in (list(SETS)[3:] if A.want == 'all' else [n for n in A.want.split(',') if n in SETS]):
        group, build, gobo = SETS[name]
        for STATE in (['on', 'off'] if A.state == 'both' else ['on' if A.state == 'corners' else A.state]):
            s = reset()
            surfaces(group if isinstance(group, str) else 'build')
            if not isinstance(group, str):
                backdrop(group)
            L = stage(group, gobo, seed=len(name))
            extra = build(L) or {}
            if STATE == 'off':
                for o in L['on']:
                    o.hide_render = True
            c = camera(s, extra.get('cam', CAM), extra.get('focus'), extra.get('f', 0))
            s.render.resolution_x = s.render.resolution_y = A.size
            s.view_settings.exposure = extra.get('expo', 0) + (.8 if STATE == 'off' else 0)
            if A.state != 'corners':
                shoot(s, f'{OUT}/{name}-{STATE}.png')
        allc = json.load(open(f_)) if os.path.exists(f_) else {}
        allc[name] = {k: project(s, c, v) for k, v in CORNERS.get(name, {}).items()}
        json.dump(allc, open(f_, 'w'), indent=1)
