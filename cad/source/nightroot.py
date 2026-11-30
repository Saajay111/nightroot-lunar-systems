"""
NightRoot - parametric CAD for every printed part (CadQuery 2.x).
All dimensions in mm. Change a number below and re-run to regenerate STEP + STL.

Coordinate conventions
  Pod axis = Z.  Angles are measured from +X toward +Y, seen from above.
  Each part is modeled in its own local frame (stated in its function);
  assembly() places them in the pod frame (nose tip = Z0).
"""
import math
import cadquery as cq

# ---------------------------------------------------------------- fits / hardware
SLIDE = 0.2          # per side, sliding fit
M3_CLR = 3.4         # M3 clearance hole
M3_CBORE = 6.5       # counterbore for M3 head
NUT_AF = 5.7         # nut trap across flats
NUT_T = 2.6          # nut trap thickness
NUT_AC = NUT_AF / math.cos(math.radians(30))  # across corners (hex)
SCREW_L = 8.0        # every joint is designed for the M3 x 8 screws on the BOM

BRG_POCKET_D, BRG_POCKET_H = 22.1, 7.2   # 608: 22 x 7, ID 8
DBORE_D, DBORE_FLAT = 6.2, 5.7           # motor D-shaft bore

# ---------------------------------------------------------------- pod dimensions
BODY_OD, BODY_ID, BODY_L = 75.0, 69.0, 134.0   # Rev C: +4 (2 for thicker bulkhead, 2 for motor terminal room)
INSERT_D = BODY_ID - 2 * SLIDE           # 68.6: bulkhead, ring, deck, cap plug
BULK_T = 14.0        # Rev C: 12 -> 14 so the GM37's 12 x 6 mm boss clears the 608 inner race

NOSE_CORE_D = 30.0
NOSE_TIP_R = 2.0
NOSE_L = 100.0
FLIGHT_OD = 76.0
FLIGHT_PITCH = 40.0
FLIGHT_Z0, FLIGHT_Z1 = 10.0, 90.0
FLIGHT_START_D = 34.0                    # first half turn grows 34 -> 76
FLIGHT_T_ROOT, FLIGHT_T_EDGE = 3.0, 2.0
BOSS_OD, BOSS_ID, BOSS_H = 11.0, 6.5, 1.0
BORE_DEPTH = 13.0
# FIX: set screw moved from Z94 to Z96 (centre of the 8 mm of shaft that is
# actually inside the nose) and counterbore deepened to r10 so an 8 mm screw
# reaches past the D-flat.  See README.
SET_Z = 97.0
SET_ANGLE = 180.0                        # opposite the flight end, clear of flights
SET_CBORE_FLOOR_R = 10.0
NOSE_NUT_R0, NOSE_NUT_R1 = 5.6, 8.2

MOTOR_PCD = 31.0                         # placeholder - measure gearbox face
MOTOR_HOLE_ANGLES = (30.0, 150.0, 270.0)   # 3 of the GM37's 6 x M3 on 31 PCD
BULK_SCREW_ANGLES = (0.0, 120.0, 240.0)
CAP_SCREW_ANGLES = (60.0, 180.0, 300.0)
LEG_ANGLES = (60.0, 180.0, 300.0)
FIN_ANGLES = (45.0, 135.0, 225.0, 315.0)

# radial nut slot rule (bulkhead + cap): outer face 2.5 mm in from the part edge
NUT_SLOT_EDGE = 2.5


# ================================================================ helpers
def polar(r, ang_deg):
    a = math.radians(ang_deg)
    return (r * math.cos(a), r * math.sin(a))


def box_at(cx, cy, cz, sx, sy, sz):
    return cq.Workplane("XY").box(sx, sy, sz).translate((cx, cy, cz))


def cyl_z(d, h, x=0, y=0, z0=0):
    return cq.Workplane("XY").circle(d / 2).extrude(h).translate((x, y, z0))


def radial_cyl(d, r0, r1, z, ang):
    """Cylinder along a radial line from radius r0 to r1 at height z."""
    L = r1 - r0
    c = (cq.Workplane("YZ").circle(d / 2).extrude(L)
         .translate((r0, 0, z)))
    return c.rotate((0, 0, 0), (0, 0, 1), ang)


