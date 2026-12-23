# Tex-Mechs • Frontier environments

Open `mockups/Tex-Mechs-Mockup-standalone.html` in a browser. The page embeds all sprites. The web fonts are optional. The same page is distributed separately as Tex-Mechs-Frontier.html. Unpack in a separate folder to preserve earlier mockups.

Select Mercy’s Rest for the sunset rail yard or Copper Ridge for the daytime Devourer fight. The fight starts in auto play. Use the Scenery & props link above the battlefield to inspect either location, toggle layers and save a native PNG. Click Show all to restore the full scene.

## Importing the art

All paths below are relative to `mockups/sprites/environment/`. These AI-generated pixel art assets are for visual testing.

- `native/` has the in-game sheets. Use nearest-neighbor sampling, integer scaling and no mipmaps.
- The corresponding sheets outside `native/` are exact 4× enlargements. Multiply the atlas coordinates and pivots by four when using those.
- `individual/` contains 79 separately named transparent PNGs in native cells, including the 24 effects frames.
- `atlas.json` maps each sprite to its sheet, rectangle, pivot and visible bounds in native pixels. Pivots are relative to the cell origin. Frames and visible bounds are [x, y, width, height]. Animation entries include ordered frames, duration in milliseconds and loop flags.
- `scenes.json` gives the layer order, ground tile order, camera dimensions, and movement ranges in native pixels.

## Layered scenes

The folders `mercys-rest/` and `copper-ridge/` have matching 1920×1080 layers, or 480×270 at native resolution. Use the same origin for every layer. The flat `backdrop.png` includes the sky, mesas, floor and structures. The flat `stage.png` adds dressing and foreground. Use the flat files for stills, or assemble the individual layers once in this order.

1. Sky and clouds
2. Distant mesas
3. Ground plane
4. Buildings and mine structures
5. Roadside dressing
6. Gameplay objects, warnings, characters and effects
7. Foreground edge props

Each location includes a two-by-two ground sheet with four 128×128 native tiles. Individual repeats are in `native/<location>/tiles/`. Edges match left to right and top to bottom. The floor layer combines these textures and shades them for combat visibility.

| Location | Upper left | Upper right | Lower left | Lower right |
| --- | --- | --- | --- | --- |
| Mercy’s Rest | Packed dirt | Boardwalk | Rail gravel | Dry scrub |
| Copper Ridge | Cracked badlands | Mine floor | Loose sand | Rail gravel |

## Object sheets

| Sheet | Native layout | Contents |
| --- | --- | --- |
| battle-props | 6 × 4 | Wood and iron cover in three states, explosives, rubble, Emberstone, cart, rail hardware, terrain patches |
| effects | 6 × 4 | Six-frame fire and explosion, three-frame muzzle flash, spark, dust and lasso |
| town-trail | 6 × 4 | 23 objects. The covered wagon occupies two cells. |
| ranch-camp | 4 × 2 | Bedroll, bluebonnets, prickly pear, grass, fence, windmill, boiler and lariat |
| terrain-strips | 6 × 2 | Oil, mud, quicksand, water, scorched earth and steam in row one. Rail in the first cell of row two. The five remaining cells are intentionally empty. |

The rail switch changes pose when fired. Damage changes the look of cover. Planted kegs and stationary dynamite have separate sprites. Fire, explosions, dust, gunshots and lasso actions use animated frames. Mud, quicksand, flooding and steam are available for art placement only. This build retains the existing combat rules and placeholder enemies.
