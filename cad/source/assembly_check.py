import sys, math, itertools
import cadquery as cq
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nightroot as nr
from nightroot import cyl_z, box_at, rotz, polar, radial_cyl

# ---- pod frame: nose tip Z0. Bulkhead bottom = body bottom = Z101.
ZB = 101.0
BRG_Z = ZB + (nr.BRG_POCKET_H - 7.0)          # bearing pressed to pocket ceiling
NOSE_DZ = BRG_Z - (nr.NOSE_L + nr.BOSS_H)     # nose slid up until boss touches race

parts = {
    "nose": nr.auger_nose().translate((0, 0, NOSE_DZ)),
    "bulkhead": nr.bulkhead().translate((0, 0, ZB)),
    "body": nr.body().translate((0, 0, ZB)),
    "ring": nr.rear_ring().translate((0, 0, ZB + nr.BULK_T)),
    "battery": nr.battery_block().translate((0, 0, ZB + 58)),
    "lid": nr.battery_lid().translate((0, 0, ZB + 58 + nr.DECK_LEGS + 4 + 40)),
    "cap": nr.cap().translate((0, 0, ZB + nr.BODY_L - 10)),
    "clamp": nr.clamp_bar().translate((nr.CABLE_R, 0, ZB + nr.BODY_L + 6)),
}
# ---- bought hardware (dummies)
GB_BOSS_D, GB_BOSS_H = 12.0, 6.0    # JGB37-520 family drawing: 12 x 6 boss
import os; GB_L = float(os.environ.get("GB_L", "26.5"))   # gearbox length: 24 for 1:90 (60-66 RPM), 26.5 for 1:131-270
face = ZB + nr.BULK_T
motor = (cyl_z(37, GB_L, z0=face).union(cyl_z(33, 22.7, z0=face + GB_L))
         .union(cyl_z(GB_BOSS_D, GB_BOSS_H, z0=face - GB_BOSS_H)))
shaft = cyl_z(6.0, 21.0, z0=face - 21.0).cut(box_at(-2.5 - 5, 0, face - 10, 10, 10, 30))
bearing = cyl_z(22, 7, z0=BRG_Z).cut(cyl_z(8, 9, z0=BRG_Z - 1))
inner_race = cyl_z(12, 7, z0=BRG_Z).cut(cyl_z(8, 9, z0=BRG_Z - 1))
# rear of motor: 7.5 x 3.25 bump + two terminal tabs (6.7 out, 24.5 apart)
rear = face + GB_L + 22.7
motor = motor.union(cyl_z(7.5, 3.25, z0=rear))
for sx in (-1, 1):
    motor = motor.union(box_at(sx * 12.25, 0, rear + 6.7 / 2, 1.0, 3.0, 6.7))
# DS18B20 6 x 50 probe, pushed to the bottom of its bore, plus 4 mm cable rising 8 mm
lid_top = ZB + 58 + nr.DECK_LEGS + 4 + 40 + nr.LID_T
probe = cyl_z(6.0, 50, z0=lid_top - nr.PROBE_DEPTH).union(cyl_z(4.0, 6, z0=lid_top - nr.PROBE_DEPTH + 50))
# 7 mm pod cable through the cap hole and under the clamp
cap_top = ZB + nr.BODY_L + 6
cable = cyl_z(7.0, 20, nr.CABLE_R, 0, cap_top - 20).union(
    cq.Workplane("YZ").circle(3.5).extrude(30).translate((nr.CABLE_R, 0, cap_top)))
hw = {"motor": motor, "shaft": shaft, "bearing": bearing, "probe": probe}

def vol(a, b):
    try:
        return a.intersect(b).val().Volume()
    except Exception:
        return 0.0

print("NOSE_DZ (nose lift so boss touches inner race) =", round(NOSE_DZ, 2))
print("\n== printed-part vs printed-part interference (mm^3) ==")
for (na, a), (nb, b) in itertools.combinations(parts.items(), 2):
    v = vol(a, b)
    if v > 0.01:
        print(f"  {na:9s} x {nb:9s}: {v:.2f}")
print("== printed vs hardware ==")
for na, a in parts.items():
    for nb, b in hw.items():
        if na == "nose" and nb == "shaft":
            continue
        v = vol(a, b)
        if v > 0.01:
            print(f"  {na:9s} x {nb:9s}: {v:.2f}")
v = vol(hw["motor"], bearing)
print("  gearbox boss x bearing:", round(v, 3))
print("  probe top Z", round(lid_top - nr.PROBE_DEPTH + 56, 1), " cap plate underside Z", ZB + nr.BODY_L,
      " probe tip Z", round(lid_top - nr.PROBE_DEPTH, 1), "(block Z", ZB + 58 + nr.DECK_LEGS + 4, "-", ZB + 58 + nr.DECK_LEGS + 44, ")")
