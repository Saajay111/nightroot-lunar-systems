import sys, time, json
import cadquery as cq
import trimesh
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nightroot as nr

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out"); os.makedirs(OUT, exist_ok=True)
only = sys.argv[1:]
report = {}
for name, fn in nr.PARTS.items():
    if only and not any(o in name for o in only):
        continue
    t = time.time()
    wp = fn()
    solids = wp.solids().vals()
    shape = wp.val() if len(solids) == 1 else cq.Compound.makeCompound(solids)
    valid = shape.isValid()
    bb = shape.BoundingBox()
    cq.exporters.export(wp, f"{OUT}/{name}.step")
    cq.exporters.export(wp, f"{OUT}/{name}.stl", tolerance=0.02, angularTolerance=0.1)
    m = trimesh.load(f"{OUT}/{name}.stl")
    if not m.is_watertight:   # patch tessellation slivers at revolve poles
        m.merge_vertices(); m.update_faces(m.nondegenerate_faces())
        m.remove_unreferenced_vertices(); m.fill_holes(); m.fix_normals()
        m.export(f"{OUT}/{name}.stl")
    r = dict(solids=len(solids), valid=valid, watertight=bool(m.is_watertight),
             size=[round(bb.xlen, 2), round(bb.ylen, 2), round(bb.zlen, 2)],
             vol_cm3=round(shape.Volume() / 1000, 1), grams_PETG=round(shape.Volume() / 1000 * 1.27, 0),
             sec=round(time.time() - t, 1))
    report[name] = r
    print(name, r, flush=True)
json.dump(report, open(f"{OUT}/report.json", "w"), indent=1)
