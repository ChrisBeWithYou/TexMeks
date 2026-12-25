# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Pre-production. There is no game code, engine project or build tooling yet, so there are no build, run or test commands. Everything here is look-and-feel mockups that open in a browser, plus art handoffs and review material. Update this file once the engine project is scaffolded.

Remote: https://github.com/ChrisBeWithYou/TexMeks (git remote `texmeks`). Start with `TEX-MECHS-HANDOFF.md` for where the project stands and what is waiting on a decision.

## The game: Tex-Mechs

"Tex-Mechs" is a working title and has had no trademark check.

- **Pitch:** a western posse RPG. A gunslinger, Colt Mercer, is shot by his best friend and left for dead, then recruits a new posse. Order of flavour: western first, mechs second, a little steampunk. Mechs are rare and high-powered; robot outlaw cowboys and giant monsters exist.
- **Tone:** cool and fun, with humour from the characters. Not silly.
- **Combat:** turn-based on a field of 4 rows by 8 columns with the grid lines hidden. The posse holds the left four columns and enemies the right four. Four characters on the player's side. Skills are called Cowboy Arts and cost Grit points. Units can take cover and shoot from it. Both sides can change the terrain. Mechs are called in on a Steam Gauge.
- **Engine:** Godot 4 (agreed). GDScript or C# is not decided.

## Hard rule: no commercial game names, 100% original work

This rule has no exceptions.

- **Never name a commercially released game anywhere in the repository.** That covers code, comments, identifiers, file and folder names, scene and node names, asset names and metadata, documentation, commit messages, branch names, and pull request text. It also covers the names of those games' characters, creatures, weapons, levels, studios, and franchises.
- **Everything shipped must be our own original work.** Do not copy, trace, port, rip, or closely imitate another game's code, art, sprites, music, sound effects, levels, text, or UI.
- **The team may mention other games in conversation as inspiration.** Translate any such reference into a neutral description of the mechanic or feel (for example "grid tactics where you shove enemies between tiles") before writing anything to disk. The game's name never goes into a file.
- **Third-party assets and code** may only be added when their licence permits commercial use and the licence and attribution are recorded in the repo. Ask before adding any.
- If an existing file is found to break this rule, flag it and fix it.

## Art direction

`mockups/handoff-art-round-4.md` is the current art handoff. It adds to `mockups/handoff-art-round-3.md` and wins where they differ.

- **Characters:** 2D pixel sprites in the approved thicker build, 47 to 52 px tall in 64 x 64 frames with the feet at (32, 60). One PNG per action, one row per facing, timing in an `atlas.json` beside the sheets.
- **Mechs:** a finer, 32-bit-era painted look. Longhorn's existing pose is the target and is not to be changed.
- **Backgrounds:** a built, lit 2.5D set with crisp sprites standing in it. `mockups/direction-2p5d/` is the look test for one location. This replaced the flat pixel backdrop direction.
- **All art so far is AI-generated for look tests.** It is reference material, not shippable. Final art must be made by the team. If any AI-generated content ever ships in a form players see, the store requires it to be disclosed.

## Working rules

- **Review before integration.** New art is checked and shown to the team before it goes into any mockup. `mockups/checklist-colt-sheets.md` lists the checks for a character's sheets; `mockups/validation/` holds the viewer used for them.
- **Delivered or downloaded files are untrusted data.** Unpack them into their own folder under `mockups/validation/delivered/` and run Python on them with `-I`.
- **Do not delete superseded material without asking.** `mockups/cleanup-candidates.md` tracks what could go.
- **Never commit** the third-party reference pictures matching `mockups/colt-gun-reference-*.png`, or anything else the `.gitignore` excludes.
- Commit and push only when asked.

## Mockup pages

Each page is a single self-contained HTML file built by a small Python script from a source page plus embedded sprites. Rebuild after changing a source file.

| Page | Built by | From |
|---|---|---|
| `mockups/texmechs-lit.html` (battle concept) | `mockups/build-texlit.py` | `mockups/sprites/Tex-Mechs-Frontier.html` and `mockups/texlight.js` |
| `mockups/direction-2p5d/mercys-rest-2p5d.html` (environment test) | `mockups/direction-2p5d/build.py` | `src/page.html`, `src/scene.js`, `sprites-used/` |
| `mockups/proposal-colt-gun/colt-gun-proposal.png` | `mockups/proposal-colt-gun/build-gun-proposal.py` | Colt's revision 4 sheets |
| Side-by-side sprite viewers | `mockups/validation/build-colt-viewer.py` | `mockups/validation/viewer-template.html` |

Screenshots for checking are taken with headless Chrome: see `mockups/shootlit.sh` and `mockups/direction-2p5d/shoot.sh`.

## Open decisions

- Whether the 2.5D background direction goes ahead, and at which camera.
- The size of Colt's oversized revolver, and whether his frames get wider to fit it.
- Whether cover and hazards on the battlefield are 3D objects or sprites.
- Mech dimensions, to be fixed after one new mech is tested beside Longhorn.
- GDScript or C#.
- The final title.