def rotz(wp, ang):
    return wp.rotate((0, 0, 0), (0, 0, 1), ang)


def radial_nut_slot(r_outer_edge, z_center, z_open, ang):
    """Rectangular nut slot for a radial M3 screw.
    Slot is NUT_T thick radially, NUT_AF wide tangentially, open at z_open
    (top or bottom face) and running to past the screw centre by half the
    nut's corner-to-corner size."""
    r1 = r_outer_edge - NUT_SLOT_EDGE
    r0 = r1 - NUT_T
    if z_open > z_center:
        zlo, zhi = z_center - NUT_AC / 2 - 0.1, z_open + 1
    else:
        zlo, zhi = z_open - 1, z_center + NUT_AC / 2 + 0.1
    s = box_at((r0 + r1) / 2, 0, (zlo + zhi) / 2, NUT_T, NUT_AF, zhi - zlo)
    return rotz(s, ang)


# ================================================================ Part 1 nose
def auger_nose():
    """Local frame: tip at Z0, top face Z100, thrust boss Z100-101."""
    r_core = NOSE_CORE_D / 2
    # cone tip: 2 mm radius ball + frustum to the 30 mm core at Z30
    cone = (cq.Workplane("XZ")
            .polyline([(0, NOSE_TIP_R), (NOSE_TIP_R, NOSE_TIP_R),
                       (r_core, 30.0), (0, 30.0)]).close()
            .revolve(360, (0, 0, 0), (0, 1, 0)))
    ball = cq.Workplane("XY").sphere(NOSE_TIP_R).translate((0, 0, NOSE_TIP_R))
    core = cyl_z(NOSE_CORE_D, NOSE_L - 30.0, z0=30.0)
    nose = core.union(cone).union(ball)

    # helical flight: trapezoid swept along a right-hand helix
    r_out = FLIGHT_OD / 2
    r_in = 4.0                       # buried inside the cone/core
    r_root = r_core                  # taper starts at the core surface
    h = FLIGHT_Z1 - FLIGHT_Z0
    helix = cq.Wire.makeHelix(pitch=FLIGHT_PITCH, height=h, radius=r_in)
    prof = (cq.Workplane("XZ")
            .polyline([(r_in, 0), (r_out, 0), (r_out, FLIGHT_T_EDGE),
                       (r_root, FLIGHT_T_ROOT), (r_in, FLIGHT_T_ROOT)])
            .close())
    flight = prof.sweep(cq.Workplane().add(helix), isFrenet=True)
    flight = flight.translate((0, 0, FLIGHT_Z0))

    # growth envelope: first half turn (Z10-30) widens 34 -> 76
    r_s = FLIGHT_START_D / 2
    z_half = FLIGHT_Z0 + FLIGHT_PITCH / 2
    env = (cq.Workplane("XZ")
           .polyline([(0, 0), (r_s, 0), (r_s, FLIGHT_Z0), (r_out + 1, z_half),
                      (r_out + 1, NOSE_L), (0, NOSE_L)]).close()
           .revolve(360, (0, 0, 0), (0, 1, 0)))
    flight = flight.intersect(env)
    nose = nose.union(flight)

    # thrust boss (touches the 608 inner race only)
    boss = cyl_z(BOSS_OD, BOSS_H, z0=NOSE_L).cut(cyl_z(BOSS_ID, BOSS_H, z0=NOSE_L))
    nose = nose.union(boss)

    # D-bore 13 deep. Flat faces the set screw.
    sa = math.radians(SET_ANGLE)
    flat_off = DBORE_FLAT - DBORE_D / 2           # 2.6 from centre
    bore = cyl_z(DBORE_D, BORE_DEPTH + 2, z0=NOSE_L - BORE_DEPTH)
    keep = box_at(-flat_off + 10, 0, NOSE_L, 20, 20, 40)   # half-space x > -2.6
    bore = rotz(bore.intersect(keep), SET_ANGLE - 180.0)
    nose = nose.cut(bore)

    # set screw: 3.4 hole from the bore to r10, 6.5 counterbore r10 -> outside
    nose = nose.cut(radial_cyl(M3_CLR, 0, SET_CBORE_FLOOR_R + 0.01, SET_Z, SET_ANGLE))
    nose = nose.cut(radial_cyl(M3_CBORE, SET_CBORE_FLOOR_R, r_core + 2, SET_Z, SET_ANGLE))
    # nut slot from top face, crossing the screw hole
    zlo = SET_Z - NUT_AC / 2 - 0.1
    slot = box_at((NOSE_NUT_R0 + NOSE_NUT_R1) / 2, 0, (zlo + NOSE_L + 2) / 2,
                  NOSE_NUT_R1 - NOSE_NUT_R0, NUT_AF, NOSE_L + 2 - zlo)
    nose = nose.cut(rotz(slot, SET_ANGLE))
    return nose


