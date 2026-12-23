# Tex-Mechs art prompts: painted animation, backgrounds, set pieces

Written 2026-12-22. Everything these prompts produce is an AI-generated look test: a reference, not a shippable asset.

Attach to every prompt: the painted sheets from the earlier pack (`reference/characters.png`, `reference/scale.png`, `reference/kaiju.png` and the matching file in `units/`). Run prompt 0 first in a fresh chat, then one of prompts 1 to 5 per message. Do Colt first and check him before running anyone else.

## Prompt 0: shared rules (paste first)

```text
You are making sprite art for TEX-MECHS, a western tactical RPG with rare
steam mechs. The attached painted sheets are the APPROVED look. Match them
exactly: same faces, costumes, colours and level of detail.
Do NOT use 3D models, voxels or renders. The earlier block-model animation
pack is the rejected look. Every frame must be hand-pixelled 2D art.

STYLE
- Late 16-bit console RPG battle sprites: 1-pixel dark outline, 3 to 4 flat
  shades per material, no gradients, no blur, no anti-aliasing against the
  background, no drop shadows, no text, no labels, no grid lines.
- Adult proportions, 5.5 heads tall. Not chibi, not squat.
- Light from the upper left in every frame.
- One fixed palette per character, at most 24 colours, identical in every
  frame and every sheet.
- Camera: orthographic, about 15 degrees above horizontal.

SCALE (art pixels; never change it between sheets)
- A human standing upright is 56 px from boot sole to hat crown.
- A mech standing upright is 168 px to the top of its head (3 times a
  human). Smoke stacks and smoke may rise above that.
- Humans and small enemies: 1 art pixel = 4x4 image pixels.
  Mechs and bosses: 1 art pixel = 2x2 image pixels.

SHEET LAYOUT
- Image 1536 x 1024, transparent background (if you cannot output
  transparency, use flat #00FFFF and never use that colour in the art).
- Humans: strict grid of 6 columns x 4 rows, each cell 256 x 256 image
  pixels = 64 x 64 art pixels. Feet centred on the cell, boot soles 4 art
  pixels above the cell's bottom edge, in EVERY frame.
- Nothing may cross a cell edge: weapons, coats, hats and lasso loops stay
  inside the cell. Muzzle flashes, bullets, smoke and dust are NOT drawn;
  they are separate effect sprites.
- Each row reads left to right in time.

FACINGS
- S faces the camera, N faces away, E faces screen right.
- Draw only S, SE, E, NE and N. Do not draw W, SW or NW; they are made by
  mirroring.
- SE and NE must be true three-quarter views, clearly different from E.

AFTER DRAWING, CHECK EACH SHEET AND REDRAW IF ANY FAILS
1. Every frame in a row is visibly different from its neighbours.
2. The character is the same height, palette and costume in every cell.
3. Feet sit on the same baseline in every cell.
4. SE, E and NE rows are three different views.
5. No text, numbers, borders or background scenery.

DELIVER
- The sheet PNG, plus a zip in the same structure as the earlier pack:
  animation/<unit>/<action>.png with an atlas.json per unit (frame size,
  ground anchor, row order, columns, loop flag, duration, impact frame).
  Downscale by the stated factor with nearest-neighbour only. Build the
  W, SW and NW rows by mirroring E, SE and NE.
```

## Prompt 1: one playable character (four sheets each)

Replace the bracketed parts. Character lines are below.

```text
Character: [NAME]. Use the attached painted sprite of [NAME] as the model
sheet. [ONE-LINE DESCRIPTION]

SHEET 1 of 4: overworld walk. One facing per row, 6 frames each:
  Row 1 S, Row 2 SE, Row 3 E, Row 4 NE.
  Walk cycle frames: right foot contact, right down, right passing,
  left foot contact, left down, left passing. Arms swing opposite the
  legs, coat and hair trail one frame behind. Weapon holstered or carried
  low. Upright travelling posture, not a combat crouch.

SHEET 2 of 4: overworld and battle basics.
  Row 1: walk facing N, 6 frames.
  Row 2: standing still, one frame each facing S, SE, E, NE, N; sixth
         cell empty.
  Row 3: battle idle facing E, 4 frames (weapon drawn, slow breathing,
         coat sway), then guard facing E, 2 frames (braced behind a
         raised arm or weapon).
  Row 4: hit recoil facing E, 2 frames, then knockdown facing E,
         4 frames (stagger, fall, on the ground, hold).

SHEET 3 of 4: battle actions facing E, 6 frames per row. Each attack is:
  wind-up, wind-up, strike, impact (frame 4), follow-through, recover.
  Row 1: [ATTACK 1]
  Row 2: [ATTACK 2]
  Row 3: [SIGNATURE ART]
  Row 4: victory pose, 3 frames, then climbing up into a mech (seen from
         the side, reaching up and pulling out of frame), 3 frames.

SHEET 4 of 4: other battle facings, for staging.
  Row 1: battle idle facing NE (back three-quarter), 4 frames, then hit
         recoil facing NE, 2 frames.
  Row 2: [ATTACK 1] facing NE, 6 frames.
  Row 3: battle idle facing SE (front three-quarter), 4 frames, then hit
         recoil facing SE, 2 frames.
  Row 4: [ATTACK 1] facing SE, 6 frames.
```

