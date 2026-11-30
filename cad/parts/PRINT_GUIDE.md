# NightRoot CAD — Rev C (checked against the real bought parts)

STEP files import into Onshape (Documents → Create → Import, or Insert → Import in a Part Studio).
STL files go straight into your slicer. Every part was checked as a single valid solid with a
watertight mesh, and the pod was virtually assembled with dummy hardware: **zero interference**
between any parts, motor, shaft or bearing.

`NightRoot_pod_assembly.step` is the whole pod stacked in place (with a dummy motor, shaft and 608), so you can
section it in Onshape.

## Bought parts vs. the model (Rev C)

| Part | Fits? | How it was checked |
|---|---|---|
| GM37 motor: can Ø33 × 22.7, gearbox Ø37 × 26.5, shaft 6 × 21 | Yes | Matches RobotShop's listing exactly |
| GM37 face: 6 × M3 on a 31 mm circle, 4 mm deep | Yes | Bulkhead uses 3 of the 6; M3×8 goes 3 mm in |
| GM37 locating boss Ø12 × 6 | Yes (after Rev C) | Was 4.8 mm max in Rev B, so it would have rubbed the bearing. Bulkhead is now 14 mm thick: 0.8 mm clearance |
| GM37 rear terminals (6.7 mm) | Yes (after Rev C) | 4 mm under the deck for soldered wires |
| 608ZZ 8×22×7 | Yes | Pocket 22.1 × 7.2; nose boss touches only the inner race |
| M3×8 screws + nuts | Yes | Every joint checked for reach (6.8–7.5 mm needed) |
| DS18B20 probe, 6 mm tube (30 or 50 mm long) | Yes (after Rev C) | A 50 mm probe would have hit the cap. The bore is now 44 deep, tip at the bottom of the battery; 6 mm stake clips |
| Pod cable ~7 mm (thermostat wire) | Measure | Clamp squeezes 6.5–7.5 mm. Tell me the real diameter |
| ESP32-DevKitM-1 (43.8 × 25.4, micro-USB) | Yes, mount with tape | No mounting holes. Pins point down, so mount it pins-up on a 5 mm foam pad by the USB slot (slot is now 12 tall) |
| DRV8871, INA219 breakouts | Yes, mount with tape | Their holes are smaller than M3; use foam tape |
| 12 V 5 A supply | **Needs a $2 adapter** | Add a "2.1 mm DC barrel jack to screw terminal" adapter (Adafruit #368). The plug passes through the 12 mm hole |

## Print FIRST: fit tests (about 30 min)

| File | Check |
|---|---|
| 00_fit_test_holes | 608 bearing presses in snugly · motor shaft slides into the D-bore with no wobble · M3 screw passes both holes · nut drops into the hex trap and into the side slot, and the screw threads into it |
| 00_fit_test_sliding_rings | The thin ring slides into the tube section without forcing or rattling |

Tell me what's tight or loose. All fits are variables at the top of `nightroot.py`, so one change regenerates every part.

## Parts, orientation, settings

| # | File | Qty | Orientation on the bed | Notes |
|---|---|---|---|---|
| 1 | 01_auger_nose | 1 | Top face down, tip up | Tree supports under the flights and the top face (the 1 mm thrust boss holds the face 1 mm up). 5 walls, 60% infill |
| 2 | 02_bulkhead | 1 | Top face down (bearing pocket up) | No supports. 5 walls, 60%. Check the motor against the fit test first |
| 2b | 02b_bulkhead_plain_reference | 1 | Either face | Reference pod: solid, but keeps the 3 screw holes so it bolts into the body |
| 3 | 03_body | 2 | Upright | No supports. One for each pod |
| 4 | 04_rear_ring | 2 | Ring down, legs up | No supports. Print one for the reference pod too, since the battery block stands on it |
| 5 | 05_battery_block | 2 | Legs down | Supports from the build plate under the deck (see change 6) |
| 5b | 05b_battery_lid | 2 | Plate down, lip up | — |
| 6 | 06_cap | 2 | Upright: plug rim down, loop up | Supports from the build plate inside the plug (see change 5) |
| 6b | 06b_clamp_bar | 2 | Flat top down, groove up | — |
| 7 | 07_starter_guide | 1 | Plate down | No supports. 2 walls, 15%. Needs a 180 mm bed |
| 7b | 07b_peg | 3 | On its flat side | — |
| 8 | 08_control_box + lid | 1 | Floor down / flat | 2 walls, 15%. Board standoffs pending (see below) |
| 9 | 09a_stake_bottom, 09b_stake_top | 1 each | Lying flat, clips up | 2 walls, 15%. The groove side goes on the bed |

Estimated plastic for everything above (two pods): ~1.1 kg. Tight on one spool, so print the guide, stake and box at 2 walls / 15%.

## Rev C changes (from checking the bought parts)

- **Bulkhead 12 → 14 mm** (for the motor's 6 mm boss). Body screw holes move to Z 7.
- **Body 130 → 134 mm.** The cap screw holes are at Z 129, and the pod is 4 mm longer overall.
- **Rear ring legs 38 → 36** so the ring still hugs the motor can. **Deck legs 13 → 16** for room above the motor terminals.
- **Probe bore 35 → 44 mm deep.** The probe tip sits at the bottom of the battery block. Both pods measure the same spot, so the comparison is fair.
- **3 motor screws** instead of 2. That's one more screw per pod, and you're buying 50.
- **Set screw at Z 97.** Only about 6 mm of shaft reaches the nose now. The driver's default 2 A current limit caps torque around 16 kg·cm, which protects this joint. If the nose slips on the shaft, tell me and I'll add a second set screw.
- **Control box:** a 12 mm hole for the 4 loose probe cables, and a taller USB slot.

## Changes from the Rev A drawings (and why)

The changes keep everything working with the **M3 × 8 screws on the BOM** and make every part printable.

1. **Nose set screw moved from Z 94 to Z 96 (Z 97 in Rev C), counterbore deepened to 10 mm from the centre (was 11).**
   With the motor on the bulkhead, only about 8 mm of the 21 mm shaft reaches into the nose (Z 92–100). At Z 94 the screw sat right at the shaft's end. At Z 96 it hits the middle of the shaft. From an 11 mm counterbore floor, an 8 mm screw stops at 3 mm from the centre and never touches the flat (about 2.5 mm). From 10 mm it reaches 2 mm.
2. **Nose nut slot moved to 5.6–8.2 mm from the centre** (was 6–8.6) so 1.8 mm of wall backs the nut. It stays clear of the thrust boss.
3. **Bulkhead radial holes continue in to 26 mm from the centre.** The screw tip passes the nut by about 1.2 mm and needs somewhere to go.
4. **Cable clamp:** a 3 mm half-groove was added in the cap plate to match the bar. The bar got 3.5 mm counterbores, and the plate's nut traps are 3.4 mm deep. As drawn, a 6 mm bar over a 6 mm plate needs about an M3 × 14. Now an M3 × 8 fully engages the nut, and the 7 mm cable is squeezed by 1 mm.
5. **Cap print orientation is now upright.** Printed upside down, the lifting loop would sit under the plate. The loop is the same size and stays part of the cap. Upright, its arch bridges cleanly, and the loose support inside the plug pops out.
6. **Battery block prints legs-down.** The deck has legs underneath, so "deck down" isn't possible. The probe tube now runs all the way down to the deck, so it isn't floating mid-air while printing. The bore is still 35 mm deep from the top of the lid.
7. **Control box nut traps moved to sideways slots 2 mm below the top of each corner boss.** A nut at the bottom of a 35 mm boss is out of reach of an 8 mm screw. The box's cable clamp uses loose nuts on the inside.
8. **Stake:** the middle clip is at 120 mm deep (150 landed on the joint). The wire groove runs through the joint peg, so the wires pass straight across the joint. The tip is a chisel that lies flat on the bed instead of a pyramid.
9. **Pegs** have a 0.6 mm flat so they print lying down.

## Measure when the parts arrive (send me the numbers)

- **Gearbox boss height.** The model handles up to 6.8 mm.
- **Shaft length from the gearbox face.** The model assumes 21 mm, including the boss (worst case).
- **Cable diameter.** The model assumes 7 mm.
- **Probe tube length** (30 or 50 mm). Both fit.

## Assembly notes

- Slide the nose up until the boss touches the bearing's inner race, then tighten the set screw onto the shaft's flat. That leaves a 0.8 mm gap between the nose and the bulkhead, which is intended.
- The cap's nut slots open downward. A dab of tape holds each nut while you slide the cap in.
- The stack inside the body has 3 mm of free play above the battery lid. A foam pad there stops rattling.
- Spin direction: the right-hand flights pull down when the motor turns clockwise seen from above (confirmed in the model).

## Regenerating

`pip install cadquery trimesh`, then `python build.py` (all parts) or `python build.py nose` (one part).
`python assembly_check.py` reruns the interference and screw-reach checks.
