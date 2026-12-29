"""Small modelling kit on top of bpy. All coordinates are web/three.js style: x right, y up, z towards camera."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix

TEX = None      # folder with textures.py output, set by the caller
FONTS = {}
MATS = {}


def P(x, y, z):
    return (x, -z, y)


def mat(name, color=(.8, .8, .8), rough=.6, metal=0, tex=None, tile=1.0, nrm=.8, emit=0, alpha=1, rmap=False):
    """declare a material; geometry refers to it by name"""
    m = bpy.data.materials.new(name)
    m['tile'] = tile
    MATS[name] = m
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], o.inputs[0])
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*color, 1)
        b.inputs['Emission Strength'].default_value = emit
        b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    if tex:
        uv = nt.nodes.new('ShaderNodeUVMap')
        uv.uv_map = 'UVMap'

        def img(k, nc):
            i = nt.nodes.new('ShaderNodeTexImage')
            i.image = bpy.data.images.load(f'{TEX}/{tex}_{k}.jpg', check_existing=True)
            i.image.colorspace_settings.name = 'Non-Color' if nc else 'sRGB'
            nt.links.new(uv.outputs[0], i.inputs[0])
            return i
        c = img('c', False)
        mx = nt.nodes.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        mx.blend_type = 'MULTIPLY'
        mx.inputs['Factor'].default_value = 1
        nt.links.new(c.outputs[0], mx.inputs[6])
        mx.inputs[7].default_value = (*color, 1)
        nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        n = img('n', True)
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nm.uv_map = 'UVMap'
        nm.inputs['Strength'].default_value = nrm
        nt.links.new(n.outputs[0], nm.inputs['Color'])
        nt.links.new(nm.outputs[0], b.inputs['Normal'])
        if rmap:
            r = img('r', True)
            s = nt.nodes.new('ShaderNodeSeparateColor')
            nt.links.new(r.outputs[0], s.inputs[0])
            nt.links.new(s.outputs[1], b.inputs['Roughness'])
    return m


def glass_mat(name, tint=(.9, .95, 1)):
    m = bpy.data.materials.new(name)
    MATS[name] = m
    m['tile'] = 1.0
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    mx = nt.nodes.new('ShaderNodeMixShader')
    f = nt.nodes.new('ShaderNodeFresnel')
    f.inputs[0].default_value = 1.5
    t = nt.nodes.new('ShaderNodeBsdfTransparent')
    t.inputs[0].default_value = (*tint, 1)
    g = nt.nodes.new('ShaderNodeBsdfAnisotropic')
    g.inputs['Roughness'].default_value = .02
    nt.links.new(f.outputs[0], mx.inputs[0])
    nt.links.new(t.outputs[0], mx.inputs[1])
    nt.links.new(g.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs[0])
    return m


class Mesh:
    """accumulates faces, then becomes one object with a material slot per material used"""

    def __init__(self, name):
        self.name, self.v, self.f, self.m, self.s, self.uv = name, [], [], [], [], {}
        self.extra = []

    def face(self, m, pts, smooth=False, uv=None):
        i = len(self.v)
        self.v += [Vector(p) for p in pts]
        if uv:
            self.uv[len(self.f)] = uv
        self.f.append(list(range(i, i + len(pts))))
        self.m.append(m)
        self.s.append(smooth)

    def box(self, m, x0, x1, y0, y1, z0, z1, skip=''):
        a = [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
        b = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)]
        for k, q in dict(f=a, k=[b[1], b[0], b[3], b[2]], r=[a[1], b[1], b[2], a[2]], l=[b[0], a[0], a[3], b[3]],
                         t=[a[3], a[2], b[2], b[3]], b=[b[0], b[1], a[1], a[0]]).items():
            if k not in skip:
                self.face(m, q)

    def cbox(self, m, cx, cy, cz, sx, sy, sz, r=.02, ry=0, rx=0, rz=0, seg=2, skipb=False):
        """bevelled box, centre + size"""
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(r, .49 * min(sx, sy, sz)), segments=seg, affect='EDGES', profile=.5)
        M = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z')
        self.bm(m, bm, M)

    def bm(self, m, bm, M, smooth=False):
        bm.normal_update()
        i = len(self.v)
        bm.verts.ensure_lookup_table()
        self.v += [M @ v.co for v in bm.verts]
        for f in bm.faces:
            self.f.append([i + v.index for v in f.verts])
            self.m.append(m)
            self.s.append(smooth)
        bm.free()

    def lathe(self, m, prof, c=(0, 0, 0), seg=24, s=1.0, tilt=0, spin=0):
        """profile = [(radius, height)...] bottom to top"""
        i = len(self.v)
        M = Matrix.Translation(c) @ Matrix.Rotation(spin, 4, 'Y') @ Matrix.Rotation(tilt, 4, 'Z')
        n = len(prof)
        for r, h in prof:
            for k in range(seg):
                a = 2 * math.pi * k / seg
                self.v.append(M @ Vector((r * s * math.cos(a), h * s, -r * s * math.sin(a))))
        for j in range(n - 1):
            for k in range(seg):
                a, b = i + j * seg + k, i + j * seg + (k + 1) % seg
                self.f.append([a, b, b + seg, a + seg])
                self.m.append(m)
                self.s.append(True)

    def tube(self, m, pts, r, seg=8, caps=True):
        pts = [Vector(p) for p in pts]
        i = len(self.v)
        up = None
        for j, p in enumerate(pts):
            d = (pts[min(j + 1, len(pts) - 1)] - pts[max(j - 1, 0)]).normalized()
            if up is None:
                up = d.orthogonal().normalized()
            up = (up - d * up.dot(d)).normalized()
            sd = d.cross(up)
            for k in range(seg):
                a = 2 * math.pi * k / seg
                self.v.append(p + (up * math.cos(a) + sd * math.sin(a)) * r)
        for j in range(len(pts) - 1):
            for k in range(seg):
                a, b = i + j * seg + k, i + j * seg + (k + 1) % seg
                self.f.append([a, b, b + seg, a + seg])
                self.m.append(m)
                self.s.append(seg > 4)
        if caps:
            self.f.append([i + k for k in range(seg)][::-1])
            self.f.append([i + (len(pts) - 1) * seg + k for k in range(seg)])
            self.m += [m, m]
            self.s += [False, False]

    def cyl(self, m, x, y0, y1, z, r, seg=16):
        self.tube(m, [(x, y0, z), (x, y1, z)], r, seg)

    def text(self, m, s, x, y, z, size, depth=.03, font='brand', align='CENTER', bevel=0, ry=0, space=1.0, res=4):
        c = bpy.data.curves.new('t', 'FONT')
        c.body, c.size, c.extrude, c.align_x, c.align_y = s, size, depth / 2, align, 'CENTER'
        c.space_character, c.bevel_depth, c.resolution_u, c.bevel_resolution = space, bevel, res, 1
        c.font = FONTS[font]
        o = bpy.data.objects.new('t', c)
        bpy.context.scene.collection.objects.link(o)
        dg = bpy.context.evaluated_depsgraph_get()
        me = o.evaluated_get(dg).to_mesh()
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y')
        i = len(self.v)
        self.v += [M @ v.co for v in me.vertices]
        w = max(v.co.x for v in me.vertices) - min(v.co.x for v in me.vertices)
        for f in me.polygons:
            self.f.append([i + k for k in f.vertices])
            self.m.append(m)
            self.s.append(False)
        bpy.data.objects.remove(o)
        return w

    def build(self, coll=None, weld=False):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata([P(*v) for v in self.v], [], self.f)
        names = list(dict.fromkeys(self.m))
        for n in names:
            me.materials.append(MATS[n])
        ix = {n: i for i, n in enumerate(names)}
        uv = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            p.material_index = ix[self.m[p.index]]
            p.use_smooth = self.s[p.index]
            t = MATS[self.m[p.index]].get('tile', 1.0)
            cu = self.uv.get(p.index)
            n = p.normal
            ax = max(range(3), key=lambda k: abs(n[k]))
            for j, li in enumerate(p.loop_indices):
                co = me.vertices[me.loops[li].vertex_index].co
                if cu:
                    uv.data[li].uv = cu[j]
                elif ax == 2:
                    uv.data[li].uv = (co.x / t, co.y / t)
                elif ax == 0:
                    uv.data[li].uv = (co.y / t, co.z / t)
                else:
                    uv.data[li].uv = (co.x / t, co.z / t)
        o = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(o)
        return o


# ---- ceramics profiles (unit height ~1) ------------------------------------------------------------
POTS = {
    'vase': [(0, 0), (.20, 0), (.24, .03), (.33, .22), (.36, .40), (.30, .60), (.17, .78), (.12, .88), (.15, 1), (.13, 1), (.10, .88), (.14, .78), (.2, .7)],
    'bottle': [(0, 0), (.24, 0), (.27, .03), (.28, .3), (.26, .48), (.12, .62), (.075, .75), (.075, .95), (.1, 1), (.08, 1), (.055, .95), (.055, .8)],
    'jug': [(0, 0), (.22, 0), (.28, .08), (.34, .3), (.32, .5), (.22, .7), (.2, .85), (.25, 1), (.23, 1), (.18, .85), (.2, .7), (.28, .5)],
    'bowl': [(0, 0), (.22, 0), (.24, .06), (.45, .2), (.62, .42), (.66, .55), (.63, .55), (.58, .42), (.42, .24), (.2, .12), (0, .1)],
    'cup': [(0, 0), (.3, 0), (.34, .04), (.38, .3), (.4, .8), (.37, .8), (.35, .3), (.3, .1), (0, .08)],
    'plate': [(0, 0), (.4, 0), (.42, .03), (.7, .07), (.9, .12), (.9, .14), (.7, .1), (.4, .06), (0, .06)],
    'moon': [(0, 0), (.2, 0), (.3, .04), (.46, .2), (.52, .42), (.46, .64), (.3, .8), (.16, .85), (.16, .92), (.13, .92), (.13, .84), (.26, .78)],
    'gourd': [(0, 0), (.24, 0), (.36, .1), (.42, .26), (.36, .42), (.2, .54), (.2, .6), (.27, .7), (.25, .84), (.12, .94), (.1, 1), (.07, 1), (.08, .92)],
}


def smooth_profile(p, k=3):
    """Catmull-Rom resample so silhouettes read as thrown clay rather than facets"""
    out = []
    q = [p[0]] + p + [p[-1]]
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1], q[i], q[i + 1], q[i + 2]
        for j in range(k):
            t = j / k
            out.append(tuple(max(0, .5 * ((2 * b[n]) + (-a[n] + c[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (-a[n] + 3 * b[n] - 3 * c[n] + d[n]) * t ** 3)) for n in (0, 1)))
    out.append(p[-1])
    return out


POTS_HI = {k: smooth_profile(v) for k, v in POTS.items()}


def leaves(M, m_list, centre, radius, count, size, seed, squash=1.0, droop=.3):
    r = random.Random(seed)
    for _ in range(count):
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
        q = radius * (r.random() ** .4)
        c = Vector(centre) + Vector((d.x * q, d.y * q * squash, d.z * q))
        L = size * r.uniform(.7, 1.25)
        dirv = (d + Vector((r.uniform(-.7, .7), r.uniform(-.7, .4) - droop, r.uniform(-.7, .7)))).normalized()
        sd = dirv.orthogonal().normalized()
        sd = (Matrix.Rotation(r.uniform(0, 6.28), 3, dirv) @ sd)
        w = L * .32
        nrm = dirv.cross(sd) * L * .12
        a, b, t = c, c + dirv * L * .5, c + dirv * L
        m = r.choice(m_list)
        M.face(m, [a, b + sd * w + nrm, t, b], True)
        M.face(m, [a, b, t, b - sd * w + nrm], True)


def spline(pts, k=8):
    """smooth 3D path through the given points"""
    q = [Vector(pts[0])] + [Vector(p) for p in pts] + [Vector(pts[-1])]
    out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        for j in range(k):
            t = j / k
            out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [q[-1]]