# ================================================================ Part 2 bulkhead
def bulkhead(plain=False):
    """Local frame: bottom face Z0 (bearing side), top face Z12 (motor side)."""
    R = INSERT_D / 2
    b = cyl_z(INSERT_D, BULK_T)
    if not plain:
        b = b.cut(cyl_z(14.0, BULK_T + 2, z0=-1))
        b = b.cut(cyl_z(BRG_POCKET_D, BRG_POCKET_H + 0.01, z0=-0.01))
        for a in MOTOR_HOLE_ANGLES:
            x, y = polar(MOTOR_PCD / 2, a)
            b = b.cut(cyl_z(M3_CLR, BULK_T + 2, x, y, -1))
            b = b.cut(cyl_z(M3_CBORE, BULK_T - 5.0, x, y, -0.01))   # 5 mm under the head -> 3 mm into gearbox
    for a in BULK_SCREW_ANGLES:
        # FIX: hole runs in to r26 so the screw tip that passes the nut has room
        b = b.cut(radial_cyl(M3_CLR, 26.0, R + 1, BULK_T / 2, a))
        b = b.cut(radial_nut_slot(R, BULK_T / 2, BULK_T, a))   # 10.4 mm deep from top
    return b


# ================================================================ Part 3 body
def body():
    """Local frame: bottom edge Z0, top edge Z130."""
    Ro = BODY_OD / 2
    t = cyl_z(BODY_OD, BODY_L).cut(cyl_z(BODY_ID, BODY_L + 2, z0=-1))
    for z, angs in ((BULK_T / 2, BULK_SCREW_ANGLES), (BODY_L - 5.0, CAP_SCREW_ANGLES)):
        for a in angs:
            t = t.cut(radial_cyl(M3_CLR, BODY_ID / 2 - 1, Ro + 1, z, a))
            t = t.cut(radial_cyl(M3_CBORE, Ro - 1.5, Ro + 1, z, a))
    # fins: 10 tall from the tube surface, 3 thick, Z25-105, 45 deg lead-in
    fin_h, fin_t, z0, z1 = 10.0, 3.0, 25.0, 105.0
    r0 = Ro - 1.0                         # overlap into the wall
    r1 = Ro + fin_h
    for a in FIN_ANGLES:
        fin = (cq.Workplane("XZ")
               .polyline([(r0, z0), (Ro, z0), (r1, z0 + fin_h), (r1, z1), (r0, z1)])
               .close().extrude(fin_t / 2, both=True))
        t = t.union(rotz(fin, a))
    return t


# ================================================================ Part 4 rear ring
RING_LEGS = 50.0 - BULK_T   # ring stays at body Z50-58 around the motor can
DECK_LEGS = 16.0            # Rev C: 13 -> 16, deck at body Z74 (motor terminals end ~Z70)
def rear_ring():
    """Local frame: bottom of legs Z0 (= bulkhead top, body Z14); ring Z36-44 (body Z50-58)."""
    L = RING_LEGS
    ring = cyl_z(INSERT_D, 8.0, z0=L).cut(cyl_z(33.4, 10, z0=L - 1))
    for a in LEG_ANGLES:
        ring = ring.union(rotz(box_at(26.0, 0, (L + 1) / 2, 6, 6, L + 1), a))
    return ring


