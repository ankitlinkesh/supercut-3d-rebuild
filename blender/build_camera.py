"""Build a stylised cinema camera rig and export it as an optimised GLB.

Run headless:
  blender.exe -b --factory-startup -P blender/build_camera.py -- <out.glb> [preview.png]

Blender is Z-up; the lens points along -Y, which glTF export turns into +Z
(towards a three.js viewer). Named nodes (Lens, FocusRing, Screen, MatteBox,
Handle, Body, RecButton) are used by the site for hotspots and animation.
"""
import math
import sys

import bmesh
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "camera.glb"
PREVIEW = argv[1] if len(argv) > 1 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ---------- materials ----------
def mat(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0, alpha=1.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    if coat:
        p.inputs["Coat Weight"].default_value = coat
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = strength
    if alpha < 1:
        p.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
    return m


M = {
    "body": mat("Anodised", (0.018, 0.018, 0.021), metal=0.85, rough=0.38),
    "satin": mat("SatinMetal", (0.05, 0.05, 0.056), metal=1.0, rough=0.25),
    "rubber": mat("Rubber", (0.012, 0.012, 0.012), rough=0.85),
    "steel": mat("Steel", (0.62, 0.62, 0.64), metal=1.0, rough=0.18),
    "lime": mat("LimeAccent", (0.52, 0.69, 0.01), metal=0.3, rough=0.35),
    "coral": mat("CoralAccent", (0.95, 0.07, 0.15), rough=0.3, emit=(1, 0.05, 0.12), strength=2.0),
    "glass": mat("LensGlass", (0.06, 0.05, 0.12), metal=0.6, rough=0.02, coat=1.0),
    "screen": mat("Screen", (0.0, 0.0, 0.0), rough=0.15, emit=(0.18, 0.2, 0.32), strength=1.4),
    "label": mat("Engrave", (0.85, 0.85, 0.82), rough=0.6),
}


def link(ob, parent=None, material=None):
    if material:
        ob.data.materials.clear()
        ob.data.materials.append(material)
    if parent:
        ob.parent = parent
    return ob


def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=md.name)


