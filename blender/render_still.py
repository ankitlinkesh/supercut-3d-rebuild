"""Render the hero still (transparent PNG) from the exported camera GLB.

  blender.exe -b --factory-startup -P blender/render_still.py -- <in.glb> <out.png> [samples]
"""
import math
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = argv[0], argv[1]
SAMPLES = int(argv[2]) if len(argv) > 2 else 96

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=SRC)

meshes = [o for o in scene.objects if o.type == "MESH"]


def finish(name, color, metal, rough, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    return m


# Same finish as the site: satin anodised body, dark coated glass, rubber grips.
BODY = finish("Body", (0.022, 0.022, 0.026), 0.85, 0.3)
GLASS = finish("Glass", (0.01, 0.009, 0.02), 0.3, 0.03, coat=1.0)
RUBBER = finish("Rubber", (0.01, 0.01, 0.012), 0.15, 0.7)
for o in meshes:
    n = o.name.lower()
    mat = GLASS if "glass" in n else RUBBER if ("strap" in n or "pad" in n or "handle_main" in n) else BODY
    o.data.materials.clear()
    o.data.materials.append(mat)
lo = Vector((min(v[i] for o in meshes for v in (o.matrix_world @ Vector(c) for c in o.bound_box)) for i in range(3)))
hi = Vector((max(v[i] for o in meshes for v in (o.matrix_world @ Vector(c) for c in o.bound_box)) for i in range(3)))
centre = (lo + hi) / 2
print("bounds", lo, hi)

# Studio: dark world, large soft key, lime rim, warm fill, reflective floor catcher
world = bpy.data.worlds.new("W")
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.012, 0.011, 0.016, 1)
bg.inputs[1].default_value = 1.0
scene.world = world


def area(name, loc, energy, size, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    ob = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(ob)
    ob.location = Vector(loc) + centre
    ob.rotation_euler = (centre - ob.location).to_track_quat("-Z", "Y").to_euler()


area("Key", (0.9, 0.6, 1.1), 260, 1.4, (1, 0.96, 0.9))
area("Rim", (-0.9, -0.5, 0.6), 90, 0.5, (0.85, 0.9, 1.0))
area("Fill", (0.4, 1.2, 0.1), 60, 1.6, (1, 0.8, 0.85))
area("Top", (0, 0, 1.4), 90, 2.0)

# glTF import: viewer is +Y in Blender after conversion; the lens points to -Y in Blender space.
cam_data = bpy.data.cameras.new("C")
cam_data.lens = 70
cam = bpy.data.objects.new("C", cam_data)
scene.collection.objects.link(cam)
cam.location = centre + Vector((1.45, -1.55, 0.45))
cam.rotation_euler = (centre + Vector((0.03, 0, -0.01)) - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam

try:
    scene.render.engine = "CYCLES"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.cycles.device = "CPU"
except (TypeError, AttributeError) as e:
    print("engine fallback", e)
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 1600, 1000
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