# ================================================================ Part 5 battery block + lid
BLK_X, BLK_Y, BLK_H, BLK_W = 50.0, 30.0, 40.0, 2.0
PROBE_D, PROBE_DEPTH = 6.5, 44.0   # Rev C: fits a 6 x 50 probe under the cap
LID_T, LID_LIP = 2.0, 1.5


def battery_block():
    """Local frame: bottom of legs Z0 (= ring top, body Z58); deck Z16-20;
    block Z20-60 (body Z78-118)."""
    D = DECK_LEGS
    deck = cyl_z(INSERT_D, 4.0, z0=D)
    for a in LEG_ANGLES:
        deck = deck.union(rotz(box_at(26.0, 0, (D + 0.5) / 2, 6, 6, D + 0.5), a))
    for a in (90.0, 270.0):
        x, y = polar(26.0, a)
        deck = deck.cut(cyl_z(8.0, 10, x, y, D - 3))
    z_b = D + 4.0
    blk = box_at(0, 0, z_b + BLK_H / 2, BLK_X, BLK_Y, BLK_H)
    blk = blk.cut(box_at(0, 0, z_b + BLK_H / 2 + 0.5, BLK_X - 2 * BLK_W,
                         BLK_Y - 2 * BLK_W, BLK_H + 1))
    # probe tube: solid column from the deck (printable), 6.5 bore 35 deep
    # measured from the lid top (lid adds 2 mm above the block rim)
    tube = cyl_z(PROBE_D + 2.4, BLK_H, z0=z_b)
    blk = blk.union(tube)
    bore_depth_in_block = PROBE_DEPTH - LID_T
    return deck.union(blk).cut(cyl_z(PROBE_D, bore_depth_in_block + 1,
                                     z0=z_b + BLK_H - bore_depth_in_block))


def battery_lid():
    """Local frame: plate Z0-2, lip hangs below Z-1.5..0 (assembly orientation)."""
    lid = box_at(0, 0, LID_T / 2, BLK_X, BLK_Y, LID_T)
    ix, iy = BLK_X - 2 * BLK_W - 0.2, BLK_Y - 2 * BLK_W - 0.2   # 0.1/side press
    lip = box_at(0, 0, -LID_LIP / 2, ix, iy, LID_LIP).cut(
        box_at(0, 0, -LID_LIP / 2, ix - 2.4, iy - 2.4, LID_LIP + 1))
    lid = lid.union(lip)
    lid = lid.cut(cyl_z(PROBE_D, 10, z0=-5))
    # clearance ring so the lip can't hit the probe tube (tube OD 8.9)
    return lid


# ================================================================ Part 6 cap + clamp
CABLE_HOLE_D = 8.0
CABLE_R, CLAMP_OFF = 15.0, 12.0
GROOVE_D = CABLE_HOLE_D - 2.0            # cable is ~7 mm, groove 1 mm smaller


def cap():
    """Local frame: plug bottom Z0 (body Z120), plate Z10-16 (top Z16)."""
    R = INSERT_D / 2
    plug = cyl_z(INSERT_D, 10.0).cut(cyl_z(INSERT_D - 6.0, 12, z0=-1))
    plate = cyl_z(BODY_OD, 6.0, z0=10.0)
    c = plug.union(plate)
    for a in CAP_SCREW_ANGLES:
        bz = box_at(R - 3.0 - 4.0 + 0.5, 0, 5.0 + 0.0, 9.0, 8.0, 10.0)  # 8 deep + overlap
        c = c.union(rotz(bz, a))
        c = c.cut(radial_cyl(M3_CLR, R - 3.0 - 8.0 - 0.01, R + 1, 5.0, a))
        c = c.cut(radial_nut_slot(R, 5.0, 0.0, a))                  # open from below
    # cable hole + clamp
    c = c.cut(cyl_z(CABLE_HOLE_D, 30, CABLE_R, 0, -5))
    # FIX: half-groove in the plate too (cable 7 = 3 + 3 + 1 mm squeeze)
    groove = (cq.Workplane("YZ").circle(GROOVE_D / 2).extrude(BODY_OD / 2 - CABLE_R + 2)
              .translate((CABLE_R, 0, 16.0)))
    c = c.cut(groove)
    for s in (-1, 1):
        c = c.cut(cyl_z(M3_CLR, 30, CABLE_R, s * CLAMP_OFF, -5))
        # FIX: hex nut trap 3.4 deep from the plate underside so an M3x8 reaches
        hexn = (cq.Workplane("XY").polygon(6, NUT_AC).extrude(3.4)
                .translate((CABLE_R, s * CLAMP_OFF, 10.0 - 0.01)))
        c = c.cut(hexn)
    # lifting loop at the 180 deg side, 12 mm off centre
    loop = box_at(-12.0, 0, 16.0 + 7.0 - 0.25, 5.0, 30.0, 14.5)
    loop = loop.cut(box_at(-12.0, 0, 16.0 + 4.5 - 0.5, 7.0, 20.0, 10.0))
    return c.union(loop)


