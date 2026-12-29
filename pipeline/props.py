"""Hero props for the digital world: devices, brand mock-ups, studio kit, markers. Exports props_raw.glb
usage: python props.py <work_dir> [preview.png]"""
import bpy, bmesh, sys, os, math
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import setup, kit
from kit import mat, Mesh, POTS_HI


def at(x, y, w, h):
    a, b, c, d = x / 2048, (x + w) / 2048, 1 - (y + h) / 2048, 1 - y / 2048
    return [(a, c), (b, c), (b, d), (a, d)]


def rr(w, h, r, n=8):
    """rounded rectangle outline, counter-clockwise from the front"""
    out = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out


def slab(M, edge, front, back, w, h, d, r, e, n=8, M4=Matrix()):
    """device body: rounded rectangle with softly rolled edges, front face at z=+d/2"""
    loops = []
    k = 5
    for i in range(k + 1):
        a = math.pi / 2 * i / k
        ins, z = e * (1 - math.sin(a)), d / 2 - e * (1 - math.cos(a))
        loops.append([(x, y, z) for x, y in rr(w - 2 * ins, h - 2 * ins, max(r - ins, .001), n)])
    for i in range(k + 1):
        a = math.pi / 2 * i / k
        ins, z = e * (1 - math.cos(a)), -d / 2 + e * (1 - math.sin(a))
        loops.append([(x, y, z) for x, y in rr(w - 2 * ins, h - 2 * ins, max(r - ins, .001), n)])
    c = len(loops[0])
    base = len(M.v)
    for L in loops:
        M.v += [M4 @ Vector(p) for p in L]
    for j in range(len(loops) - 1):
        for i in range(c):
            a, b = base + j * c + i, base + j * c + (i + 1) % c
            M.f.append([a, a + c, b + c, b])
            M.m.append(edge)
            M.s.append(True)
    M.face(front, [M4 @ Vector(p) for p in loops[0]])
    M.face(back, [M4 @ Vector(p) for p in loops[-1][::-1]])


def materials():
    mat('atlas', (1, 1, 1), .62)
    nt = kit.MATS['atlas'].node_tree
    i = nt.nodes.new('ShaderNodeTexImage')
    i.image = bpy.data.images.load(kit.TEX + '/brand_c.jpg')
    nt.links.new(i.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    mat('card_chalk', (.88, .85, .77), .7)
    mat('card_green', (.008, .038, .027), .6)
    mat('card_persimmon', (.85, .10, .025), .55)
    mat('kraft', (.42, .27, .15), .85)
    mat('titanium', (.36, .36, .39), .28, 1)
    mat('bezel', (.004, .004, .005), .12)
    mat('back_glass', (.02, .02, .027), .22, .2)
    mat('aluminium', (.50, .51, .54), .32, 1)
    mat('keys', (.012, .012, .014), .5)
    mat('lens', (.01, .008, .03), .03, .3)
    mat('lens_ring', (.03, .03, .034), .35, .5)
    mat('rubber', (.018, .018, .02), .75)
    mat('body', (.022, .022, .025), .5)
    mat('clay_chalk', (.82, .79, .71), .35)
    mat('clay_persimmon', (.82, .13, .035), .25)
    mat('clay_green', (.03, .13, .095), .18)
    mat('clay_ink', (.02, .04, .085), .18)
    mat('clay_sand', (.56, .42, .28), .6)
    mat('violet_metal', (.23, .10, .82), .24, .85)
    mat('white_gloss', (.92, .92, .95), .12)
    mat('paper_sweep', (.80, .145, .05), .9)
    mat('plinth', (.84, .81, .74), .8)
    mat('soft_front', (1, .96, .9), emit=6)
    mat('cord', (.75, .68, .55), .9)
    mat('chrome', (.8, .8, .82), .15, 1)


def outline_solid(M, m, pts, d, bev=0.0, z=0):
    """extruded polygon with a small chamfer; pts counter-clockwise"""
    n = len(pts)
    cx, cy = sum(p[0] for p in pts) / n, sum(p[1] for p in pts) / n

    def inset(k):
        out = []
        for i in range(n):
            a, b, c = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % n])
            d1, d2 = (b - a).normalized(), (c - b).normalized()
            n1, n2 = Vector((-d1.y, d1.x)), Vector((-d2.y, d2.x))
            t = (n1 + n2)
            t = t / max(.35, t.dot(n1)) if t.length > 1e-6 else n1
            out.append(b + t * k)
        return out
    f = inset(bev)
    M.face(m, [(p.x, p.y, z + d / 2) for p in f])
    M.face(m, [(p.x, p.y, z - d / 2) for p in f][::-1])
    for i in range(n):
        j = (i + 1) % n
        a, b, A, B = pts[i], pts[j], f[i], f[j]
        M.face(m, [(a[0], a[1], z + d / 2 - bev), (b[0], b[1], z + d / 2 - bev), (B.x, B.y, z + d / 2), (A.x, A.y, z + d / 2)], True)
        M.face(m, [(a[0], a[1], z - d / 2 + bev), (b[0], b[1], z - d / 2 + bev), (b[0], b[1], z + d / 2 - bev), (a[0], a[1], z + d / 2 - bev)], n > 12)
        M.face(m, [(A.x, A.y, z - d / 2), (B.x, B.y, z - d / 2), (b[0], b[1], z - d / 2 + bev), (a[0], a[1], z - d / 2 + bev)], True)


