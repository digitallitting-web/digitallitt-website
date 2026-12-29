import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit


def init(work):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    kit.TEX = work + '/out/tex'
    kit.FONTS['brand'] = bpy.data.fonts.load(work + '/fonts/space-grotesk-700.ttf')
    kit.FONTS['ui'] = bpy.data.fonts.load(work + '/fonts/manrope-600.ttf')
    kit.FONTS['serif'] = bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf')
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    return s


def camera(pos, target, fov):
    import math
    from mathutils import Vector
    c = bpy.data.objects.get('cam')
    if not c:
        d = bpy.data.cameras.new('cam')
        c = bpy.data.objects.new('cam', d)
        bpy.context.scene.collection.objects.link(c)
    c.data.sensor_fit = 'VERTICAL'
    c.data.angle = math.radians(fov)
    c.location = kit.P(*pos)
    c.rotation_euler = (Vector(kit.P(*target)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = c
    return c


def person(work, name, clip, t, x, z, ry, y=0):
    """import a character, freeze it at clip time t (0..1), place it"""
    import math
    from mathutils import Matrix
    before, ba = set(bpy.data.objects), set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=f'{work}/out/chars/{name}.glb')
    new = set(bpy.data.objects) - before
    A = [o for o in new if o.type == 'ARMATURE'][0]
    act = [a for a in set(bpy.data.actions) - ba if a.name.startswith(clip)][0]
    for tr in list(A.animation_data.nla_tracks):
        A.animation_data.nla_tracks.remove(tr)
    A.animation_data.action = act
    f0, f1 = act.frame_range
    f = f0 + (f1 - f0) * t
    bpy.context.scene.frame_set(int(f), subframe=f % 1)
    dg = bpy.context.evaluated_depsgraph_get()
    out = []
    for o in new:
        if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers):
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            b = bpy.data.objects.new('p_' + name, me)
            bpy.context.scene.collection.objects.link(b)
            b.matrix_world = Matrix.Translation(kit.P(x, y, z)) @ Matrix.Rotation(ry, 4, 'Z') @ o.matrix_world
            out.append(b)
    for o in new:
        bpy.data.objects.remove(o)
    return out
