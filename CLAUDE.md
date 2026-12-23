# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Pre-production. There is no code, engine, or build tooling yet, so there are no build, run, or test commands. Update this file once the engine is chosen and the project is scaffolded.

Remote: https://github.com/ChrisBeWithYou/Colton-Game (two-person collaboration).

## Second concept: TexMechs (started 2026-12-21)

Chris asked for a new concept "instead" of the dinosaur RPG below. Whether the dinosaur concept is shelved or kept alongside is not confirmed; ask before deleting anything from it.

- **Pitch:** a western posse RPG. A gunslinger shot by his best friend and left for dead recruits a new posse. Order of flavour: western first, mechs second, a little steampunk. Mechs are rare and high-powered; robot outlaw cowboys and giant monsters exist.
- **Tone:** cool and fun, with humour from the characters. Not silly.
- **Combat:** turn-based on a grid, with each side on its own half, shoving enemies onto shared tiles, telegraphed enemy attacks, terrain you can set off, turn-order trading, and a shared meter with a sweet-spot band. Skills are called Cowboy Arts and cost points (Grit in the mockup).
- **Mockup:** `mockups/texmechs.html`, one self-contained page with code-drawn placeholder pixel art. "TexMechs" is a working title and has had no trademark check.

## Game vision (dinosaur RPG, the first concept)

A fantasy RPG with dinosaurs and magic in a 16-bit retro style. These are the agreed design pillars from the initial brainstorm:

- **Visuals:** 16-bit era graphics, 2D sprites on a 2.5D sprite-based map.
- **Equipment:** weapons are equippable, and the equipped weapon must be visible on the character sprite. This affects how character art and animation are structured (layered or per-weapon sprite sets), so decide on it before producing character art.
- **Music:** jungle-themed metal; "16-bit meets metal", a hybrid of real recorded instruments and retro chip sounds.
- **Genre:** RPG. Turn-based with a timed button press on attacks is the current lean; action RPG is the alternative. Not final.
- **Story and setting:** a fantasy world with magic where humans and dinosaurs share the land. There is no time travel; that idea was dropped on 2026-12-20. The tone mixes four things: a structured magic system with distinct schools, party-based fantasy adventure, dinosaurs that are both awe-inspiring and dangerous, and a society where people and intelligent dinosaurs live together.
- **Factions:** a dinosaur/humanoid race is part of the world, as party members and as a faction.

## Hard rule: no commercial game names, 100% original work

This rule has no exceptions.

- **Never name a commercially released game anywhere in the repository.** That covers code, comments, identifiers, file and folder names, scene and node names, asset names and metadata, documentation, commit messages, branch names, and pull request text. It also covers the names of those games' characters, creatures, weapons, levels, studios, and franchises.
- **Everything shipped must be our own original work.** Do not copy, trace, port, rip, or closely imitate another game's code, art, sprites, music, sound effects, levels, text, or UI.
- **Chris may mention other games in conversation as inspiration.** Translate any such reference into a neutral description of the mechanic or feel (for example "first-person dinosaur-hunting shooter") before writing anything to disk. The game's name never goes into a file.
- **Third-party assets and code** may only be added when their licence permits commercial use and the licence and attribution are recorded in the repo. Ask before adding any.
- If an existing file is found to break this rule, flag it and fix it.

## Art direction references

`reference image 1.png` (creatures), `reference image 2.png` (places) and `reference image 3.png` (people) in the repo root are mood references. Colton generated them with an AI image tool from his own original work (confirmed by Chris, 2026-12-20).

- Use them for mood, palette and motifs: inked watercolour on parchment, crimson / purple / bone colours, rune sigils, bone and feather dress, dinosaurs as spirit companions.
- They are references, not shippable assets. Final game art must be made by the team. If any AI-generated content ever ships in a form players see, Steam requires it to be disclosed.
- `mockups/sprites/*.png` are AI-generated sprite sheets (five heroes, the saurian scout, four dinosaurs) made as a look test for the mockup. The same rule applies: references, not shippable assets. `mockups/build-sprites.py` packs them into `mockups/sprites.js`, which `mockups/concept-mockup.html` loads; rerun it after changing a sheet. The scenery images in the same folder (`backdrop.png`, `ground.png`, `props-large.png`, `props-small.png`) are also AI-generated look tests; `mockups/build-env.py` packs them into `mockups/env.js`.
- Target sprite style (agreed 2026-12-20): classic 16-bit console RPG battle sprites, hand-pixelled 2D with realistic heroic proportions. Not chibi, and not a low-poly or 3D-rendered look.
- The four figures in image 3 (scale, feather, obsidian-and-lava, bone-and-water) are a candidate structure for the magic schools. Not decided.

## Open decisions

- Engine: Godot 4 (agreed). Language (GDScript or C#) still to be confirmed.
- Camera: first-person with billboard sprites, or third-person/isometric. The visible-weapon-on-sprite requirement suggests the player character is on screen.
- Combat style: turn-based or action.
- Antagonist and central conflict, now that time travel is out.
- How the magic system works (schools, costs, how it ties to dinosaurs) and whether guns stay alongside magic.
- Whether the dino/humanoid race is playable, allied, or hostile.
- Game title ("Colton-Game" is a working name).