def devices():
    out = []
    p = Mesh('phone')
    slab(p, 'titanium', 'bezel', 'back_glass', .78, 1.62, .085, .125, .022, 10)
    p.cbox('titanium', .397, .32, 0, .012, .2, .03, .005)
    p.cbox('titanium', -.397, .38, 0, .012, .12, .03, .005)
    p.cbox('titanium', -.397, .2, 0, .012, .12, .03, .005)
    slab(p, 'back_glass', 'back_glass', 'back_glass', .36, .36, .04, .09, .015, 6, Matrix.Translation((-.17, .58, -.05)))
    for x, y in ((-.25, .66), (-.25, .5), (-.09, .58)):
        p.tube('lens_ring', [(x, y, -.06), (x, y, -.085)], .062, 18)
        p.tube('lens', [(x, y, -.08), (x, y, -.087)], .045, 18)
    out.append(p)
    t = Mesh('tablet')
    slab(t, 'aluminium', 'bezel', 'aluminium', 2.3, 1.68, .07, .11, .02, 8)
    out.append(t)
    lid = Mesh('laptop_lid')      # hinge at origin, screen centre at y=1.06
    slab(lid, 'aluminium', 'bezel', 'aluminium', 3.3, 2.12, .055, .09, .018, 8, Matrix.Translation((0, 1.08, 0)))
    out.append(lid)
    b = Mesh('laptop_base')
    M4 = Matrix.Rotation(-math.pi / 2, 4, 'X')
    slab(b, 'aluminium', 'aluminium', 'aluminium', 3.3, 2.2, .085, .09, .025, 8, Matrix.Translation((0, -.04, 1.1)) @ M4)
    for r in range(5):
        for c in range(13):
            b.cbox('keys', -1.32 + c * .22, .008, .36 + r * .2, .19, .012, .17, .02, seg=1)
    b.cbox('keys', 0, .008, 1.36, 1.1, .012, .17, .02, seg=1)
    slab(b, 'aluminium', 'aluminium', 'aluminium', 1.15, .62, .012, .05, .004, 6, Matrix.Translation((0, .003, 1.78)) @ M4)
    out.append(b)
    return out


