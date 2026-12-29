"""Retarget Microsoft Rocketbox (MIT) motion clips on to Rocketbox avatars and export web-ready GLBs.

usage: python characters.py <rocketbox_repo> <out_dir> [only_name]
"""
import bpy, sys, os, glob, math
import numpy as np
from mathutils import Matrix, Quaternion, Vector

R, OUT = sys.argv[1].rstrip('/') + '/Assets/', sys.argv[2]
ONLY = sys.argv[3] if len(sys.argv) > 3 else None
XY, ST = 'all_animations_max_motextr_xy/', 'all_animations_max_motextr_static/'

# clip: (file, start, length_in_frames @30fps, step, loops_natively)
CLIPS = {
    'm_walk': (XY + 'm_walk_neutral', 1, 32, 1, True), 'f_walk': (XY + 'f_walk_neutral', 1, None, 1, True),
    'm_idle': (ST + 'm_idle_neutral_01', 1, 240, 3, False), 'f_idle': (ST + 'f_idle_neutral_01', 1, 240, 3, False),
    'm_talk': (ST + 'm_gestic_talk_neutral_01', 60, 270, 3, False), 'f_talk': (ST + 'f_gestic_talk_neutral_01', 60, 270, 3, False),
    'm_listen': (ST + 'm_gestic_listen_neutral_01', 30, 240, 3, False), 'f_listen': (ST + 'f_gestic_listen_neutral_01', 30, 240, 3, False),
    'f_present': (ST + 'f_gestic_presentation_left_01', 20, 240, 3, False),
    'm_phone': (ST + 'm_cell_phone_textmessage', 200, 270, 3, False), 'f_phone': (ST + 'f_cell_phone_textmessage', 200, 270, 3, False),
    'm_sit': (ST + 'm_sit_table_idle_neutral_01', 60, 270, 3, False),
}
CAST = {
    'owner': ('Adults/Male_Adult_08', ['m_walk', 'm_idle', 'm_talk', 'm_listen']),
    'strategist': ('Adults/Female_Adult_14', ['f_present', 'f_idle']),
    'director': ('Adults/Male_Adult_07', ['m_listen', 'm_idle']),
    'analyst': ('Professions/Business_Female_01', ['f_talk', 'f_listen']),
    'designer': ('Adults/Male_Adult_12', ['m_sit']),
    'customer_a': ('Adults/Female_Adult_05', ['f_phone', 'f_walk']),
    'customer_b': ('Adults/Male_Adult_14', ['m_walk', 'm_phone']),
    'customer_c': ('Adults/Female_Adult_08', ['f_walk', 'f_phone']),
}


def tex(mat, folder, part, prefix):
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], out.inputs[0])
    b.inputs['Metallic'].default_value = 0
    b.inputs['Roughness'].default_value = .62 if part == 'body' else .5

    def img(kind, size, noncolor=False):
        p = f'{folder}/{prefix}_{part}_{kind}.tga'
        if not os.path.exists(p):
            return None
        im = bpy.data.images.load(p)
        im.scale(size, size)
        q = f'{TMP}/{prefix}_{part}_{kind}.png'
        im.file_format = 'PNG'
        im.filepath_raw = q
        im.save()
        im = bpy.data.images.load(q)
        im.colorspace_settings.name = 'Non-Color' if noncolor else 'sRGB'
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = im
        return n
    c = img('color', 1024)
    if c:
        nt.links.new(c.outputs[0], b.inputs['Base Color'])
        if part == 'opacity':
            nt.links.new(c.outputs[1], b.inputs['Alpha'])
            mat.surface_render_method = 'BLENDED'
    n = img('normal', 512, True) if part != 'opacity' else None
    if n:
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = .8
        nt.links.new(n.outputs[0], nm.inputs['Color'])
        nt.links.new(nm.outputs[0], b.inputs['Normal'])


