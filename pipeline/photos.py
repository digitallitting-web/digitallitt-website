"""Path-traced photography for the demo business, plus posters of the street and the agency.
usage: python photos.py <work_dir> <shot,shot|all> [samples]"""
import bpy, sys, os, math, time
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import setup, kit
from kit import Mesh, mat, POTS_HI

W, WANT = sys.argv[1], sys.argv[2]
SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 96
OUT = W + '/out/photos'
os.makedirs(OUT, exist_ok=True)


def render(name, w, h, cam, spp=None, expo=0, scale=1):
    s = bpy.context.scene
    setup.camera(*cam[:3])
    c = s.camera.data
    if len(cam) > 3:
        c.dof.use_dof, c.dof.focus_distance, c.dof.aperture_fstop = True, cam[3], cam[4]
    else:
        c.dof.use_dof = False
    s.render.resolution_x, s.render.resolution_y = int(w * scale), int(h * scale)
    s.cycles.samples, s.cycles.use_denoising = spp or SPP, True
    s.view_settings.exposure = expo
    s.render.image_settings.file_format = 'PNG'
    s.render.filepath = f'{OUT}/{name}.png'
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('SHOT', name, round(time.time() - t), 's', flush=True)


def area(pos, target, e, size, color=(1, 1, 1), sy=None):
    d = bpy.data.lights.new('a', 'AREA')
    d.energy, d.color, d.size = e, color, size
    if sy:
        d.shape, d.size_y = 'RECTANGLE', sy
    o = bpy.data.objects.new('a', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = kit.P(*pos)
    o.rotation_euler = (Vector(kit.P(*target)) - o.location).to_track_quat('-Z', 'Y').to_euler()


def sky(c, k):
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (*c, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = k


def sweep(M, m, w=9, back=-2.4, h=6, front=5):
    p = [(front, 0)] + [(back + 1.2 - 1.2 * math.sin(a), 1.2 - 1.2 * math.cos(a)) for a in [math.pi / 2 * i / 16 for i in range(17)]] + [(back, h)]
    for (z0, y0), (z1, y1) in zip(p, p[1:]):
        M.face(m, [(-w, y0, z0), (w, y0, z0), (w, y1, z1), (-w, y1, z1)], True)


def studio_init():
    import props
    setup.init(W)
    props.materials()
    mat('bg_persimmon', (.80, .145, .05), .9)
    mat('bg_sand', (.66, .47, .29), .9)
    mat('bg_green', (.018, .066, .048), .9)
    mat('bg_chalk', (.80, .76, .68), .9)
    mat('oakt', (.95, .9, .85), .5, tex='oak', tile=2.4)
    mat('linen', (.9, .87, .8), .95, tex='fabric', tile=.3)
    return props


def hero_set(M):
    M.lathe('plinth', [(0, 0), (1.05, 0), (1.05, .5), (1.03, .52), (0, .52)], (-.55, 0, -.2), 72)
    M.lathe('plinth', [(0, 0), (.62, 0), (.62, .26), (.6, .28), (0, .28)], (1.25, 0, .5), 64)
    M.lathe('clay_chalk', POTS_HI['gourd'], (-.85, .52, -.25), 72, 1.75)
    M.lathe('clay_green', POTS_HI['moon'], (.05, .52, .15), 72, .95)
    M.lathe('clay_ink', POTS_HI['bottle'], (1.25, .28, .5), 72, 1.35)
    M.lathe('clay_sand', POTS_HI['bowl'], (-2.0, 0, .75), 64, .8)
    M.lathe('clay_chalk', POTS_HI['cup'], (2.35, 0, .9), 56, .52)


def go(n):
    return WANT == 'all' or n in WANT.split(',')


STUDIO = ['p-hero', 'p-raw', 'p-vase', 'p-moon', 'p-table', 'p-cups', 'p-pack']
for n in STUDIO:
    if not go(n):
        continue
    pr = studio_init()
    M = Mesh('set')
    if n in ('p-hero', 'p-raw'):
        if n == 'p-hero':
            sweep(M, 'bg_persimmon')
            hero_set(M)
            M.build()
            sky((.9, .8, .75), .22)
            area((-4.5, 5, 3.2), (0, 1, 0), 620, 1.6, (1, .93, .84))
            area((4.5, 2.5, 2.5), (0, 1, 0), 60, 3, (1, .8, .7))
            render(n, 1600, 1000, ((.1, 1.75, 9.2), (.12, 1.12, 0), 23))
        else:
            sweep(M, 'bg_persimmon', w=2.9, h=3.0)
            mat('wall', (.45, .45, .46), .9)
            M.face('wall', [(-14, -.02, 8), (14, -.02, 8), (14, -.02, -5), (-14, -.02, -5)])
            M.face('wall', [(-14, -.02, -5), (14, -.02, -5), (14, 9, -5), (-14, 9, -5)])
            for x in (-3.1, 3.1):
                M.tube('body', [(x, 0, -2.5), (x, 3.3, -2.5)], .04, 10)
            M.tube('body', [(-3.2, 3.05, -2.45), (3.2, 3.05, -2.45)], .09, 14)
            hero_set(M)
            M.build()
            sky((.75, .85, 1), .75)
            area((1, 6, 6), (0, 1, 0), 160, 7, (.85, .92, 1))
            render(n, 1600, 1000, ((.1, 1.75, 9.2), (.12, 1.12, 0), 27), expo=-.35)
    elif n == 'p-vase':
        sweep(M, 'bg_sand')
        M.lathe('clay_green', POTS_HI['vase'], (0, 0, 0), 80, 2.3)
        M.build()
        sky((1, .9, .8), .2)
        area((-3.6, 4.4, 2.6), (0, 1, 0), 420, .9, (1, .92, .82))
        render(n, 1000, 1250, ((0, 1.5, 9), (0, 1.22, 0), 22))
    elif n == 'p-moon':
        sweep(M, 'bg_green')
        M.lathe('plinth', [(0, 0), (.8, 0), (.8, .6), (.78, .62), (0, .62)], (0, 0, 0), 72)
        M.lathe('clay_chalk', POTS_HI['moon'], (0, .62, 0), 80, 1.6)
        # window gobo
        mat('gobo', (0, 0, 0), 1)
        for x in (-.5, 0, .5):
            M.box('gobo', -4.4, -4.36, 2, 5.4, 2.2 + x - .05, 2.2 + x + .05)
        M.box('gobo', -4.4, -4.36, 3.6, 3.7, 1.2, 3.2)
        M.build()
        sky((.7, .9, .85), .16)
        area((-6.2, 5, 3.1), (0, 1.2, 0), 900, .35, (1, .93, .82))
        render(n, 1000, 1250, ((0, 1.7, 9), (0, 1.35, 0), 22))
    elif n == 'p-table':
        M.box('oakt', -6, 6, -.1, 0, -6, 6)
        M.box('linen', -1.5, 4, 0, .012, -4, 4)
        for x, z, k, m, s in ((0, 0, 'plate', 'clay_chalk', 1.35), (0, 0, 'plate', 'clay_green', .95), (0, 0, 'bowl', 'clay_persimmon', .9), (2.25, -1.35, 'plate', 'clay_sand', .85),
                              (2.25, -1.35, 'bowl', 'clay_chalk', .7), (-2.1, -1.5, 'cup', 'clay_ink', .95), (-2.15, 1.35, 'plate', 'clay_persimmon', .75), (-2.15, 1.35, 'cup', 'clay_chalk', .8), (2.1, 1.6, 'moon', 'clay_green', 1.1)):
            y = .012 + (.1 if (m in ('clay_green',) and k == 'plate') else .19 if (k == 'bowl' and x == 0) else .1 if (x == 2.25 and k == 'bowl') else .08 if (k == 'cup' and z > 1) else 0)
            M.lathe(m, POTS_HI[k], (x, y, z), 72, s)
        M.build()
        sky((.9, .93, 1), .35)
        area((-5, 5, -4), (0, 0, 0), 520, 1.3, (1, .92, .8))
        render(n, 1200, 1200, ((0, 13, .01), (0, 0, 0), 27))
    elif n == 'p-cups':
        sweep(M, 'bg_chalk')
        for i, m in enumerate(('clay_persimmon', 'clay_green', 'clay_chalk', 'clay_ink')):
            M.lathe(m, POTS_HI['cup'], (.05 * (-1) ** i, i * .56, 0), 72, .95, spin=i)
        M.lathe('clay_persimmon', POTS_HI['cup'], (1.35, 0, .5), 72, .95)
        M.lathe('clay_sand', POTS_HI['cup'], (-1.3, 0, .3), 72, .95)
        M.build()
        sky((1, .95, .9), .3)
        area((4, 5, 3), (0, 1, 0), 460, .8, (1, .93, .85))
        render(n, 1200, 1200, ((0, 1.9, 9), (0, 1.2, 0), 23))
    elif n == 'p-pack':
        sweep(M, 'bg_chalk')
        M.build()
        o = {}
        for m in pr.brandkit():
            o[m.name] = m.build()
        place = dict(kit_box=((-.45, 0, 0), .35), kit_bag=((.75, 0, -.5), -.25), kit_mug=((-.05, 0, 1.0), -.6), kit_vase=((-1.35, 0, -.4), 0))
        for k, v in o.items():
            if k in place:
                (x, y, z), r = place[k]
                v.location, v.rotation_euler.z = kit.P(x, y, z), r
            else:
                v.hide_render = True
        t = o['kit_tag']
        t.hide_render = False
        t.location, t.rotation_euler = kit.P(.62, .012, .95), (-math.pi / 2, 0, .5)
        t = o['kit_card_a']
        t.hide_render = False
        t.location, t.rotation_euler = kit.P(1.4, .012, .7), (-math.pi / 2, 0, -.35)
        sky((1, .95, .9), .35)
        area((-4, 5, 3), (0, .5, 0), 420, .9, (1, .94, .86))
        render(n, 1200, 1200, ((.2, 2.1, 6.6), (.02, .52, 0), 24))

def wall_screen():
    """shows a screenshot of the strategy interface on the office wall (work/wall.png, 7.3 x 3.1 proportions)"""
    f = W + '/work/wall.png'
    if not os.path.exists(f):
        return
    nt = kit.MATS['screen_off'].node_tree
    tc, sx, cx = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(tc.outputs['Object'], sx.inputs[0])
    for i, (axis, lo, size) in enumerate((('X', 4.85, 7.3), ('Z', .65, 3.1))):
        a = nt.nodes.new('ShaderNodeMapRange')
        a.inputs['From Min'].default_value, a.inputs['From Max'].default_value = lo, lo + size
        nt.links.new(sx.outputs[axis], a.inputs['Value'])
        nt.links.new(a.outputs['Result'], cx.inputs[i])
    im = nt.nodes.new('ShaderNodeTexImage')
    im.image = bpy.data.images.load(f)
    nt.links.new(cx.outputs[0], im.inputs[0])
    b = nt.nodes['Principled BSDF']
    nt.links.new(im.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 1.6


HERO = ((1.2, 3.0, 27), (1.2, 5.1, 0), 36)
TEAM = [('strategist', 'present', .4, 6.0, -11.0, .75), ('director', 'listen', .4, 10.75, -7.5, -1.5), ('analyst', 'talk', .3, 7.6, -8.9, .25), ('designer', 'sit', .3, 5.22, -6.9, -1.571)]
B = [('customer_b', 'walk', .3, -10.6, 2.4, 1.45), ('customer_a', 'phone', .5, -4.0, 2.6, -.5), ('customer_c', 'walk', .7, -1.6, 1.4, -1.5)]
STREET = {
    'hero': (False, HERO, 1920, 1080, [('owner', 'idle', .5, -6.1, 1.7, .5)] + TEAM),
    'hero-portrait': (False, ((-7.2, 2.4, 18.5), (-7.2, 4.2, 0), 40), 1080, 1440, [('owner', 'idle', .5, -6.1, 1.7, .5)] + TEAM),
    'after': (True, HERO, 1920, 1080, [('owner', 'talk', .5, -7.2, 1.3, .3)] + TEAM + B),
    'after-portrait': (True, ((-6.6, 2.4, 15), (-6.6, 3.7, 0), 40), 1080, 1440, [('owner', 'talk', .5, -7.2, 1.3, .3)] + B),
    'p-shop': (True, ((-6.6, 1.8, 9.2), (-7.3, 2.25, 0), 34), 1600, 1000, [('owner', 'idle', .3, -7.6, .75, .1)]),
    'p-inside': (True, ((-7.5, 1.65, -1.0), (-7.5, 1.45, -6), 48), 1600, 1000, [('owner', 'talk', .35, -7.35, -5.05, .05)]),
    'p-owner': (True, ((-6.4, 1.62, -1.5), (-7.15, 1.35, -5), 30), 1000, 1250, [('owner', 'talk', .62, -7.1, -5.0, .25)]),
    'agency-office': (False, ((9.6, 1.75, -1.6), (8.3, 1.6, -9), 52), 1800, 1125, [('owner', 'listen', .4, 9.2, -5.6, 2.9)] + TEAM),
    'agency-night': (False, ((11.8, 1.7, 15), (8.9, 4.3, 0), 44), 1800, 1125, [('owner', 'walk', .3, 6.6, 1.9, 1.5)] + TEAM),
}
if any(go(k) for k in STREET):
    for k, (after, cam, w, h, cast) in STREET.items():
        if not go(k):
            continue
        import street
        kit.MATS.clear()
        street.OBJ.clear()
        setup.init(W)
        O, L = street.assemble()
        street.state(L, after)
        wall_screen()
        for c in cast:
            setup.person(W, *c)
        render(k, w, h, cam, expo=.25)

if go('walk'):      # the short clip used on phones: owner crosses the street scene to the agency
    import street
    kit.MATS.clear()
    setup.init(W)
    O, L = street.assemble()
    street.state(L, False)
    wall_screen()
    for c in TEAM:
        setup.person(W, *c)
    N, a, b = int(os.environ.get('FRAMES', 96)), -5.6, 6.6
    lo, hi = [int(v) for v in os.environ.get('RANGE', f'0,{N}').split(',')]
    for i in range(lo, hi):
        t = i / (N - 1)
        x = a + (b - a) * t
        who = setup.person(W, 'owner', 'walk', ((x - a) / 1.4959) % 1, x, 1.95, math.pi / 2)
        render(f'walk/{i:03d}', 720, 900, ((x * .82 + 1.1, 1.9, 11.5), (x * .82 + 1.1, 2.05, 0), 34), spp=20, expo=.25)
        for o in who:
            bpy.data.objects.remove(o)
