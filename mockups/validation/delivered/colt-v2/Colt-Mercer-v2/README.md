# Colt Mercer · Painted v2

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

## Art and validation

The first east-facing battle idle is the approved 49-pixel v2 Colt, pixel for pixel. The other frames combine native v2 details with new pixel clusters and hand-keyed poses assembled programmatically. The original sheets guided the motion. Joint positions follow the painted proportions, with the victory and boarding reaches adjusted to keep four clear rows above the figure.

Each cell was checked for binary alpha, a connected silhouette, clear margins and a last occupied row of 59. No resampling, lighting effects, shadows or backgrounds are baked in. Review at native size or use nearest-neighbor enlargement.

This is an art-only review pack. The poses were checked against the source sheets. In-game playback remains untested.