def clamp_bar():
    """Local frame: underside Z0, top Z6. Groove along X (across the bar)."""
    bar = box_at(0, 0, 3.0, 10.0, 34.0, 6.0)
    bar = bar.cut(cq.Workplane("YZ").circle(GROOVE_D / 2).extrude(12)
                  .translate((-6, 0, 0)))
    for s in (-1, 1):
        bar = bar.cut(cyl_z(M3_CLR, 10, 0, s * CLAMP_OFF, -1))
        # FIX: 3.5 mm counterbore so an M3x8 reaches the nut
        bar = bar.cut(cyl_z(M3_CBORE, 4, 0, s * CLAMP_OFF, 6.0 - 3.5))
    return bar


# ================================================================ Part 7 starter guide + pegs
def starter_guide(plate_d=180.0):
    """Open-frame version. Local frame: plate bottom Z0 (sand), sleeve top Z150."""
    ID, wall, H = 78.0, 3.0, 150.0
    g = cyl_z(plate_d, 4.0).cut(cyl_z(ID, 10, z0=-1))
    for a in (0.0, 120.0, 240.0):
        x, y = polar(75.0, a)
        g = g.cut(cyl_z(6.4, 10, x, y, -1))
    ring = lambda z0, h: cyl_z(ID + 2 * wall, h).cut(cyl_z(ID, h + 2, z0=-1)).translate((0, 0, z0))
    frame = ring(0.0, 14.0).union(ring(70.0, 10.0)).union(ring(140.0, 10.0))
    # 8 rails: one each side of every fin slot
    slot_w, rail_w = 4.5, 6.0
    for a in FIN_ANGLES:
        for s in (-1, 1):
            off = s * (slot_w / 2 + rail_w / 2)
            rail = box_at(ID / 2 + wall / 2, off, H / 2, wall + 0.6, rail_w, H)
            frame = frame.union(rotz(rail, a))
    # slots through the wall, full height, open at the top
    for a in FIN_ANGLES:
        frame = frame.cut(rotz(box_at(ID / 2 + wall / 2, 0, H / 2 + 2, wall + 4, slot_w, H + 6), a))
    g = g.union(frame)
    # re-open the plate centre in case the frame overlapped it
    return g.cut(cyl_z(ID, 20, z0=-1))


def peg():
    """6 mm round x 60, 8 mm point; a 0.6 mm flat so it prints lying flat."""
    p = (cq.Workplane("XZ").polyline([(0, 0), (3.0, 8.0), (3.0, 60.0), (0, 60.0)])
         .close().revolve(360, (0, 0, 0), (0, 1, 0)))
    p = p.cut(box_at(-3.0 - 5 + 0.6, 0, 30, 10, 10, 70))
    return p


# ================================================================ Part 8 control box + lid
BOX_IX, BOX_IY, BOX_IH, BOX_W = 120.0, 80.0, 35.0, 2.5


