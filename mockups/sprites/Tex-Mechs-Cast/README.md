# Tex-Mechs • Cast and battlefield

Open mockups/Tex-Mechs-Mockup-standalone.html in a modern browser. This is a separate build. The artwork and code are inline, and the optional Google Fonts have system fallbacks.

Use Cast for the size comparison and all 17 cards. New enemies jumps to the three pose studies. The two existing encounters retain their original rosters. The Dust Devil and Rail Crawler each have an attack preview that cycles between two moves.

## Art files

Inside mockups/sprites/frontier-cast/

- gunhands.png contains seven small sprites. Each cell measures 48 × 48 with a foot anchor at (24,43). Deacon is the Tinman model. Silas faces left.
- badlands-trio.png contains the Armordiller, Rattlesnake and Bluebullet designs in three rows. Each row shows ready, attack and guard at a fixed scale. Each cell measures 192 × 176 with an anchor at (96,165). See the matching JSON for cuts and pivots. These are pose studies.
- units/ contains transparent field art. portraits/ contains cast art. models.png collects six revised designs.
- animation/colt-mercer/ holds the 12 compact action sheets. Read the row directions per action in atlas.json.
- animation/dust-devil/ and animation/rail-crawler/ each contain a 6 × 4 sheet and metadata. Use zero-based indices in row order. Both face right in source and flip for combat. Each includes idle, hit, primary attack, knockdown, ready and alternate attack.

Use nearest-neighbor filtering. Human battle sprites stand about 35 pixels tall. The rail machine draws at 86% of its native sheet size, around 96 pixels tall. Piloted mechs stand 168 pixels tall. The cast cards enlarge the smaller figures for inspection. The lineup illustrates battlefield scale. The three pose studies use proposed sizes.