def sample(name):
    """world-space rotations per bone + pelvis position for every sampled frame"""
    f, start, length, step, loop = CLIPS[name]
    old, oa = set(bpy.data.objects), set(bpy.data.actions)
    bpy.ops.wm.fbx_import(filepath=R + 'Animations/' + f + '.max.fbx')
    new = set(bpy.data.objects) - old
    B = [o for o in new if o.type == 'ARMATURE'][0]
    act = list(set(bpy.data.actions) - oa)[0]
    end = int(act.frame_range[1])
    length = length or end - start
    frames = list(range(start, start + length + 1, step))
    blend = 0 if loop else 36 // step
    extra = [frames[-1] + step * (i + 1) for i in range(blend)]
    rec = []
    for fr in frames + extra:
        bpy.context.scene.frame_set(min(fr, end))
        w = B.matrix_world.to_quaternion()
        rec.append(({p.name: w @ p.matrix.to_quaternion() for p in B.pose.bones},
                    (B.matrix_world @ B.pose.bones['Bip01 Pelvis'].matrix).translation.copy()))
    travel = 0
    if loop:
        travel = -(rec[-1][1].y - rec[0][1].y)
        for i, r in enumerate(rec):
            r[1].y += travel * i / (len(rec) - 1)
    n = len(frames)
    # cross-fade the tail on to the head so the loop is seamless
    for i in range(blend):
        t = (i + 1) / blend
        t = t * t * (3 - 2 * t)
        a, b = rec[n - blend + i], rec[i]
        k = n - blend + i
        rec[k] = ({q: a[0][q].slerp(b[0][q], t) for q in a[0]}, a[1].lerp(b[1], t))
    rec = rec[blend:n] if blend else rec[:n]
    if blend:
        rec.append(rec[0])
    for o in new:
        bpy.data.objects.remove(o)
    return rec, step, travel


def build(name):
    path, clips = CAST[name]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    n = os.path.basename(path)
    folder = R + 'Avatars/' + path
    bpy.ops.wm.fbx_import(filepath=f'{folder}/Export/{n}.fbx')
    A = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    mesh = [o for o in bpy.data.objects if o.type == 'MESH'][0]
    for o in list(bpy.data.objects):
        if o.type == 'EMPTY':
            bpy.data.objects.remove(o)
    prefix = os.path.basename(glob.glob(folder + '/Textures/*body_color.tga')[0]).split('_')[0]
    for m in mesh.data.materials:
        tex(m, folder + '/Textures', m.name.split('_')[-1].split('.')[0], prefix)
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    Aw = A.matrix_world.copy()
    Aq = Aw.to_quaternion().inverted()
    Ainv = Aw.inverted()
    head = A.data.bones['Bip01 Head']
    skip = {b.name for b in head.children_recursive}
    order = [b for b in A.data.bones if b.name not in skip]
    for p in A.pose.bones:
        p.rotation_mode = 'QUATERNION'
    A.animation_data_create()
    meta = {}
    for clip in clips:
        rec, step, travel = sample(clip)
        act = bpy.data.actions.new(clip.split('_')[1])
        act.use_fake_user = True
        A.animation_data.action = act
        prev = {}
        ref = A.data.bones['Bip01 Pelvis'].matrix_local
        for i, (rot, pel) in enumerate(rec):
            G = {}
            f = 1 + i * step
            for b in order:
                src = rot.get(b.name)
                rest = (b.parent.matrix_local.inverted() @ b.matrix_local if b.parent else b.matrix_local).to_quaternion()
                pg = G[b.parent.name] if b.parent else Quaternion()
                g = Aq @ src if src else pg @ rest
                G[b.name] = g
                q = (pg @ rest).inverted() @ g
                if b.name in prev and prev[b.name].dot(q) < 0:
                    q.negate()
                prev[b.name] = q
                p = A.pose.bones[b.name]
                p.rotation_quaternion = q
                p.keyframe_insert('rotation_quaternion', frame=f)
                if not b.parent:
                    p.location = ref.inverted() @ (Ainv @ pel)
                    p.keyframe_insert('location', frame=f)
        tr = A.animation_data.nla_tracks.new()
        tr.name = act.name
        st = tr.strips.new(act.name, 1, act)
        tr.mute = True
        A.animation_data.action = None
        meta[act.name] = travel
    for tr in A.animation_data.nla_tracks:
        tr.mute = False
    print('OK', name, 'travel', {k: round(v, 4) for k, v in meta.items()}, len(mesh.data.vertices))
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb', export_format='GLB', export_animation_mode='NLA_TRACKS',
                              export_force_sampling=True, export_frame_step=1, export_optimize_animation_size=True,
                              export_skins=True, export_image_format='AUTO', export_yup=True, export_morph=False,
                              export_def_bones=False, export_anim_slide_to_zero=True)


TMP = OUT + '/_tex'
os.makedirs(TMP, exist_ok=True)
for k in CAST:
    if ONLY in (None, k):
        build(k)
