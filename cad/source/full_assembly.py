"""
NightRoot finished pod: every printed part plus every piece of bought hardware,
in its assembled position (pod frame: nose tip at Z=0, +Z up).
Exports:
  out_web/nightroot_pod.glb        one GLB, one named node per part, real colors
  out_web/explode.json             per-part explode offset (mm) for a scroll animation
"""
import os, sys, json, math
import cadquery as cq
from cadquery.occ_impl.exporters.assembly import exportGLTF
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nightroot as nr
from nightroot import cyl_z, box_at, rotz, polar

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out_web")
os.makedirs(OUT, exist_ok=True)

ZB = 101.0                                   # body / bulkhead bottom
BRG_Z = ZB + (nr.BRG_POCKET_H - 7.0)         # 608 pressed to pocket ceiling
NOSE_DZ = BRG_Z - (nr.NOSE_L + nr.BOSS_H)
FACE = ZB + nr.BULK_T                         # gearbox face (bulkhead top)
GB_L, CAN_L, CAN_D = 24.0, 22.7, 33.0         # JGB37-520, 1:90 (60 RPM)
REAR = FACE + GB_L + CAN_L
DECK = ZB + 58 + nr.DECK_LEGS                 # deck bottom
BLOCK0 = DECK + 4                             # block bottom (= deck top)
LID_TOP = BLOCK0 + 40 + nr.LID_T
CAP0 = ZB + nr.BODY_L - 10                    # cap plug bottom
PLATE_TOP = CAP0 + 16

# ---------------------------------------------------------------- hardware
def socket_screw(L):
    """M3 socket head cap screw, axis +Z, head on the bottom (z -3..0), shank 0..L."""
    head = cyl_z(5.5, 3.0, z0=-3.0)
    head = head.cut(cq.Workplane("XY").polygon(6, 2.5 / math.cos(math.radians(30))).extrude(1.6).translate((0, 0, -3.01)))
    return head.union(cyl_z(3.0, L))

def nut():
    """M3 hex nut, axis Z, z 0..2.4."""
    return (cq.Workplane("XY").polygon(6, 5.5 / math.cos(math.radians(30))).extrude(2.4)
            .cut(cyl_z(3.0, 3, z0=-0.3)))

def radial(wp, r_head_seat, z, ang, outward=True):
    """Place a Z-axis part on a radial line. Its local +Z points toward the axis."""
    w = wp.rotate((0, 0, 0), (0, 1, 0), -90)           # local +Z -> -X (pointing inward from +X side)
    w = w.translate((r_head_seat, 0, z))
    return rotz(w, ang)

def motor():
    gb = cyl_z(37, GB_L, z0=FACE)
    for k in range(6):                                  # 6 M3 face holes, 31 PCD
        x, y = polar(15.5, 30 + 60 * k)
        gb = gb.cut(cyl_z(2.6, 4, x, y, FACE - 0.01))
    boss = cyl_z(12, 6, z0=FACE - 6)
    shaft = cyl_z(6, 21, z0=FACE - 21).cut(box_at(-2.5 - 5, 0, FACE - 21 + 6, 10, 10, 12.01))  # D-flat 12 long
    can = cyl_z(CAN_D, CAN_L - 3, z0=FACE + GB_L)
    return gb.union(boss).union(shaft).union(can)

def motor_endcap():
    cap = cyl_z(CAN_D - 0.5, 3, z0=REAR - 3).union(cyl_z(7.5, 2.5, z0=REAR))
    return cap

def terminals():
    t = None
    for sx in (-1, 1):
        b = box_at(sx * 12.25, 0, REAR + 6.7 / 2 - 0.5, 0.6, 3.0, 6.7)
        t = b if t is None else t.union(b)
    return t

def bearing():
    r = cyl_z(22, 7, z0=BRG_Z).cut(cyl_z(8, 9, z0=BRG_Z - 1))
    for z in (BRG_Z - 0.01, BRG_Z + 7 - 0.4):          # shield recess rings
        r = r.cut(cyl_z(19, 0.41, z0=z).cut(cyl_z(12, 1, z0=z - 0.3)))
    return r

def probe():
    tip = LID_TOP - nr.PROBE_DEPTH
    steel = cyl_z(6, 50, z0=tip).union(cq.Workplane("XY").sphere(3).translate((0, 0, tip + 3)))
    return steel

