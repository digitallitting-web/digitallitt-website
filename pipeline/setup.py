import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit


def init(work):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    kit.TEX = work + '/tex'
    kit.FONTS['brand'] = bpy.data.fonts.load(work + '/fonts/manrope-600.ttf')  # numbers cut from metal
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