def box(name, size, loc, bevel=0.004, segs=3, material=None, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        md = ob.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = segs
        md.limit_method = "ANGLE"
        md.harden_normals = True
        apply_mods(ob)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    return link(ob, parent, material)


def ring(name, r_out, r_in, depth, y, material, parent, verts=96, bevel=0.0015):
    """Hollow ring along the Y axis centred at y."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r_out, depth=depth,
                                        location=(0, y, 0), rotation=(math.radians(90), 0, 0))
    ob = bpy.context.active_object
    ob.name = name
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    caps = [f for f in bm.faces if len(f.verts) > 4]
    bmesh.ops.inset_region(bm, faces=caps, thickness=r_out - r_in, use_even_offset=True)
    inner = [f for f in bm.faces if len(f.verts) > 4]
    bmesh.ops.delete(bm, geom=inner, context="FACES")
    # bridge the two inner loops into a bore
    edges = [e for e in bm.edges if e.is_boundary]
    bmesh.ops.bridge_loops(bm, edges=edges)
    bm.to_mesh(ob.data)
    bm.free()
    if bevel:
        md = ob.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = 2
        md.limit_method = "ANGLE"
        apply_mods(ob)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
    return link(ob, parent, material)


def cyl(name, r, depth, loc, rot=(0, 0, 0), material=None, parent=None, verts=48, bevel=0.0015):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    if bevel:
        md = ob.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = 2
        md.limit_method = "ANGLE"
        apply_mods(ob)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
    return link(ob, parent, material)


def empty(name, parent=None, loc=(0, 0, 0)):
    ob = bpy.data.objects.new(name, None)
    scene.collection.objects.link(ob)
    ob.location = loc
    if parent:
        ob.parent = parent
    return ob


root = empty("SupercutCamera")

# ---------- body ----------
body = empty("Body", root)
box("BodyShell", (0.13, 0.19, 0.14), (0, 0, 0), bevel=0.012, segs=4, material=M["body"], parent=body)
# side panel inlay and vent slats
box("SidePanel", (0.004, 0.15, 0.1), (0.066, 0.005, 0.0), bevel=0.003, material=M["satin"], parent=body)
for i in range(9):
    box(f"Vent{i}", (0.006, 0.0035, 0.07), (-0.066, -0.045 + i * 0.011, 0.005), bevel=0.0012, segs=2,
        material=M["rubber"], parent=body)
# top plate + front plate
box("TopPlate", (0.11, 0.16, 0.008), (0, 0.005, 0.074), bevel=0.003, material=M["satin"], parent=body)
box("FrontPlate", (0.118, 0.01, 0.128), (0, -0.099, 0), bevel=0.004, material=M["satin"], parent=body)
# battery
box("Battery", (0.1, 0.06, 0.1), (0, 0.125, -0.005), bevel=0.008, segs=3, material=M["rubber"], parent=body)
box("BatteryBand", (0.102, 0.012, 0.02), (0, 0.125, 0.03), bevel=0.003, material=M["lime"], parent=body)
# buttons
rec = cyl("RecButton", 0.009, 0.006, (0.069, 0.06, 0.04), rot=(0, math.radians(90), 0), material=M["coral"], parent=body)
for i in range(3):
    cyl(f"Button{i}", 0.006, 0.005, (0.069, 0.035 - i * 0.018, 0.04), rot=(0, math.radians(90), 0),
        material=M["steel"], parent=body)
cyl("Dial", 0.016, 0.01, (0.07, 0.04, -0.03), rot=(0, math.radians(90), 0), material=M["satin"], parent=body, verts=40)
# baseplate + rods
box("Baseplate", (0.12, 0.26, 0.018), (0, 0.0, -0.083), bevel=0.004, material=M["satin"], parent=body)
for x in (-0.03, 0.03):
    cyl(f"Rod{x:+.2f}", 0.0075, 0.36, (x, -0.11, -0.1), rot=(math.radians(90), 0, 0), material=M["steel"], parent=body)

# ---------- lens ----------
lens = empty("Lens", root, (0, 0, 0))
ring("Mount", 0.046, 0.034, 0.02, -0.112, M["steel"], lens)
ring("LensBarrelA", 0.044, 0.032, 0.05, -0.145, M["body"], lens)
focus = empty("FocusRing", lens)
ring("FocusGrip", 0.05, 0.04, 0.045, -0.192, M["rubber"], focus)
# knurling: 72 ridges around the lens axis, built in one bmesh
from mathutils import Matrix
bm = bmesh.new()
for i in range(72):
    m = (Matrix.Rotation(math.radians(i * 5), 4, "Y") @ Matrix.Translation((0, 0, 0.0505))
         @ Matrix.Diagonal((0.0028, 0.04, 0.003, 1)))
    bmesh.ops.create_cube(bm, size=1, matrix=m)
me = bpy.data.meshes.new("Knurl")
bm.to_mesh(me)
bm.free()
ridge = bpy.data.objects.new("Knurl", me)
scene.collection.objects.link(ridge)
ridge.location = (0, -0.192, 0)
link(ridge, focus, M["rubber"])
ring("FocusMark", 0.0505, 0.048, 0.006, -0.172, M["lime"], lens)
ring("LensBarrelB", 0.047, 0.035, 0.04, -0.235, M["body"], lens)
ring("IrisRing", 0.052, 0.04, 0.02, -0.262, M["satin"], lens)
ring("FrontBarrel", 0.058, 0.046, 0.045, -0.292, M["body"], lens)
ring("FrontLip", 0.06, 0.05, 0.008, -0.318, M["steel"], lens)
# front glass: flattened sphere cap
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.05, location=(0, -0.3, 0))
glass = bpy.context.active_object
glass.name = "FrontElement"
glass.scale = (1, 0.32, 1)
bpy.ops.object.transform_apply(scale=True)
bpy.ops.object.shade_smooth()
link(glass, lens, M["glass"])
ring("InnerBaffle", 0.046, 0.03, 0.01, -0.285, M["rubber"], lens)

# ---------- matte box ----------
matte = empty("MatteBox", root)
ring("MatteAdapter", 0.068, 0.058, 0.026, -0.334, M["rubber"], matte)
# open rectangular frame (four bars) with a tinted filter inside
for name, size, loc in (("MatteBarTop", (0.17, 0.05, 0.008), (0, -0.375, 0.0585)),
                        ("MatteBarBottom", (0.17, 0.05, 0.008), (0, -0.375, -0.0585)),
                        ("MatteBarLeft", (0.008, 0.05, 0.125), (-0.081, -0.375, 0)),
                        ("MatteBarRight", (0.008, 0.05, 0.125), (0.081, -0.375, 0))):
    box(name, size, loc, bevel=0.002, material=M["body"], parent=matte)
box("MatteFilterTray", (0.172, 0.006, 0.006), (0, -0.36, 0.066), bevel=0.0015, material=M["lime"], parent=matte)
flag = box("TopFlag", (0.165, 0.06, 0.003), (0, -0.425, 0.068), bevel=0.0012, material=M["satin"], parent=matte)
flag.rotation_euler = (math.radians(8), 0, 0)


# ---------- top handle ----------
handle = empty("Handle", root)
curve = bpy.data.curves.new("HandleCurve", "CURVE")
curve.dimensions = "3D"
curve.bevel_depth = 0.009
curve.bevel_resolution = 6
sp = curve.splines.new("BEZIER")
pts = [(0, 0.08, 0.08), (0, 0.04, 0.125), (0, -0.06, 0.125), (0, -0.1, 0.085)]
sp.bezier_points.add(len(pts) - 1)
for bp, co in zip(sp.bezier_points, pts):
    bp.co = co
    bp.handle_left_type = bp.handle_right_type = "AUTO"
hob = bpy.data.objects.new("HandleTube", curve)
scene.collection.objects.link(hob)
bpy.context.view_layer.objects.active = hob
hob.select_set(True)
bpy.ops.object.convert(target="MESH")
bpy.ops.object.shade_smooth()
link(hob, handle, M["rubber"])
box("HandleFootA", (0.03, 0.03, 0.012), (0, 0.08, 0.082), bevel=0.003, material=M["satin"], parent=handle)
box("HandleFootB", (0.03, 0.03, 0.012), (0, -0.1, 0.085), bevel=0.003, material=M["satin"], parent=handle)

# ---------- monitor on arm ----------
monitor = empty("Monitor", root)
cyl("ArmPost", 0.006, 0.05, (-0.04, -0.035, 0.1), material=M["steel"], parent=monitor)
cyl("ArmBar", 0.006, 0.07, (-0.07, -0.035, 0.125), rot=(0, math.radians(90), 0), material=M["steel"], parent=monitor)
cyl("ArmKnob", 0.011, 0.012, (-0.04, -0.035, 0.125), rot=(0, math.radians(90), 0), material=M["lime"], parent=monitor)
box("MonitorBody", (0.016, 0.135, 0.088), (-0.112, -0.035, 0.14), bevel=0.005, material=M["body"], parent=monitor)
# screen on the outer face (-X), UVs 0-1 for a video texture
bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.1205, -0.035, 0.14), rotation=(math.radians(90), 0, math.radians(-90)))
screen = bpy.context.active_object
screen.name = "Screen"
screen.scale = (0.12, 0.074, 1)
bpy.ops.object.transform_apply(scale=True, rotation=False)
link(screen, monitor, M["screen"])
box("Sunhood", (0.035, 0.14, 0.004), (-0.13, -0.035, 0.186), bevel=0.0015, material=M["rubber"], parent=monitor)

# ---------- export ----------
for ob in scene.objects:
    if ob.type == "MESH":
        me = ob.data
        print(f"{ob.name:16s} {len(me.polygons):6d} faces")
tri = sum(len(o.data.polygons) for o in scene.objects if o.type == "MESH")
print("TOTAL faces", tri)

bpy.ops.export_scene.gltf(
    filepath=OUT, export_format="GLB", use_selection=False, export_apply=True,
    export_yup=True, export_materials="EXPORT", export_cameras=False, export_lights=False,
)
print("EXPORTED", OUT)

if PREVIEW:
    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 70
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    scene.collection.objects.link(cam)
    cam.location = (0.75, -0.95, 0.35)
    direction = Vector((0, -0.1, 0.02)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam
    world = bpy.data.worlds.new("W")
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (0.02, 0.018, 0.03, 1)
    bg.inputs[1].default_value = 0.4
    scene.world = world
    for name, loc, energy, size in (("Key", (1.2, -0.6, 1.2), 160, 1.2), ("Rim", (-1.0, 0.8, 0.8), 120, 0.6),
                                    ("Fill", (-0.6, -1.2, 0.2), 40, 1.5)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = size
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    try:
        scene.render.engine = "BLENDER_EEVEE"
    except TypeError as e:
        print("engine options:", e)
    scene.render.resolution_x, scene.render.resolution_y = 1200, 800
    for i, loc in enumerate(((0.75, -0.95, 0.35), (-0.8, -0.9, 0.3))):
        cam.location = loc
        cam.rotation_euler = (Vector((0, -0.12, 0.03)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = PREVIEW.replace(".png", f"_{i}.png")
        bpy.ops.render.render(write_still=True)
    print("PREVIEW", PREVIEW)