def brandkit():
    out = []
    b = Mesh('kit_box')
    w, h, d = 1.0, .703, .667
    b.cbox('card_green', 0, h / 2, 0, w, h, d, .012)
    e = .002
    b.face('atlas', [(-w / 2 + .01, .01, d / 2 + e), (w / 2 - .01, .01, d / 2 + e), (w / 2 - .01, h - .01, d / 2 + e), (-w / 2 + .01, h - .01, d / 2 + e)], uv=at(4, 4, 760, 532))
    b.face('atlas', [(w / 2 + e, .01, d / 2 - .01), (w / 2 + e, .01, -d / 2 + .01), (w / 2 + e, h - .01, -d / 2 + .01), (w / 2 + e, h - .01, d / 2 - .01)], uv=at(772, 4, 504, 532))
    b.cbox('card_persimmon', 0, h + .03, 0, w + .03, .1, d + .03, .012)
    b.cbox('card_persimmon', 0, h - .02, 0, w + .03, .1, d + .03, .012)
    out.append(b)
    g = Mesh('kit_bag')
    w, h, d = .9, 1.09, .36
    g.box('card_chalk', -w / 2, w / 2, 0, h, -d / 2, d / 2, 't')
    g.face('card_chalk', [(-w / 2, h - .02, d / 2), (w / 2, h - .02, d / 2), (w / 2, h - .02, -d / 2), (-w / 2, h - .02, -d / 2)])
    g.face('atlas', [(-w / 2, 0, d / 2 + e), (w / 2, 0, d / 2 + e), (w / 2, h, d / 2 + e), (-w / 2, h, d / 2 + e)], uv=at(1284, 4, 760, 920))
    for s in (1, -1):
        g.tube('cord', kit.spline([(-.2, h - .1, s * (d / 2 + .01)), (-.2, h + .08, s * (d / 2)), (-.12, h + .28, s * .14), (0, h + .35, s * .12), (.12, h + .28, s * .14), (.2, h + .08, s * (d / 2)), (.2, h - .1, s * (d / 2 + .01))]), .012, 10)
    out.append(g)
    for n, m, uvf, uvb in (('kit_card_a', 'card_persimmon', at(2, 542, 636, 386), None), ('kit_card_b', 'card_chalk', at(642, 542, 636, 386), None)):
        c = Mesh(n)
        w, h, d = .84, .51, .014
        c.box(m, -w / 2, w / 2, -h / 2, h / 2, -d / 2, d / 2)
        c.face('atlas', [(-w / 2, -h / 2, d / 2 + e / 2), (w / 2, -h / 2, d / 2 + e / 2), (w / 2, h / 2, d / 2 + e / 2), (-w / 2, h / 2, d / 2 + e / 2)], uv=uvf)
        out.append(c)
    L = Mesh('kit_letter')
    w, h = 1.05, 1.485
    L.box('card_chalk', -w / 2, w / 2, -h / 2, h / 2, -.004, .004)
    L.face('atlas', [(-w / 2, -h / 2, .006), (w / 2, -h / 2, .006), (w / 2, h / 2, .006), (-w / 2, h / 2, .006)], uv=at(1, 931, 723, 1022))
    out.append(L)
    k = Mesh('kit_book')
    w, h, d = 1.02, 1.3, .11
    k.cbox('card_green', 0, 0, 0, w, h, d, .01)
    k.box('card_chalk', -w / 2 + .02, w / 2 + .004, -h / 2 + .02, h / 2 - .02, -d / 2 + .015, d / 2 - .015)
    k.face('atlas', [(-w / 2 + .004, -h / 2 + .004, d / 2 + e), (w / 2 - .004, -h / 2 + .004, d / 2 + e), (w / 2 - .004, h / 2 - .004, d / 2 + e), (-w / 2 + .004, h / 2 - .004, d / 2 + e)], uv=at(726, 931, 738, 940))
    out.append(k)
    t = Mesh('kit_tag')
    w, h = .42, .707
    t.box('card_persimmon', -w / 2, w / 2, -h / 2, h / 2, -.008, .008)
    t.face('atlas', [(-w / 2, -h / 2, .0095), (w / 2, -h / 2, .0095), (w / 2, h / 2, .0095), (-w / 2, h / 2, .0095)], uv=at(1466, 1025, 378, 638))
    t.tube('chrome', [(0, h / 2 - .09, -.011), (0, h / 2 - .09, .013)], .035, 16)
    t.tube('cord', kit.spline([(0, h / 2 - .09, .015), (.03, h / 2 + .08, .03), (-.02, h / 2 + .3, .02), (.02, h / 2 + .45, 0)]), .008, 8)
    out.append(t)
    for i, y in enumerate((1026, 1186, 1346, 1506)):
        c = Mesh(f'kit_chip_{i}')
        c.cbox(('card_green', 'card_persimmon', 'card_chalk', 'kraft')[i], 0, 0, 0, .5, .62, .05, .012)
        out.append(c)
    m = Mesh('kit_mug')
    m.lathe('clay_persimmon', [(0, 0), (.17, 0), (.2, .02), (.215, .06), (.215, .44), (.205, .455), (.19, .44), (.19, .08), (.16, .05), (0, .045)], (0, 0, 0), 96)
    m.tube('clay_persimmon', kit.spline([(.2, .38, 0), (.3, .37, 0), (.35, .29, 0), (.34, .18, 0), (.28, .11, 0), (.2, .1, 0)]), .028, 20)
    out.append(m)
    v = Mesh('kit_vase')
    v.lathe('clay_chalk', POTS_HI['gourd'], (0, 0, 0), 48, 1.25)
    out.append(v)
    return out


