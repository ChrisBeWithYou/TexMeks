# Colt Mercer · Painted animation revision 4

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

## What changed

The cream duster now uses larger connected folds with a darker lining. The south stand separates the gloves from the coat. The east walk has a flatter trailing boot, and the northeast planted foot has a heel, strap and toe on frames 1 and 4. The diagonal hit poses have new hat and face pixels. The last two knockdown frames separate the head, neckerchief, sleeve, pistol and boots as the knee settles.

The hit and stagger pose keys and v3 walk timing were retained. All four E battle idle cells are byte-identical in decoded RGBA to v3. The first matches the approved 49 px standing v2 Colt. Height varies with the pose. Walk spans 49–51 px, battle idle 48–50 px and stand 50–51 px.

## Shot audit

The five right-facing markers come from the offsets in cock() in the local 64 × 64 Colt mockup. cel() places the sheet origin at (−32, −60) relative to the pivot at native scale. Adding (32, 60) to the offsets gives the marker coordinates below. The mockup defines no separate west markers.

On zero-based frame 3, I inspected the barrel at pixel scale and used the midpoint of its last vertical run of pixels, excluding fingers. Coordinates are zero-based pixel indices, right and down positive. Fractional y values indicate two adjacent end pixels. Gaps are straight-line distances in native pixels. The western rows were checked against their mirrors.

| Attack | Direction | Barrel end in v3 and v4 | Fixed marker | Gap |
|---|---|---|---|---|
| Quick Draw | SE | (55, 32) | (53, 34) | 2.83 px |
| Quick Draw | E | (58, 27.5) | (58, 30) | 2.50 px |
| Quick Draw | NE | (57, 18) | (55, 19) | 2.24 px |
| Ricochet | E | (55, 16) | (57, 17) | 2.24 px |
| Six-Shooter | E | (51, 30.5) | (52, 34) | 3.64 px |

I preserved the v3 weapon positions. For all ten firing cells I compared the decoded RGBA values of a 12 × 12 box around the muzzle with v3. The box starts nine pixels left of the end column and four above its top pixel, mirrored for west. All ten matched. The same Six-Shooter E box has 36 differing pixels between v2 and v3, including the off hand. The old 5 × 5 check missed that change. The fixed Six-Shooter marker sits on the off hand below the barrel. These are static measurements. Flash alignment remains unverified in the running game.

## Validation

- I checked PNG dimensions against the source sheets and compared the atlas bytes with the original. Each cell has a single connected figure, alpha 0 or 255 only, four or more empty rows above the art and a last occupied row of 59. Every west cell is an exact horizontal mirror.
- I compared the two revisions at 1× and inspected enlarged pixel details. A standalone headless Node canvas drew the native frames with a real clock for 6.38 seconds. The sampled column index was floor(elapsed milliseconds × columns / duration milliseconds) modulo the column count. The test replayed non-looping actions for inspection. Every action advanced in order.
- I reviewed captures from that timed run, including side-by-side walks in E, NE and N, the 2 → 3 and 5 → 0 transitions, S stand, SE and NE hit, stagger, knockdown and E idle into each attack. I also tested six walk cycles at the local mockup’s 405 ms one-tile duration on a second canvas. Both tests used stationary pivots.
- Review used time-stamped rendered frames and sequence logs. I did not watch a continuous visible window or run or modify the game. No other character or mech is included.