def probe_lead():
    tip = LID_TOP - nr.PROBE_DEPTH
    return cyl_z(4.2, CAP0 + 6 - (tip + 50), z0=tip + 50)

def sweep_path(pts, d):
    path = cq.Workplane("XY").polyline(pts)
    prof = cq.Workplane(cq.Plane(origin=pts[0], xDir=(1, 0, 0) if abs(pts[1][2] - pts[0][2]) > 1e-6 else (0, 0, 1),
                                 normal=tuple(b - a for a, b in zip(pts[0], pts[1])))).circle(d / 2)
    return prof.sweep(path, transition="round")

def motor_wire(sx):
    y_hole = 26 * (1 if sx > 0 else -1)
    pts = [(sx * 12.25, 0, REAR + 5.5), (sx * 12.25, 0, REAR + 8), (0, y_hole * 0.98, DECK - 1),
           (0, y_hole * 0.98, CAP0 + 2), (nr.CABLE_R, 0, CAP0 + 4)]
    return sweep_path(pts, 1.6)

def cable():
    pts = [(nr.CABLE_R, 0, CAP0 + 2), (nr.CABLE_R, 0, PLATE_TOP - 1.5), (nr.CABLE_R + 8, 0, PLATE_TOP + 0.5),
           (nr.BODY_OD / 2 + 40, 0, PLATE_TOP + 0.5)]
    return sweep_path(pts, 7.0)

def sand():
    ix, iy = nr.BLK_X - 2 * nr.BLK_W - 0.4, nr.BLK_Y - 2 * nr.BLK_W - 0.4
    s = box_at(0, 0, BLOCK0 + 19, ix, iy, 37.5)
    return s.cut(cyl_z(nr.PROBE_D + 2.4 + 0.4, 50, z0=BLOCK0 - 1))

# ---------------------------------------------------------------- assembly table
# name: (shape, color rgb 0-1, explode offset mm [dx,dy,dz], label)
PETG_WHITE = (0.86, 0.84, 0.79); GOLD = (0.84, 0.68, 0.41); SLATE = (0.50, 0.61, 0.71)
STEEL = (0.78, 0.80, 0.83); ZINC = (0.70, 0.72, 0.74); BLACK = (0.08, 0.08, 0.09)
BRASS = (0.80, 0.62, 0.30); SAND = (0.78, 0.70, 0.54); RED = (0.75, 0.12, 0.10)
CABLE = (0.86, 0.80, 0.68); DARK = (0.17, 0.20, 0.25)

parts = []
def add(name, shape, color, off, label):
    parts.append((name, shape, color, off, label))

R = nr.INSERT_D / 2
add("auger_nose", nr.auger_nose().translate((0, 0, NOSE_DZ)), GOLD, [0, 0, -150], "Auger nose (printed)")
ss = radial(socket_screw(8), nr.SET_CBORE_FLOOR_R, NOSE_DZ + nr.SET_Z, nr.SET_ANGLE)
add("nose_set_screw", ss, BLACK, [-45, 0, -150], "M3 x 8 set screw")
add("nose_nut", radial(nut().translate((0, 0, -1.2)), (nr.NOSE_NUT_R0 + nr.NOSE_NUT_R1) / 2, NOSE_DZ + nr.SET_Z, nr.SET_ANGLE),
    STEEL, [-28, 0, -150], "M3 nut")
add("bearing_608zz", bearing(), STEEL, [0, 0, -95], "608ZZ ball bearing")
add("bulkhead", nr.bulkhead().translate((0, 0, ZB)), PETG_WHITE, [0, 0, -55], "Bulkhead (printed)")
for i, a in enumerate(nr.MOTOR_HOLE_ANGLES):
    x, y = polar(nr.MOTOR_PCD / 2, a)
    add(f"motor_screw_{i+1}", socket_screw(8).translate((x, y, ZB + nr.BULK_T - 5)), BLACK, [0, 0, -105], "M3 x 8 motor screw")
nut_r = R - nr.NUT_SLOT_EDGE - nr.NUT_T / 2
for i, a in enumerate(nr.BULK_SCREW_ANGLES):
    add(f"bulkhead_screw_{i+1}", radial(socket_screw(8), nr.BODY_OD / 2 - 1.5, ZB + nr.BULK_T / 2, a), BLACK,
        [*(v * 60 for v in polar(1, a)), -55], "M3 x 8 body screw")
    add(f"bulkhead_nut_{i+1}", radial(nut().translate((0, 0, -1.2)), nut_r, ZB + nr.BULK_T / 2, a), STEEL,
        [*(v * 22 for v in polar(1, a)), -55], "M3 nut")