def markers():
    out = []
    n = 40
    mk = Mesh('mark_bowl')
    outline_solid(mk, 'clay_chalk', [(.5 * math.cos(math.pi + math.pi * i / n), .5 * math.sin(math.pi + math.pi * i / n)) for i in range(n + 1)], .2, .018)
    out.append(mk)
    s = Mesh('mark_sun')
    outline_solid(s, 'clay_persimmon', [(.21 * math.cos(2 * math.pi * i / 48), .21 * math.sin(2 * math.pi * i / 48)) for i in range(48)], .2, .018)
    out.append(s)
    p = Mesh('pin')
    R, prof = .42, [(0, 0)]
    a0 = math.radians(-32)
    for i in range(5):
        t = i / 4
        prof.append((.02 + (R * math.cos(a0) - .02) * t ** .9, .03 + (1.2 + R * math.sin(a0) - .03) * t))
    for i in range(1, 17):
        a = a0 + (math.pi / 2 - a0) * i / 16
        prof.append((R * math.cos(a), 1.2 + R * math.sin(a)))
    # flattened teardrop: lathe then squash in z
    q = Mesh('q')
    q.lathe('clay_persimmon', prof, (0, 0, 0), 40)
    off = len(p.v)
    p.v += [Vector((v.x, v.y, v.z * .55)) for v in q.v]
    p.f += [[i + off for i in f] for f in q.f]
    p.m += q.m
    p.s += q.s
    p.tube('white_gloss', [(0, 1.2, .17), (0, 1.2, .245)], .17, 32)
    out.append(p)
    o = Mesh('rank_one')
    o.text('white_gloss', '#', -.62, 0, 0, 1.25, .26, 'brand', bevel=.018, res=8)
    o.text('violet_metal', '1', .42, .02, 0, 2.1, .4, 'brand', bevel=.028, res=8)
    out.append(o)
    c = Mesh('cursor')
    outline_solid(c, 'white_gloss', [(0, 0), (.17, -.46), (.255, -.27), (.44, -.18)][::1], .07, .012)
    out.append(c)
    return out