Character lines:

- **Colt Mercer:** gunslinger, brown hat, red neckerchief, cream duster, steel shoulder plate, steam pistol. Attack 1: Quick Draw, a snap shot from the hip. Attack 2: Ricochet, a two-handed aimed shot. Signature: Six-Shooter, fanning the hammer.
- **Ruby Belle Callahan:** red-haired saloon belle and medic, burgundy dress over dark trousers, twin steam irons. Attack 1: Double Trouble, both irons fired together. Attack 2: Barroom Brawl, a spinning kick. Signature: Southern Hospitality, tossing a medic's flask to an ally.
- **Gus McGraw:** grey-bearded prospector, miner's hat with lamp, braces, oversized brass mechanical right arm. Attack 1: Scattershot, a one-handed blast. Attack 2: Iron Fist, a heavy punch with the brass arm. Signature: Get Over Here, the arm fires out on a chain.
- **Mateo Reyes:** vaquero, wide straw sombrero, green vest, serape sash, saber and lasso. Attack 1: Saber Cut. Attack 2: Lasso throw. Signature: Roundup, the lasso spun overhead.
- **Jo Whitlock, Isaiah Boone, Lenora Graves, Silas Crowe:** describe from the painted sheet and take the three attacks from the design document.

## Prompt 2: one mech (parts for jointed animation, plus key poses)

Mechs are rigid, so they are animated in the engine from separate parts. That keeps every frame on-model and costs far less than redrawing 168-pixel frames.

```text
Mech: [NAME], piloted by [PILOT]. [DESCRIPTION]. Match the painted mech
sheet for build quality: riveted iron, brass trim, smoke stacks.
Scale: 1 art pixel = 2x2 image pixels. Standing height 168 art px to the
top of the head. Facing E (screen right), three-quarter side view.

SHEET 1: two full poses side by side, each in a cell 384 x 512 image px:
  the mech standing at rest facing E, and facing SE (front
  three-quarter, for its arrival). Remaining space empty.

SHEET 2: PARTS, same scale and facing as the E pose, laid out apart from
  each other with clear space between, each part complete where another
  part would overlap it: head, torso, pelvis, each upper arm, each
  forearm, each hand or weapon, each thigh, each shin, each foot,
  chest or head ornament, smoke stacks. Parts must reassemble into the
  exact E pose of sheet 1.

SHEET 3: effects at the same scale, 6 x 4 grid of 256 px cells:
  Row 1: smoke puff from a stack, 6 frames. Row 2: weapon muzzle blast,
  3 frames, then steam vent burst, 3 frames. Row 3: heavy footfall dust,
  4 frames. Row 4: arrival impact shockwave on the ground, 6 frames.
```

Mech lines:

- **Longhorn (Colt):** match the painted Longhorn exactly: longhorn horns across the chest, red bandana, giant revolver in the right hand.
- **Scarlet Rose (Ruby):** slimmer, burgundy and brass, rose emblem on the chest, twin arm cannons, a field-repair arm.
- **The Motherlode (Gus):** squat converted mining machine, yellow-ochre plating, giant claw on one arm, drill or ore hopper on the back.
- **El Toro (Mateo):** green and brass, bull's head with bone horns, built to charge, shoulder rams.
- **The four-legged prototype:** rename it first. Its current name and number plate imitate a real tractor brand.

## Prompt 3: enemies and bosses

```text
Enemy: [NAME]. [DESCRIPTION]. Same rules, scale and layout as the playable
characters. Draw facing E; it will be mirrored to face the posse.

ONE SHEET, 6 x 4 grid:
  Row 1: battle idle facing E, 4 frames, then hit recoil, 2 frames.
  Row 2: attack facing E, 6 frames, impact on frame 4.
  Row 3: knockdown facing E, 4 frames, then battle idle facing SE,
         2 frames.
  Row 4: attack facing SE, 6 frames.
```