add("motor", motor(), ZINC, [0, 0, 0], "JGB37-520 gearmotor, 12 V 60 RPM")
add("motor_endcap", motor_endcap(), BLACK, [0, 0, 0], "Motor end cap")
add("motor_terminals", terminals(), BRASS, [0, 0, 0], "Motor terminals")
add("wire_red", motor_wire(+1), RED, [0, 0, 0], "Motor wire (+)")
add("wire_black", motor_wire(-1), BLACK, [0, 0, 0], "Motor wire (-)")
add("rear_ring", nr.rear_ring().translate((0, 0, ZB + nr.BULK_T)), PETG_WHITE, [0, 0, 55], "Rear ring (printed)")
add("battery_block", nr.battery_block().translate((0, 0, ZB + 58)), SLATE, [0, 0, 100], "Battery block (printed)")
add("sand_fill", sand(), SAND, [0, 0, 100], "Sand fill (stands in for the battery's thermal mass)")
add("battery_lid", nr.battery_lid().translate((0, 0, LID_TOP - nr.LID_T)), SLATE, [0, 0, 140], "Battery lid (printed)")
add("temp_probe", probe(), STEEL, [0, 0, 175], "DS18B20 temperature probe")
add("probe_lead", probe_lead(), BLACK, [0, 0, 175], "Probe lead")
add("body", nr.body().translate((0, 0, ZB)), PETG_WHITE, [0, 0, 0], "Finned body (printed) - fade or slide away when exploding")
add("cap", nr.cap().translate((0, 0, CAP0)), PETG_WHITE, [0, 0, 215], "Cap with lifting loop (printed)")
for i, a in enumerate(nr.CAP_SCREW_ANGLES):
    add(f"cap_screw_{i+1}", radial(socket_screw(8), nr.BODY_OD / 2 - 1.5, CAP0 + 5, a), BLACK,
        [*(v * 60 for v in polar(1, a)), 215], "M3 x 8 cap screw")
    add(f"cap_nut_{i+1}", radial(nut().translate((0, 0, -1.2)), nut_r, CAP0 + 5, a), STEEL,
        [*(v * 22 for v in polar(1, a)), 215], "M3 nut")
for i, s in enumerate((-1, 1)):
    add(f"clamp_screw_{i+1}", socket_screw(8).rotate((0, 0, 0), (1, 0, 0), 180).translate((nr.CABLE_R, s * nr.CLAMP_OFF, PLATE_TOP + 6 - 3.5)),
        BLACK, [0, 0, 275], "M3 x 8 clamp screw")
    add(f"clamp_nut_{i+1}", nut().translate((nr.CABLE_R, s * nr.CLAMP_OFF, CAP0 + 10 + 0.6)), STEEL, [0, 0, 215], "M3 nut")
add("clamp_bar", nr.clamp_bar().translate((nr.CABLE_R, 0, PLATE_TOP)), DARK, [0, 0, 255], "Cable clamp bar (printed)")
add("tether_cable", cable(), CABLE, [0, 0, 240], "5-wire tether to the surface")

if __name__ == "__main__":
    assy = cq.Assembly(name="NightRoot_pod")
    meta = {}
    for name, shape, color, off, label in parts:
        assy.add(shape, name=name, color=cq.Color(*color))
        bb = shape.val().BoundingBox() if len(shape.solids().vals()) == 1 else cq.Compound.makeCompound(shape.solids().vals()).BoundingBox()
        meta[name] = {"label": label, "explode_mm": off, "color": color,
                      "center_mm": [round(bb.center.x, 1), round(bb.center.y, 1), round(bb.center.z, 1)]}
        print(name, len(shape.solids().vals()), flush=True)
    exportGLTF(assy, os.path.join(OUT, "nightroot_pod.glb"), binary=True, tolerance=0.08, angularTolerance=0.2)
    assy.save(os.path.join(OUT, "nightroot_pod_full.step"))
    json.dump({"units": "mm", "up_axis": "Z (nose tip at Z=0)", "parts": meta}, open(os.path.join(OUT, "explode.json"), "w"), indent=1)
    print("parts:", len(parts))
