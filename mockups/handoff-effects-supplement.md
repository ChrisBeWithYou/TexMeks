# Tex-Mechs battle effects, supplemental handoff

**Status: for later.** Do not start this until the character and mech work in `handoff-art-round-3.md` is reviewed and approved. Art files only: no page, viewer or game code.

## Why

The battle already has painted fire, explosion, muzzle flash, spark, dust and lasso effects. Several attacks still borrow one of those or use a shape drawn in code. This pack fills those gaps.

## Match the existing effects

Style and layout reference, in the Environment pack under `mockups/sprites/environment/`:

- `native/effects.png`: the sheet at native size, 384 x 256.
- `effects.png`: the same sheet enlarged 4 times, for viewing.
- `atlas.json`: the `effects` sheet entry, the 24 effect sprites and the `animations` block.
- `individual/fire-1.png` to `lasso-3.png`: each frame as its own file.

Match their painted pixel look, their warm palette, and how quickly they build and fade.

## Verified constraints (from the current mockup; follow these exactly)

1. **The existing sheet is full.** All 24 cells of `effects.png` are used. Deliver a new sheet; do not rearrange or redraw the old one.
2. **Cell layout.** Existing effects use 64 x 64 cells in a grid of 6 columns, numbered left to right, top to bottom.
3. **Atlas entry per frame**, in the same form as now:
   `"name-1": { "sheet": "effects-2", "frame": [x, y, w, h], "pivot": [px, py], "visible": [x, y, w, h] }`
   `frame` is the cell on the sheet, `pivot` is measured from the cell's top-left, and `visible` is the bounding box of the drawn pixels inside the cell.
4. **Pivot convention.** Effects that sit on the ground (fire, dust) use pivot (32, 62). Effects centred on a point (explosion, muzzle flash, spark, lasso) use (32, 32). The game positions an effect horizontally by the centre of its cell and vertically by the pivot's y value.
5. **Animation entry**: `"name": { "frames": ["name-1", "name-2", ...], "durationMs": N, "loop": true|false }`. Frames play at an even rate across the duration.
6. **Alpha.** Every pixel in the existing sheet is fully opaque or fully transparent. Keep that; do not use soft glow or semi-transparent smoke. The game adds glow and bloom itself.
7. **No baked lighting on the scene.** Light-emitting effects (flashes, fire, sparks) are drawn unlit and bloomed by the game. Dust, rope and thrown objects are lit by the scene like sprites, so paint those in neutral daylight.
8. **The game scales effects when drawing them.** For example the fire frames are drawn about 45 x 31 px and the muzzle flash about 24 x 17 px, from 64 x 64 cells. Shapes must still read when shown at roughly a third to two thirds of native size.
9. **Facing.** Directional effects point right. The game mirrors them.
10. **Battlefield.** The screen is 480 x 270. A tile is 50 x 24 px. A person is about 52 px tall and a mech about three times that.

## Effects needed

Frame counts, cell sizes and durations below are **suggestions**, sized by analogy with the existing effects. Say so in the README if a different count or size works better. Cells larger than 64 x 64 are not supported by the current sheet layout, so put any such effect on its own sheet with its own `cell` size in the atlas.

| Name | Used for | Now | Suggested frames | Suggested cell | Pivot | Lit or glowing | Loop |
|---|---|---|---|---|---|---|---|
| `tracer` | Any pistol or rifle shot in flight | Row of small squares drawn in code | 3 | 64 x 64 | centre | glowing | no |
| `scatter` | Gus's scattergun | Borrows the tracer | 3 | 64 x 64 | centre | glowing | no |
| `slash` | Mateo's saber cut | Borrows the spark | 4 | 64 x 64 | centre | glowing | no |
| `heal` | Ruby's healing art | Text only | 6 | 64 x 64 | ground | glowing | no |
| `steam-burst` | A mech arriving on the field | Borrows the explosion | 6 | 128 x 128 | ground | lit | no |
| `stack-smoke` | Smoke from a mech's stacks | Circles drawn in code | 4 | 32 x 32 | ground | lit | yes |
| `burrow` | The Devourer going under | No effect | 6 | 128 x 128 | ground | lit | no |
| `burst` | The Devourer coming up | No effect | 6 | 128 x 128 | ground | lit | no |
| `shockwave` | The Rail Crawler's stomp | Borrows the dust | 4 | 128 x 64 | ground | lit | no |

Notes on individual effects:

- `tracer`: a short bright streak with a fading tail, pointing right. The game moves it along the shot's path.
- `scatter`: a cone of pellets fanning out to the right.
- `slash`: one crescent arc that appears, sweeps and thins out. Steel white with a warm edge.
- `heal`: soft green-gold motes rising from the ground around a person. Not a cross or a medical symbol.
- `steam-burst`: white-grey steam blasting outward and up from where the mech lands, wide enough to cover a 2 x 2 tile footprint (about 100 px).
- `stack-smoke`: a small grey puff that rises and thins. It is drawn above each smokestack and repeats.
- `burrow` and `burst`: dirt, rock and dust in the Copper Ridge ground colours. `burst` should be taller and more violent than `burrow`.
- `shockwave`: a low ring of dust racing outward along the ground.

## Optional: attack warnings on tiles

The game marks tiles an enemy will hit next turn with red hatching, and incoming fire with orange hatching. These are drawn in code and can stay that way. Only if asked, provide:

- `warn-hit` and `warn-fire`: one flat marker each on a 50 x 24 px tile, drawn as a parallelogram leaning 8 px to the right at the top. Two frames each for a slow pulse. They must stay readable under any lighting, from noon to night.

Do not deliver these unless the team asks for them.

## Deliverables

- `effects-2.png` at native size (64 x 64 cells, 6 columns), plus a separate sheet for each larger cell size.
- A 4 times enlarged copy of each sheet for viewing.
- Each frame as an individual PNG, named `name-1.png`, `name-2.png` and so on.
- `atlas-effects-2.json` with the sheet, sprite and animation entries described above.
- A short README listing each effect, its frame count, cell size, pivot and duration, and anything that differs from the suggestions.

## Check before sending

- Every pixel is fully opaque or fully transparent.
- Each frame stays inside its cell and its `visible` box in the atlas is correct.
- Each effect still reads when shrunk to half size.
- Put `tracer` and `slash` beside the existing `muzzle-flash` and `spark`, and `steam-burst` beside `explosion`: same palette family, same level of detail?
- No text, logos, real brand names or names of existing games in the art or file names.
