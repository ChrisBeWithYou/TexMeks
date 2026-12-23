# Validation checklist: Colt's twelve redrawn sheets

Read-only checks to run when the files arrive. Sources: `sprites/reference-colt-56/atlas.json` and its sheets (layout and motion), `handoff-art-round-3.md` (rules), the v2 standing check (design), and the playback code in `sprites/Tex-Mechs-Frontier.html`.

## 1. Files and layout (verified from the existing atlas and sheets)

All cells 64 x 64. Pivot (feet) at (32, 60), so the lowest foot pixel is on row 59. One PNG per action. Columns are frames, rows are directions in the order listed.

| File | Size | Frames | Direction rows | Loop | Duration | Marker |
|---|---|---|---|---|---|---|
| `walk.png` | 384 x 512 | 6 | S, SE, E, NE, N, NW, W, SW | yes | 760 ms | feet land on frames 0 and 3 |
| `stand.png` | 64 x 512 | 1 | S, SE, E, NE, N, NW, W, SW | yes | 1000 ms | |
| `idle.png` | 256 x 384 | 4 | SE, E, NE, NW, W, SW | yes | 1380 ms | |
| `guard.png` | 128 x 128 | 2 | E, W | no | 410 ms | last frame is held |
| `attack1.png` (Quick Draw) | 384 x 384 | 6 | SE, E, NE, NW, W, SW | no | 540 ms | shot on frame 3 |
| `attack2.png` (Ricochet) | 384 x 128 | 6 | E, W | no | 760 ms | shot on frame 3 |
| `attack3.png` (Six-Shooter) | 384 x 128 | 6 | E, W | no | 850 ms | shot on frame 3 |
| `hit.png` | 128 x 384 | 2 | SE, E, NE, NW, W, SW | no | 255 ms | |
| `stagger.png` | 320 x 128 | 5 | E, W | no | 490 ms | |
| `knockdown.png` | 256 x 128 | 4 | E, W | no | 780 ms | last frame is held |
| `victory.png` | 192 x 128 | 3 | E, W | no | 960 ms | last frame is held |
| `board.png` | 192 x 128 | 3 | E, W | no | 620 ms | game lifts the sprite itself |

Checks:

- [ ] Twelve PNGs with exactly these names and sizes (frames are counted from 0).
- [ ] `atlas.json` keeps the same keys: `unit`, `frame`, `anchor`, `rows`, and per action `file`, `name`, `columns`, `loop`, `durationMs`, `rows`, plus `landingFrames` on walk and `impactFrame` on the three attacks.
- [ ] Every pixel fully opaque or fully transparent.
- [ ] No empty cells and no art touching a cell edge (column 0 or 63, row 0 or 63).
- [ ] Lowest pixel on row 59 in every frame, including knockdown.
- [ ] No HTML, viewer or game code in the delivery.

## 2. Constraints from the game code (verified)

- The game draws each cell with its (32, 60) point on the unit's ground position. A figure drawn off-centre will slide when actions change.
- Shots appear at fixed points measured from the feet, at the moment of frame 3. The gun muzzle in frame 3 should sit near these points (x to the right of the feet, y above them):

| Action and direction | Muzzle point |
|---|---|
| `attack1` E | 26 right, 30 up |
| `attack1` NE | 23 right, 41 up |
| `attack1` SE | 21 right, 26 up |
| `attack2` E | 25 right, 43 up |
| `attack3` E | 20 right, 26 up |

- The battle uses: idle (SE, E, NE), guard (E), attack1 (SE, E, NE), attack2 and attack3 (E), hit (SE, E, NE), stagger (E), knockdown (E), victory (E), board (E). Walk, stand and all west-facing rows appear only in the replay viewer.
- `board`: the game raises the sprite up to 42 px during the clip. The frames themselves should stay on the ground line.

## 3. Discrepancies to check on arrival

- **Height.** The old set stands 56 px tall (rows 4 to 59). The v2 Colt is 49 px. The new stand and walk frames should be about 49 px, so the top of the hat sits near row 11.
- **Muzzle points.** They were tuned to the 56 px set. A 49 px Colt holds his gun lower, so flashes may appear a few pixels above the barrel. Measure the muzzle in each frame 3 and record the difference. This is a code adjustment for later, not an art fault.
- **Headroom.** The handoff asks for 4 px clear above the figure. In the old set `board` and `victory` reach row 1. The shorter figure should fix this; confirm nothing rises above row 4.
- **West rows.** In the old set every west row is an exact mirror of the east row (checked on walk, stand, idle, guard, attack2). Mirrored rows are acceptable. Note whether the new set mirrors or redraws, because a mirror moves the gun to the other hand.
- **Reused frames.** The old `stagger` reuses frames from hit, knockdown and guard. Reuse is acceptable if the poses still read.
- **File names.** The reference zip names the layout files `colt-walk.png`, `colt-idle.png`, `colt-attack1.png` and `colt-atlas.json`. The atlas itself says `walk.png` and so on. Accept either; record which was delivered.

## 4. Design consistency with the v2 standing figure

Compare every sheet with cell 0 of `Tex-Mechs-Standing-v2.png`.

- [ ] Same costume in every frame and direction: brown hat with band, red bandana trailing behind, pale ragged duster, brass shoulder piece, brown trousers and boots, brass-coloured revolver.
- [ ] Same palette. Sample hat, bandana, duster, skin and boots; colours should not drift between sheets.
- [ ] Painted look: soft shading in three or four shades per material, outline in a darker neighbouring colour. Not the old 24 flat colours with a near-black outline.
- [ ] Colour count per frame in the range of v2 (roughly 900 to 1,300), not about 24.
- [ ] Same head size and body proportions in all eight directions; standing height within 1 px across the stand rows.
- [ ] Face stays a few pixels: hat shadow and a hint of jaw. No drawn eyes.
- [ ] Back views (N, NE, NW) show the duster and bandana from behind, not a recoloured front view.

## 5. Motion

- [ ] Walk: feet land on frames 0 and 3; no foot sliding; head bobs no more than 1 to 2 px; duster and bandana trail.
- [ ] Walk and idle loop without a jump between the last and first frame.
- [ ] Idle: small breathing movement only; feet do not move.
- [ ] Attacks: wind-up before frame 3, shot on frame 3, recovery after. The three attacks read as different moves.
- [ ] Hit and stagger lean away from the attacker (to the left when facing east).
- [ ] Knockdown ends lying flat on the ground line and holds as a clear final pose.
- [ ] Victory and guard end on a pose that works when held.
- [ ] Feet stay on (32, 60) between actions: play idle, then attack1, then idle, and watch for a sideways jump.

## 6. Method

- Measure sizes, alpha, bounding boxes, baselines and colour counts by script.
- Build a contact sheet at 4x of every sheet beside the v2 standing figure.
- Play each action at its atlas duration in a local, throwaway viewer. Nothing is added to the artifact.