- **Dust Devil gunman:** outlaw in a black hat, red bandana over the face, dark duster, bandolier, pistol.
- **Dust Devil firebug:** same gang colours, no coat, throws a lit bottle.
- **Tinman rifleman:** railroad company mechanical soldier, blue-grey plating, one red eye, flat cap shape, long rifle.
- **Ironhorn Toad:** armoured horned lizard, only 24 art px tall, low to the ground. Attack is a lunge and bite.
- **Rail Crawler:** railroad construction machine at mech scale (use the mech pixel size, 112 art px tall), grey-blue boiler body, crane claw, cow-catcher front.
- **Copper Ridge Devourer (boss):** match the painted sandworm. Mech pixel size, cells 384 x 512 image px, 4 per row: idle 4, burrowing down 4, bursting up 4, bite 4, hit 2, defeated 2.

## Prompt 4: backgrounds, one locale at a time

```text
Battle background for TEX-MECHS, locale: [LOCALE]. Pixel art in the same
style as the attached painted sheets. 1 art pixel = 4x4 image pixels.
No characters, no creatures, no text.
Palette: build the scene from these colours plus sky tones: [PALETTE].

IMAGE 1: full battle backdrop, 1920 x 1080 (480 x 270 art px).
  Camera about 15 degrees above horizontal, horizon at 40 percent from
  the top. Upper part: sky and scenery. The lower 55 percent is open,
  flat, EMPTY ground running the full width, with only texture (ruts,
  pebbles, cracks). No props, rocks or buildings on it; the fight
  happens there. Time of day: [TIME].

IMAGES 2 to 4: the same scene as separate parallax layers, each
  1920 x 1080 with transparency: (2) sky and clouds only, (3) far
  landforms only, (4) middle-distance buildings and structures only.

IMAGE 5: ground textures, 1024 x 1024, four seamless tiles of 512 x 512
  image px (128 x 128 art px) seen from the same camera: [FOUR GROUNDS].
  Edges must tile left-right and top-bottom.
```

- **Mercy's Rest main street:** frontier town at dusk, saloon with lit windows, water tower, rail trestle, a mech's silhouette far off. Palette `#211d1c #56392c #873e36 #ba8050 #e9bc7a`. Grounds: packed dirt street, boardwalk planks, rail gravel with ties, dry scrub.
- **Copper Ridge mine:** canyon mine entrance by day, timber supports, ore chutes, copper-green rock seams, lantern light. Palette `#392a26 #80503c #b77d4e #d8ae70 #e9d3a0`. Grounds: cracked badlands, mine floor with ore grit, loose sand, rail gravel with ties.

## Prompt 5: set pieces and battle props

```text
Battle set pieces for TEX-MECHS. Same style, light and 15-degree camera
as the attached sheets. 1 art pixel = 4x4 image pixels. Image 1536 x 1024,
transparent, strict 6 x 4 grid of 256 px cells (64 x 64 art px). One
object per cell, centred, standing on the cell's bottom edge, complete,
no ground shadow, no text.

SHEET A: things the battle rules use.
  Row 1: wooden crate-and-barrel barricade intact, damaged, nearly
         destroyed; iron plate barricade intact, damaged, nearly destroyed.
  Row 2: dynamite crate; powder keg; lit molotov bottle; rubble pile
         small; rubble pile large; glowing ember-orange mineral deposit.
  Row 3: ore cart seen from the side; straight rail track segment that
         tiles left-right; rail switch lever with red flag, off; the same
         lever thrown; water trough; steam pipe vent.
  Row 4: ground patches seen from above at the camera angle, each filling
         the cell width and tiling left-right: oil slick, mud, quicksand,
         shallow flood water, scorched earth, steam cloud.

SHEET B: effects, each row one animation, 6 frames.
  Row 1: ground fire loop. Row 2: dynamite explosion.
  Row 3: pistol muzzle flash (3) then bullet impact spark (3).
  Row 4: dust puff (3) then lasso loop spinning (3).

SHEET C: town and trail dressing for the edges of the field and the
  overworld: barrel, stacked crates, hitching post, lantern post, wagon
  wheel, hay bale, saguaro cactus, small cactus, tumbleweed, dead tree,
  boulder, cattle skull, mine timber frame, lantern on a hook, pickaxe
  in rock, wanted-poster board (blank), covered wagon (two cells wide),
  saloon doors, well, windmill base, signpost (blank), campfire unlit,
  campfire lit, bedroll.
```
