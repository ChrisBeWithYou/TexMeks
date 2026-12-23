# Tex-Mechs art handoff, round 3 (fourth revision)

This replaces every earlier handoff. The only change from the third revision is mech scale: see "Mech scale" below. The human style check (step 1) is unchanged; carry on with it.

## Your job: art files only

Do not build or edit any HTML page, viewer or game code. Deliver PNG sprite sheets, their `atlas.json` files and a short README.

## The targets

The team picked the look from the existing painted poses. Everything must match these and each other.

| | Match these files (`art-reference/match/`) | Look |
|---|---|---|
| Characters | `character-colt-mercer.png`, `character-gus-mcgraw.png`, `character-mateo-reyes.png`, `character-silas-crowe.png`, `character-deacon.png` | 16-bit era painted pixel sprite |
| Mechs | `mech-longhorn.png` | 32-bit era painted pixel sprite |
| Scale | `scale-colt-beside-longhorn-2x.png` | on the battlefield a mech reads as roughly 3 times a person (see "Mech scale") |

The `-preview-` files in the same folder are enlargements for viewing only.

### The character look, described

- Figure about 52 px tall when standing upright with a hat, on a 48 x 64 footprint. The action poses in the references are 43 to 53 px because they crouch or lean.
- Three or four soft shades per material, blended in small pixel clusters. Not flat fills, and not smooth gradients.
- The outline is a darker shade of the colour next to it (dark brown on leather, dark red on cloth). No uniform black line around the figure.
- Faces are a few pixels: hat shadow, a hint of nose or beard. No drawn eyes.
- One or two strong shapes per character that read at a glance: Colt's pale ragged duster and red bandana, Gus's bulk and brass arm, Mateo's sombrero and lasso, Silas's long black coat, the Tinman's hat and tattered cloak over brass limbs.
- Earthy palette: browns, tans, brass, one accent colour per character.

### The mech look, described

- Humanoid, upright, slim at the waist.
- Brown iron and brass plating with rivets, readable panel shapes, modest highlights.
- More shades and finer detail than a person, but calm: no heavy ornament, no bright rim highlight on every edge.
- One signature feature per mech (Longhorn: horns across the chest, red bandana, large revolver).

## Mech scale

There is no exact pixel rule for mech height. The earlier "3 x 52 = 156 px" figure was a calculation, not a requirement. What the team wants is the impression from the scale mockups: on the battlefield a mech's body looks roughly three times as tall as a person standing beside it. Anywhere from about 2.8 to 3.3 is fine.

Three things are easy to confuse:

- **Native canvas or frame:** the box in the PNG, for example Longhorn's 128 x 160. It does not set the scale.
- **Rendered figure:** how tall the body appears in the game. The game may enlarge a mech sprite. Today it draws Longhorn at about 1.3 times native size, which is how his 132 px body reads as roughly 3 times a 52 px person.
- **Effects:** smoke, muzzle flash and raised weapons sit above or beyond the body. They do not count toward the scale and must not be squeezed to fit.

What follows from that:

- **The existing Longhorn pose is acceptable as it is.** Do not redraw it just to change its size.
- **Dimensions for new mech art are provisional.** Candidates to test, not a mandate: a body of about 150 to 160 px in a 192 x 192 cell with the feet at (96, 186), which leaves about 30 px above the body for smoke and raised arms. These will be fixed only after one new mech has been tested on the battlefield beside Longhorn.
- **Pixel size must stay coherent.** Because the existing Longhorn pose is enlarged on screen, his pixels appear about 1.3 times the size of a person's. A new mech drawn at full native size would have smaller pixels and finer detail than Longhorn beside it. When you draw the first new mech, check it next to Longhorn at the sizes they will appear in battle: do they look like the same 32-bit set, with similar apparent pixel size and amount of detail? If not, say so in the README; do not quietly pick one.

## Do not match these (`art-reference/do-not-match/`)

| File | What is wrong with it |
|---|---|
| `ruby-too-detailed.png`, `ruby-too-detailed-beside-gus-5x.png` | Too intricate for her size: fine hair curls, layered skirt trim, small accessories. Simplify to the level of Gus and Mateo. |
| `dust-devil-too-simple.png` | A flat placeholder drawn in code. Needs a real painted sprite. |
| `colt-animation-too-hard-LEFT-is-target-RIGHT-is-wrong-5x.png` | Colt's current animation frames (right) use 24 flat colours and a heavy near-black outline. His painted pose (left) is the target. |
| `mechs-LEFT-longhorn-is-target-OTHERS-too-ornate-2x.png` | Scarlet Rose, The Motherlode and El Toro from the Cast pack are bulkier, busier and higher in contrast than Longhorn. Redraw them at Longhorn's level of detail. |
| `colt-round3-concept-rejected.png` | A 400 px painted illustration with glow and a blurred background. Wrong scale, wrong medium, wrong costume. |