print("  motor terminal tips Z", round(rear + 6.7 - ZB, 1), "(body frame)  deck underside", 58 + nr.DECK_LEGS)
cv = vol(parts["cap"], cable) + vol(parts["clamp"], cable)
print("  7 mm cable vs cap+clamp overlap (squeeze) mm^3:", round(cv, 1))

# ---- thrust path: boss must touch inner race, not outer race
boss_top = NOSE_DZ + nr.NOSE_L + nr.BOSS_H
print("\n== thrust path ==")
print("  boss top Z", round(boss_top, 2), " bearing bottom Z", round(BRG_Z, 2))
print("  boss r", nr.BOSS_ID/2, "-", nr.BOSS_OD/2, " inner race r 4-6, outer race r 9.5-11")
print("  nose top face to bulkhead bottom gap:", round(ZB - (NOSE_DZ + nr.NOSE_L), 2))

# ---- shaft engagement and set screw
shaft_tip = face - 21.0
nose_top = NOSE_DZ + nr.NOSE_L
print("\n== shaft ==")
print("  shaft in nose bore:", round(nose_top - shaft_tip, 2), "mm (bore", nr.BORE_DEPTH, ")")
sz = NOSE_DZ + nr.SET_Z
print("  set screw hole spans Z", round(sz - 1.5, 2), "-", round(sz + 1.5, 2),
      " shaft spans", round(shaft_tip, 2), "-", round(nose_top, 2))
tip_r = nr.SET_CBORE_FLOOR_R - nr.SCREW_L
print("  8 mm set screw tip reaches r =", tip_r, " (shaft flat at r 2.5, bore flat r",
      nr.DBORE_FLAT - nr.DBORE_D/2, ")")
print("  threads in nut: screw r", tip_r, "-", nr.SET_CBORE_FLOOR_R, " nut r", nr.NOSE_NUT_R0, "-", nr.NOSE_NUT_R1)
print("  gearbox boss bottom Z", face - GB_BOSS_H, " bearing top Z", BRG_Z + 7,
      " clearance", round(face - GB_BOSS_H - (BRG_Z + 7), 2), "-> max boss height",
      round(face - (BRG_Z + 7), 2))
# motor screws
print("  motor screw: M3x8, 5 mm of bulkhead under the head -> 3 mm into the 4 mm deep gearbox holes")

# ---- radial screws: under-head length needed for full nut engagement
print("\n== radial M3x8 joints ==")
R = nr.INSERT_D / 2
head_seat = nr.BODY_OD / 2 - 1.5
nut_far = R - nr.NUT_SLOT_EDGE - nr.NUT_T
print("  body->bulkhead/cap: head seat r", head_seat, " nut inner face r", nut_far,
      " needed", round(head_seat - nut_far, 2), "<= 8 ok" if head_seat - nut_far <= 8 else "TOO SHORT",
      "; tip at r", head_seat - 8, "(hole drilled to r26 / r23.3)")
print("  clamp: bar under head 2.5 + plate above nut", 6 - 3.4, "+ nut 2.4 =", 2.5 + 2.6 + 2.4)
print("  box lid: lid 2.5 + 2.0 + nut 2.4 =", 2.5 + 2 + 2.4)

# ---- stack heights inside body
print("\n== stack (body frame) ==")
D = nr.DECK_LEGS
for n, z0 in (("ring legs", nr.BULK_T), ("ring top", 58), ("deck", 58 + D), ("block top", 58 + D + 44),
              ("lid top", 58 + D + 46), ("cap plug bottom", nr.BODY_L - 10)):
    print(f"  {n:16s} Z{z0}")
print("  free play above lid:", nr.BODY_L - 10 - (58 + D + 46), "mm")

# ---- starter guide passes nose + fins
g = nr.starter_guide().translate((0, 0, 0))
pod_in_guide = parts["nose"].union(parts["body"]).translate((0, 0, -50))
print("\n== starter guide vs pod (nose 50 mm into sand) ==", round(vol(g, pod_in_guide), 3), "mm^3")

# assembly STEP
asm = cq.Assembly(name="NightRoot_pod")
colors = dict(nose="orange", bulkhead="gray", body="steelblue", ring="gray", battery="green",
              lid="green", cap="steelblue", clamp="gray")
for n, p in parts.items():
    asm.add(p, name=n, color=cq.Color(colors[n]))
for n, p in hw.items():
    asm.add(p, name="HW_" + n, color=cq.Color("black"))
asm.save("out/NightRoot_pod_assembly.step")
cq.exporters.export(cq.Workplane().add([p.val() for p in parts.values()]),
                    "out/_asm.stl")
print("saved assembly")
