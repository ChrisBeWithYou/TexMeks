# Colt Mercer · Painted animation revision 3

The twelve PNGs contain 186 frames. The included `atlas.json` is byte-for-byte identical to the supplied Colt atlas. It defines the filenames, direction rows, timing, looping and event frames.

## Reading the sheets

Each cell is 64 × 64 native pixels. The anchor is (32, 60) from the top left. Frames run left to right with zero-based indices. Use the row list for each action. West-facing rows mirror the corresponding east-facing rows.

| Sheet | Rows from top | Frames per row | Cycle or action length |
|---|---|---:|---:|
| walk.png | S SE E NE N NW W SW | 6 | 760 ms |
| stand.png | S SE E NE N NW W SW | 1 | 1000 ms |
| idle.png | SE E NE NW W SW | 4 | 1380 ms |
| guard.png | E W | 2 | 410 ms |
| attack1.png · Quick Draw | SE E NE NW W SW | 6 | 540 ms |
| attack2.png · Ricochet | E W | 6 | 760 ms |
| attack3.png · Six-Shooter | E W | 6 | 850 ms |
| hit.png | SE E NE NW W SW | 2 | 255 ms |
| stagger.png | E W | 5 | 490 ms |
| knockdown.png | E W | 4 | 780 ms |
| victory.png | E W | 3 | 960 ms |
| board.png | E W | 3 | 620 ms |

Walk, stand and idle loop. Walk lands on frames 0 and 3. All three attacks register impact on frame 3.

## Painted reference and motion

The first E frame of battle idle matches the approved 49 px standing v2 Colt pixel for pixel. The new animation combines hand-keyed poses, native pixel patches from that drawing and new pixel clusters assembled programmatically. Height varies with pose. Battle idle spans 48–50 px, stand 50–51 px and walk 49–51 px. No sprites were resized.

The duster runs from shoulder to hem. The front views have a darker brim shadow and a defined jaw. The east walk lands on a flatter sole. The north and northeast walks separate the passing and landing steps, with trailing cloth following the stride. Hit and stagger retain the earlier pose keys with a fuller crown and clearer face. Knockdown ends with a bent knee settling and the gun hand lowering.

## Checks for review

- All 186 cells have binary alpha, a connected silhouette, at least four clear rows above the figure and the lowest occupied pixel on row 59. The west mirrors and sheet dimensions were checked against the original layout.
- Each 5 × 5 patch at the barrel tip on impact frame 3 matches the previous delivery exactly across all ten attack directions. This checks compatibility with the prior artwork. The live game markers were not tested.
- Both versions of walk ran side by side on a headless canvas at the 760 ms cycle time. Time-stamped playback samples were compared at the 2 → 3 and 5 → 0 transitions. The revised north and northeast steps have more visible foot and coat movement at both transitions. All twelve actions played at atlas timing. The final run covered over eight walk cycles and checked each east idle-to-attack transition.
- Review used real-clock playback captures and sequence checks. No game integration or live battle testing was performed.

