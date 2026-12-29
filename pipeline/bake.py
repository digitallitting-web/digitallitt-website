"""Bakes the street and office lighting and exports street.glb + lightmaps.
usage: python bake.py <work_dir> [samples] [size]"""
import bpy, sys, os, ctypes, time, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import setup, street, kit

W = sys.argv[1]
SPP = int(sys.argv[2]) if len(sys.argv) > 2 else 128
SIZE = int(sys.argv[3]) if len(sys.argv) > 3 else 2048
OUT = W + '/out'
s = setup.init(W)
O, L = street.assemble()


def oidn(img):
    """denoise a float32 HxWx3 lightmap with the OIDN build that ships inside bpy"""
    base = [p for p in sys.path if os.path.exists(p + '/bpy/lib/libOpenImageDenoise.so.2')][0] + '/bpy/lib/'
    d = ctypes.CDLL(base + 'libOpenImageDenoise.so.2')
    d.oidnNewDevice.restype = d.oidnNewFilter.restype = ctypes.c_void_p
    dev = ctypes.c_void_p(d.oidnNewDevice(0))
    d.oidnCommitDevice(dev)
    h, w, _ = img.shape
    src = np.ascontiguousarray(img, 'float32')
    dst = np.zeros_like(src)
    f = ctypes.c_void_p(d.oidnNewFilter(dev, b'RT'))
    for n, a in ((b'color', src), (b'output', dst)):
        d.oidnSetSharedFilterImage(f, n, a.ctypes.data_as(ctypes.c_void_p), 3, ctypes.c_size_t(w), ctypes.c_size_t(h), ctypes.c_size_t(0), ctypes.c_size_t(0), ctypes.c_size_t(0))
    d.oidnSetFilterBool(f, b'hdr', ctypes.c_bool(True))
    d.oidnCommitFilter(f)
    d.oidnExecuteFilter(f)
    msg = ctypes.c_char_p()
    if d.oidnGetDeviceError(dev, ctypes.byref(msg)):
        print('OIDN', msg.value)
        return img
    return dst


def select(*objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def unwrap(names, joined):
    """smart-project each part, equalise texel density with a per-part weight, join, pack"""
    objs = []
    for n, k in names:
        o = O[n]
        uv = o.data.uv_layers.new(name='Light')
        o.data.uv_layers.active = uv
        select(o)
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, area_weight=0, correct_aspect=False, scale_to_bounds=False)
        bpy.ops.object.mode_set(mode='OBJECT')
        me = o.data
        uv = me.uv_layers['Light']
        co = np.zeros(len(me.loops) * 2)
        uv.data.foreach_get('uv', co)
        co = co.reshape(-1, 2)
        ua = 0
        for p in me.polygons:
            q = co[list(p.loop_indices)]
            ua += abs(np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1])) / 2
        wa = sum(p.area for p in me.polygons)
        co *= math.sqrt(wa / ua) * k * .01
        uv.data.foreach_set('uv', co.reshape(-1))
        objs.append(o)
        print('unwrap', n, len(me.polygons), round(wa))
    select(*objs)
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = joined
    o.data.uv_layers.active = o.data.uv_layers['Light']
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0011, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    return o


def bake_map(o, name):
    t = time.time()
    img = bpy.data.images.new(name, SIZE, SIZE, float_buffer=True, is_data=True)
    for m in o.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage')
        n.name = 'BAKE'
        n.image = img
        m.node_tree.nodes.active = n
        n.select = True
    select(o)
    s.cycles.samples = SPP
    s.cycles.use_denoising = False
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=6, margin_type='EXTEND', use_clear=True, target='IMAGE_TEXTURES')
    a = np.zeros(SIZE * SIZE * 4, 'float32')
    img.pixels.foreach_get(a)
    a = a.reshape(SIZE, SIZE, 4)[::-1, :, :3].copy()
    for m in o.data.materials:
        m.node_tree.nodes.remove(m.node_tree.nodes['BAKE'])
    raw = a.copy()
    a = np.clip(a, 0, 60)
    a = oidn(a)
    np.save(f'{OUT}/lm_{name}.npy', a.astype('float16'))
    print('BAKED', name, round(time.time() - t), 's  p50/p95/p99.5', np.percentile(a.max(2), [50, 95, 99.5]).round(3))


def bake_verts(names):
    for n in names:
        o = O[n]
        at = o.data.color_attributes.new('Light', 'FLOAT_COLOR', 'POINT')
        o.data.color_attributes.active_color = at
        select(o)
        s.cycles.samples = max(64, SPP // 2)
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
        c = np.zeros(len(o.data.vertices) * 4, 'float32')
        at.data.foreach_get('color', c)
        c = c.reshape(-1, 4)
        c[:, :3] = np.clip(c[:, :3] / 4, 0, 1)      # runtime multiplies by 4
        c[:, 3] = 1
        at.data.foreach_set('color', c.reshape(-1))
        print('VERT', n, len(o.data.vertices), c[:, :3].mean().round(4) * 4)


t0 = time.time()
st = unwrap([('arch_ground', 1.0), ('arch_shop', 1.0), ('arch_agency', .7), ('arch_neighbours', .24)], 'street')
of = unwrap([('office_shell', 1.0)], 'office')
print('UV', round(time.time() - t0))
for g in ('glass_shop', 'glass_agency', 'glass_neighbours', 'door_l', 'door_r'):
    O[g].hide_render = True
street.state(L, False)
bake_verts(['detail_shop', 'detail_street', 'detail_office', 'sign_before'])
bake_map(st, 'street_a')
if not (os.environ.get('SKIP_OFFICE') and os.path.exists(OUT + '/lm_office.npy')):      # the office rarely changes
    bake_map(of, 'office')
street.state(L, True)
bake_map(st, 'street_b')

for o in bpy.data.objects:
    o.hide_render = False
select(*[o for o in bpy.data.objects if o.type == 'MESH'])
bpy.ops.export_scene.gltf(filepath=OUT + '/street_raw.glb', export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=False, export_image_format='AUTO')
print('ALL', round(time.time() - t0))