def studio():
    out = []
    # mirrorless camera, lens along +z
    c = Mesh('cam_body')
    c.cbox('body', 0, 0, 0, 1.3, .82, .38, .07, seg=4)
    c.cbox('rubber', .53, -.02, .13, .3, .72, .3, .1, seg=4)
    c.cbox('body', -.02, .49, -.02, .42, .26, .34, .06, seg=3)
    c.cbox('chrome', -.02, .63, -.05, .2, .02, .18, .006)
    c.lathe('lens_ring', [(0, 0), (.1, 0), (.105, .01), (.105, .09), (.09, .1), (0, .1)], (.42, .41, .02), 28)
    c.lathe('lens_ring', [(0, 0), (.085, 0), (.09, .01), (.09, .06), (.08, .07), (0, .07)], (-.42, .41, 0), 28)
    c.lathe('chrome', [(0, 0), (.045, 0), (.05, .03), (0, .035)], (.52, .43, .22), 20)
    c.cbox('bezel', 0, -.02, -.2, .84, .56, .03, .02)
    q = Mesh('q')
    q.lathe('lens_ring', [(.33, 0), (.35, .02), (.35, .16), (.33, .17), (.33, .22), (.37, .24), (.37, .52), (.36, .54), (.36, .58), (.39, .6), (.39, .74), (.35, .76), (.33, .74), (.31, .62), (0, .62)], (0, 0, 0), 48)
    q.lathe('lens', [(.31, .625), (.24, .66), (.14, .685), (0, .695)], (0, 0, 0), 40)
    q.lathe('violet_metal', [(.372, .205), (.374, .21), (.374, .235), (.372, .24)], (0, 0, 0), 48)
    for k in range(40):
        a = k * math.pi / 20
        q.cbox('rubber', .372 * math.cos(a), .38, .372 * math.sin(a), .02, .2, .032, .004, -a, seg=1)
    R = Matrix.Translation((0, -.02, .18)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    off = len(c.v)
    c.v += [R @ v for v in q.v]
    c.f += [[i + off for i in f] for f in q.f]
    c.m += q.m
    c.s += q.s
    # tripod head + legs, floor 3.1 below lens axis
    c.cbox('body', 0, -.47, 0, .4, .09, .34, .03)
    c.tube('chrome', [(0, -.5, 0), (0, -1.3, 0)], .05, 16)
    c.cbox('body', 0, -1.0, 0, .28, .2, .28, .05)
    for k in range(3):
        a = math.pi / 2 + k * 2 * math.pi / 3
        x, z = math.cos(a), math.sin(a)
        c.tube('body', [(x * .1, -1.0, z * .1), (x * .62, -2.1, z * .62)], .055, 12)
        c.tube('chrome', [(x * .6, -2.05, z * .6), (x * 1.06, -3.06, z * 1.06)], .034, 12)
        c.lathe('rubber', [(0, 0), (.06, 0), (.05, .08), (0, .08)], (x * 1.08, -3.1, z * 1.08), 12)
    out.append(c)
    # softbox, face along +z
    b = Mesh('softbox')
    f, k = rr(1.7, 2.3, .06, 2), rr(.4, .4, .05, 2)
    n = len(f)
    for i in range(n):
        j = (i + 1) % n
        b.face('rubber', [(k[i][0], k[i][1], -.75), (k[j][0], k[j][1], -.75), (f[j][0], f[j][1], 0), (f[i][0], f[i][1], 0)])
        b.face('rubber', [(f[i][0], f[i][1], 0), (f[j][0], f[j][1], 0), (f[j][0], f[j][1], .07), (f[i][0], f[i][1], .07)])
    b.face('soft_front', [(x * .99, y * .99, .02) for x, y in f])
    b.cbox('body', 0, 0, -1.0, .34, .38, .6, .05)
    b.tube('chrome', [(0, -.1, -1.0), (0, -3.4, -1.0)], .04, 12)
    for q in range(3):
        a = q * 2 * math.pi / 3
        b.tube('body', [(0, -2.9, -1), (math.cos(a) * .7, -3.4, -1 + math.sin(a) * .7)], .028, 8)
    out.append(b)
    # colorama sweep + plinths + still life
    w = Mesh('set_sweep')
    prof = [(1.9, 0)] + [(-.6 - 1.0 * math.sin(a), 1.0 - 1.0 * math.cos(a)) for a in [math.pi / 2 * i / 10 for i in range(11)]] + [(-1.6, 3.6)]
    for i in range(len(prof) - 1):
        (z0, y0), (z1, y1) = prof[i], prof[i + 1]
        w.face('paper_sweep', [(-2.1, y0, z0), (2.1, y0, z0), (2.1, y1, z1), (-2.1, y1, z1)], True)
    w.tube('body', [(-2.35, 3.62, -1.62), (2.35, 3.62, -1.62)], .07, 14)
    for x in (-2.3, 2.3):
        w.tube('body', [(x, 0, -1.7), (x, 3.75, -1.7)], .035, 10)
    w.lathe('plinth', [(0, 0), (.62, 0), (.62, .5), (.6, .52), (0, .52)], (-.35, 0, .1), 56)
    w.lathe('plinth', [(0, 0), (.44, 0), (.44, .24), (.42, .26), (0, .26)], (.78, 0, .55), 48)
    w.lathe('clay_chalk', POTS_HI['gourd'], (-.35, .52, .1), 64, 1.3)
    w.lathe('clay_green', POTS_HI['moon'], (.78, .26, .55), 56, .72)
    w.lathe('clay_ink', POTS_HI['bowl'], (-1.2, 0, .85), 48, .5)
    out.append(w)
    return out


def build(work):
    s = setup.init(work)
    materials()
    objs = [m.build() for m in devices() + brandkit() + markers() + studio()]
    return s, objs


if __name__ == '__main__':
    W = sys.argv[1]
    s, objs = build(W)
    bpy.ops.export_scene.gltf(filepath=W + '/out/props_raw.glb', export_format='GLB', export_yup=True, export_animations=False, export_image_format='AUTO')
    print('tris', sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons))
    if len(sys.argv) > 2:
        x = 0
        for o in objs:
            y0 = min(v.co.z for v in o.data.vertices)
            wd = o.dimensions.x
            o.location = (x + wd / 2, 0, -y0)
            o.rotation_euler.z = math.radians(-24)
            x += wd + .35
        bpy.ops.mesh.primitive_plane_add(size=100)
        bpy.ops.object.light_add(type='AREA', location=(x / 2, -9, 9), rotation=(math.radians(45), 0, 0))
        bpy.context.object.data.size, bpy.context.object.data.energy = 14, 2600
        w = bpy.data.worlds.new('w')
        s.world = w
        w.use_nodes = True
        w.node_tree.nodes['Background'].inputs[0].default_value = (.2, .2, .25, 1)
        c = setup.camera((x / 2, 3.2, 40), (x / 2, 1.5, 0), 9)
        s.render.resolution_x, s.render.resolution_y = 2000, 330
        c.data.sensor_fit = 'HORIZONTAL'
        c.data.angle = math.radians(41)
        s.cycles.samples, s.cycles.use_denoising = 20, True
        s.render.filepath = sys.argv[2]
        bpy.ops.render.render(write_still=True)