Also unusable: every 35 px human in the Cast pack. They are larger art scaled down.

## Layout only (`art-reference/layout-only/`)

`colt-walk.png`, `colt-idle.png`, `colt-attack1.png` and `colt-atlas.json` show the sheet layout to copy: 64 x 64 cells, feet at (32, 60), one PNG per action, direction rows listed in the atlas. **Copy the layout and the motion. Do not copy the drawing style.**

## Deliver, in this order

Stop after step 1 and after step 2 and show the result before continuing.

1. **Style check, one image.** A single row of standing idle frames at native size on a transparent background: Colt, Ruby, Gus, Mateo, Silas, Tinman, Dust Devil. Colt, Gus, Mateo, Silas and the Tinman are redrawn upright from their reference poses without changing their design. Ruby is simplified. The Dust Devil is new. All seven must look like one set.
   - Ruby: red hair in one or two large shapes, burgundy riding dress with a plain skirt, twin steam pistols.
   - Dust Devil: black flat-brimmed hat, face masked by a dark bandana, short dusty grey coat, one red armband, pistol. Must not be mistaken for Colt or Silas.
2. **Colt's animation set, redrawn in the target look.** Same actions, frame counts, cells and atlas as the layout files: walk and stand in 8 directions, idle, guard, three attacks, hit, stagger, knockdown, victory, boarding the mech. Keep at least 4 px clear above the figure in every frame.
3. **Ruby, Gus and Mateo**, the same twelve sheets each.
   - Ruby's attacks: twin pistols, thrown fire bottle, healing gesture.
   - Gus's attacks: scattergun, grappling pull with the brass arm, heavy punch.
   - Mateo's attacks: saber cut, lasso throw, charge.
4. **Dust Devil and Tinman** battle sheets, facing right: idle (4 frames), attack (6), hit (2), knockdown (4). The Dust Devil also needs a throwing attack (6).
5. **Scarlet Rose first, as a scale and style test**: one standing pose redrawn to match Longhorn, at the provisional size in "Mech scale". Deliver it with a comparison image of Scarlet Rose beside Longhorn (Longhorn enlarged 1.3 times, as in the game) and a standing human at native size. Stop for review. **The Motherlode and El Toro** follow once the size is confirmed.
   - Scarlet Rose: burgundy and brass, rose emblem, twin gun arms.
   - The Motherlode: yellow mining machine, ore hopper on its back, claw and drill.
   - El Toro: green, bull's head and horns on the chest, heavy fists.
6. **Mech actions**, all four including Longhorn: idle (4), walk (6), attack (6), hit (2), collapse (4). Cell size and figure height as confirmed after step 5. Longhorn's design does not change.
7. **Ironhorn Toad** (about 30 px tall, 56 px long, character look) and **Rail Crawler** (mech look, about 100 px tall): idle, attack, hit, knockdown. The Cast pack's Rail Crawler sheet has the right motion; restyle it to Longhorn's level.
8. **Copper Ridge Devourer** actions: idle (4), burrow down (4), burst up (4), bite (6), hit (2), death (6). Its existing pose is approved.

## Rules for every sheet

- Hand-pixelled 2D. No 3D renders, voxels, chibi or painted illustration.
- Native size only: one art pixel is one PNG pixel. Never resize art to hit a size.
- Transparent background. Every pixel fully opaque or fully transparent. No glow, halo, ground shadow or backdrop.
- Single-direction sheets face right.
- Paint in neutral daylight. The game adds sun, shadows and fire light itself.
- No text, logos, real brand names or names of existing games in the art or file names.

## Check before sending

- Put each new character beside `character-gus-mcgraw.png` at 1x and 4x. Same outline weight, same number of shades on cloth, same amount of detail in the face?
- Put each new mech beside `mech-longhorn.png`, with Longhorn enlarged 1.3 times. Similar body height, same amount of ornament, same contrast, similar apparent pixel size?
- Measure a standing human in the native file: about 52 px.
- Beside that human, does the mech's body read as roughly 3 times as tall, smoke and effects not counted?
- Tell Colt, Silas and the Dust Devil apart by silhouette alone.