def control_box():
    """Local frame: floor bottom Z0, rim Z37.5. Power + cable on the -X end,
    USB on the +X end."""
    ox, oy = BOX_IX + 2 * BOX_W, BOX_IY + 2 * BOX_W
    H = BOX_IH + BOX_W
    b = box_at(0, 0, H / 2, ox, oy, H).cut(
        box_at(0, 0, BOX_W + BOX_IH / 2 + 0.5, BOX_IX, BOX_IY, BOX_IH + 1))
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * (BOX_IX / 2 - 4), sy * (BOX_IY / 2 - 4)
            b = b.union(box_at(cx, cy, BOX_W + BOX_IH / 2, 8, 8, BOX_IH))
            b = b.cut(cyl_z(M3_CLR, 9.0, cx, cy, H - 9.0))
            # FIX: nut slot near the top of the boss (a nut at the floor is out
            # of reach of an 8 mm screw). Opens toward the box centre in X.
            zc = H - 2.0 - NUT_T / 2
            x_inner = cx - sx * 4           # inner X face of the boss
            x_far = cx + sx * NUT_AC / 2
            b = b.cut(box_at((x_inner - sx * 0.5 + x_far) / 2, cy, zc,
                             abs(x_far - x_inner) + 0.5, NUT_AF, NUT_T))
    zc_conn = BOX_W + 12.0
    b = b.cut(cq.Workplane("YZ").circle(6.0).extrude(10).translate((-ox / 2 - 2, -20, zc_conn)))
    # pod cable hole + clamp screw holes (loose nuts inside)
    b = b.cut(cq.Workplane("YZ").circle(CABLE_HOLE_D / 2).extrude(10)
              .translate((-ox / 2 - 2, 20, BOX_W + 17.5)))
    for s in (-1, 1):
        b = b.cut(cq.Workplane("YZ").circle(M3_CLR / 2).extrude(10)
                  .translate((-ox / 2 - 2, 20 + s * CLAMP_OFF, BOX_W + 17.5)))
    # Rev C: entry for the 4 loose probe cables (3 on the stake + reference pod)
    b = b.cut(cq.Workplane("XZ").circle(6.0).extrude(-10).translate((-30, oy / 2 - 2, BOX_W + 17.5)))
    # USB slot 12 wide, Rev C: 12 tall (floor +3 to +15) so the micro-USB plug
    # lines up whether the ESP32 sits pins-up on a riser or on standoffs
    b = b.cut(box_at(ox / 2, 0, BOX_W + 9.0, 10, 12, 12))
    return b


def control_box_lid():
    ox, oy = BOX_IX + 2 * BOX_W, BOX_IY + 2 * BOX_W
    lid = box_at(0, 0, 1.25, ox, oy, 2.5)
    for sx in (-1, 1):
        for sy in (-1, 1):
            lid = lid.cut(cyl_z(M3_CLR, 5, sx * (BOX_IX / 2 - 4), sy * (BOX_IY / 2 - 4), -1))
    for i in range(7):
        x = -36 + i * 12
        lid = lid.cut(box_at(x, 0, 1.25, 3.0, 30.0, 5))
    return lid


# ================================================================ Part 9 probe stake
STK = 15.0
STK_HALF = 200.0
STK_TIP = 15.0
PEG_S, PEG_L = 10.0, 30.0
GROOVE = 4.0
SURFACE_Z = 350.0                    # stake pushed 350 mm into the sand
CLIP_DEPTHS = (300.0, 120.0, 50.0)   # FIX: middle clip 120 (150 lands on the joint)


def _clip(z):
    """C-clip on the -Y face, ring axis along Z, mouth facing -Y."""
    cy = -STK / 2 - 3.5
    c = cyl_z(12.0, 3.0, 0, cy, z - 1.5).cut(cyl_z(6.0, 5, 0, cy, z - 2.5))
    c = c.cut(box_at(0, cy - 4, z, 4.5, 8, 5))
    return c


def _groove_cut(z0, z1):
    return box_at(0, STK / 2 - GROOVE / 2 + 0.01, (z0 + z1) / 2, GROOVE, GROOVE + 0.02, z1 - z0 + 2)


