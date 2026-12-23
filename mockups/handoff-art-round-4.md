# Tex-Mechs art handoff, round 4

Dated 2026-12-22. This adds to `handoff-art-round-3.md` (fourth revision) and replaces it wherever the two disagree. Three things changed: the character design is approved, the background direction is new, and Colt's gun gets bigger. Everything else in round 3 still stands, including the sheet layout, the "art files only" rule, the mech scale notes and the order of the remaining cast.

Nothing in this round is integrated into the battle concept yet. Each item below is reviewed first.

## 1. Approved: the thicker character design

Colton approved the stockier build for Colt and the other 2D characters.

- **What was approved:** the build shown in the seven-character standing row (second pass) and carried through Colt's revision 4 sheets. Figures are 47 to 52 px tall in a 64 x 64 cell, with a broad torso, short sturdy legs and feet on row 59.
- **What it replaced:** the older lean 56 px Colt set, which is now a layout and motion reference only.
- **How this was identified:** the review viewers show the old lean set beside revision 4, and revision 4 is the stockier of the two at the same width. The approval was relayed as "the thicker sprite design" without naming a file, so if Colton meant something else, say so before more sheets are drawn.
- **Files:** `direction-2p5d/sprites-used/standing-row.png` (the seven standing figures) and `validation/delivered/colt-v4/` (Colt's twelve sheets).

Do not change proportions, costume or palette on any character except where section 3 says so.

Still open on Colt's revision 4, unchanged by the approval: the battle idle is more detailed than his other rows, and his standing height is 50 to 51 px against 49 in the standing row.

## 2. New background direction: a built, lit 2.5D set

**This replaces the retro pixel backdrop direction.** The 480 x 270 painted layers in the Frontier environments pack (sky, mesas, floor, structures, dressing, foreground) and its 128 px ground tiles are no longer the target. Keep them as a reference for what is in each location, not for how it should look.

### The look

- The characters stay 2D pixel sprites, sharp, at one consistent pixel size.
- The place they stand in is three-dimensional: buildings, props and ground with real depth, seen through a camera that looks slightly down on the battlefield.
- Light is worked out live. One sun or moon casts every shadow, including the characters'. Windows, lamps and fires light what is near them.
- The lens keeps the battlefield in focus and softens what is far behind it or close to the camera. Bright things bloom. There is dust and haze in the air.
- The contrast between crisp, flat characters and a soft, deep, richly lit world is the point of the style.

### What must not be lost

- **Setting.** Mercy's Rest is still a frontier rail yard at sundown: saloon, loading trestle, telegraph line, water tower, depot, covered wagon, mesas on the horizon.
- **Readability.** Four rows by eight columns, the posse on the left four. Every unit, cover piece and hazard must read at a glance at any time of day. Tile markers glow over the lighting. Nothing in the scenery may cover a tile.
- **Sprite rules.** Characters are still painted in neutral daylight with no baked glow or ground shadow. The game adds light, edge light and shadow.

### The test

`direction-2p5d/mercys-rest-2p5d.html` is a look test of this direction for Mercy's Rest. Open it in a browser. It has switches for time of day, camera, grid and each lighting layer, and an unlit view that shows the bare set. Review screenshots are in `direction-2p5d/shots/`.

It is not the game. Every texture in it is generated in code and the buildings are blocked in from simple shapes.

### What this direction will need from art (do not start until the test is reviewed)

- **Surface textures**, painted, seamless, square, at least 512 px: packed dirt, rail gravel, wall boards, deck boards, shingles, rusted iron, wagon canvas, mesa rock. Painted to sit beside the sprites: soft clustered shading, earthy palette, no photo texture.
- **Building and prop design sheets**: front and side views of the saloon, depot, water tower, trestle, wagon, cover pieces, powder kegs and ore cart, so they can be modelled.
- **A wide sky** for each time of day, and mesa silhouettes in two or three depth layers.
- **Effects** as before: see `handoff-effects-supplement.md`.

Not decided: who models the sets, and whether cover and hazards on the battlefield are 3D objects or sprites.

## 3. Colt's gun: a much bigger revolver

**Direction from Chris:** Colt carries an oversized revolver, a hand cannon that is obviously too big for a normal gunslinger. Everything else about his approved design stays.

- **Silhouette:** a long, deep, slab-sided barrel with a full-length lug under it, a large cylinder and a chunky grip. It should read as a revolver, and as heavy.
- **Original design.** The team's reference pictures are for the feel of the silhouette only. Do not copy any existing prop, character weapon or real firearm, and do not put maker's marks or text on it.
- **Size is not chosen yet.** `proposal-colt-gun/colt-gun-proposal.png` shows his current gun (about 10 px long) beside three candidate lengths: 16, 21 and 26 px. Those overlays are drawn in code to pick a size. They are not sheet art.
- **Do not redraw Colt's sheets for this until a size is picked.**

### What a bigger gun changes

- **It may not fit the cell.** Sheets use 64 x 64 cells. On Quick Draw's shot frame the arm is already extended to x 59. A 21 px gun ends at x 67 and a 26 px gun at x 72, past the cell edge. The 16 px gun fits (x 62) with one pixel to spare. For anything longer, either the firing poses pull the arm in or Colt's cells get wider, which changes his atlas and the game's drawing code.
- **Every frame that shows the gun is redrawn.** That is all of idle, guard, the three attacks and victory, and any walk, stand, hit, stagger or boarding frame where the gun is in hand or holstered. Expect most of his 186 cells.
- **The poses should carry the weight:** a lower carry at idle, a bigger recoil, a slower recovery. Frame counts and timing stay as they are unless the team says otherwise.
- **Muzzle flash points move.** The game draws each flash at a fixed point per action. All five east-facing points (Quick Draw east, north-east and south-east, Ricochet, Six-Shooter) and their mirrors need new values, moved forward by the extra barrel length and re-measured on the delivered frames. Six-Shooter's point is already about 4 px low and should be fixed at the same time.
- **Longhorn's revolver is not affected.** Do not change Longhorn.

## Order of work now

1. Review the Mercy's Rest test. Decide whether the direction goes ahead and at what camera.
2. Pick a gun size from the proposal.
3. Colt's sheets with the chosen gun, checked against the same checklist as before plus the new muzzle points.
4. The rest of round 3's list (Ruby, Gus, Mateo, then the enemy and mech steps) in the approved build.
5. Environment art for Mercy's Rest, then the other locations.