def stake_bottom():
    """Z0 = tip, Z200 = joint. Socket in the top end. Chisel tip prints flat."""
    s = box_at(0, 0, STK_HALF / 2, STK, STK, STK_HALF)
    # tip: sides converge in X to a point; -Y face slopes down to the +Y face
    cut1 = (cq.Workplane("XZ").polyline([(0, 0), (STK / 2 + 1, 0), (STK / 2 + 1, STK_TIP)])
            .close().extrude(STK, both=True))
    cut2 = cut1.mirror("YZ")
    cut3 = (cq.Workplane("YZ").polyline([(STK / 2, 0), (-STK / 2 - 1, 0), (-STK / 2 - 1, STK_TIP)])
            .close().extrude(STK, both=True))
    s = s.cut(cut1).cut(cut2).cut(cut3)
    s = s.cut(box_at(0, 0, STK_HALF - (PEG_L + 0.2) / 2 + 0.01,
                     PEG_S + 0.4, PEG_S + 0.4, PEG_L + 0.2))
    for d in CLIP_DEPTHS:
        z = SURFACE_Z - d
        if z < STK_HALF:
            s = s.union(_clip(z))
    return s.cut(_groove_cut(STK_TIP, STK_HALF))


def stake_top():
    """Local Z0 = joint (stake Z200); peg sticks down to Z-30."""
    s = box_at(0, 0, STK_HALF / 2, STK, STK, STK_HALF)
    s = s.union(box_at(0, 0, -PEG_L / 2 + 0.01, PEG_S, PEG_S, PEG_L + 0.02))
    for d in CLIP_DEPTHS:
        z = SURFACE_Z - d - STK_HALF
        if z >= 0:
            s = s.union(_clip(z))
    return s.cut(_groove_cut(-PEG_L, STK_HALF))   # groove continues through the peg


# ================================================================ fit test pieces
def fit_test():
    t = box_at(-1, 0, 5, 62, 30, 10)
    t = t.cut(cyl_z(BRG_POCKET_D, BRG_POCKET_H + 0.01, -19, 0, -0.01))
    t = t.cut(cyl_z(14.0, 12, -19, 0, -1))
    # D-bore through
    bore = cyl_z(DBORE_D, 12, 0, 0, -1).intersect(
        box_at(-(DBORE_FLAT - DBORE_D / 2) + 10, 0, 5, 20, 20, 20))
    t = t.cut(bore)
    # vertical M3 with hex nut trap (bottom) and M3 with counterbore (top)
    t = t.cut(cyl_z(M3_CLR, 12, 10, -7, -1))
    t = t.cut(cq.Workplane("XY").polygon(6, NUT_AC).extrude(NUT_T).translate((10, -7, -0.01)))
    t = t.cut(cyl_z(M3_CLR, 12, 10, 7, -1))
    t = t.cut(cyl_z(M3_CBORE, 1.5, 10, 7, 10 - 1.5))
    # radial-style screw + nut slot from the top (same as bulkhead/body joint)
    t = t.cut(cq.Workplane("XZ").circle(M3_CLR / 2).extrude(-40).translate((22, -20, 5)))
    y1 = 15 - NUT_SLOT_EDGE
    t = t.cut(box_at(22, y1 - NUT_T / 2, (5 - NUT_AC / 2 - 0.1 + 11) / 2, NUT_AF, NUT_T,
                     11 - (5 - NUT_AC / 2 - 0.1)))
    return t


def fit_ring_pair():
    """20 mm-tall body section + a 68.6 insert ring: checks the main sliding fit."""
    tube = cyl_z(BODY_OD, 10).cut(cyl_z(BODY_ID, 12, z0=-1))
    ins = cyl_z(INSERT_D, 6).cut(cyl_z(INSERT_D - 8, 8, z0=-1)).translate((90, 0, 0))
    return tube.union(ins)


PARTS = {
    "00_fit_test_holes": fit_test,
    "00_fit_test_sliding_rings": fit_ring_pair,
    "01_auger_nose": auger_nose,
    "02_bulkhead": bulkhead,
    "02b_bulkhead_plain_reference": lambda: bulkhead(plain=True),
    "03_body": body,
    "04_rear_ring": rear_ring,
    "05_battery_block": battery_block,
    "05b_battery_lid": battery_lid,
    "06_cap": cap,
    "06b_clamp_bar": clamp_bar,
    "07_starter_guide": starter_guide,
    "07b_peg": peg,
    "08_control_box": control_box,
    "08b_control_box_lid": control_box_lid,
    "09a_stake_bottom": stake_bottom,
    "09b_stake_top": stake_top,
}
